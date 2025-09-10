const express = require('express');
const router = express.Router();
const pool = require('./db');
const { createCostMatrix, hungarianAlgorithm } = require('./hungarian');

// Get all drivers
router.get('/drivers', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM drivers');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching drivers");
  }
});

// Get all passengers
router.get('/passengers', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM passengers');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching passengers");
  }
});

// Add a new driver
router.post('/drivers', async (req, res) => {
  const { name, latitude, longitude, is_available } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO drivers (name, latitude, longitude, is_available) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, latitude, longitude, is_available ?? true]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error adding driver");
  }
});

// Add a new passenger
router.post('/passengers', async (req, res) => {
  const { name, latitude, longitude } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO passengers (name, latitude, longitude) VALUES ($1, $2, $3) RETURNING *',
      [name, latitude, longitude]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error adding passenger");
  }
});

// Match endpoint
router.get('/match', async (req, res) => {
  try {
    const driversResult = await pool.query('SELECT * FROM drivers');
    const drivers = driversResult.rows;

    const passengersResult = await pool.query('SELECT * FROM passengers');
    const passengers = passengersResult.rows;

    if (drivers.length === 0 || passengers.length === 0) {
      return res.json({ matches: [] });
    }

    // Only consider currently available drivers
    const availableDrivers = drivers.filter(d => d.is_available);

    if (availableDrivers.length === 0) {
      return res.json({ matches: [] });
    }

    const costMatrix = createCostMatrix(availableDrivers, passengers);
    const matches = hungarianAlgorithm(costMatrix);

    const matchedPairs = matches.map(match => ({
      driver: availableDrivers[match.driverIndex],
      passenger: passengers[match.passengerIndex],
      distance: costMatrix[match.driverIndex][match.passengerIndex]
    }));

    res.json({ matches: matchedPairs });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error in matching process");
  }
});

// Reset all drivers to available
router.post('/drivers/reset', async (req, res) => {
  try {
    await pool.query('UPDATE drivers SET is_available = true');
    res.json({ message: "All drivers are now available" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error resetting drivers");
  }
});

// Update driver info (name or availability)
router.patch('/drivers/:id', async (req, res) => {
  const { id } = req.params;
  const { name, is_available } = req.body;
  try {
    const result = await pool.query(
      'UPDATE drivers SET name = COALESCE($1, name), is_available = COALESCE($2, is_available) WHERE id = $3 RETURNING *',
      [name, is_available, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Driver not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating driver");
  }
});

// Update passenger info (name)
router.patch('/passengers/:id', async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  try {
    const result = await pool.query(
      'UPDATE passengers SET name = $1 WHERE id = $2 RETURNING *',
      [name, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Passenger not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error updating passenger");
  }
});

// Delete a driver
router.delete('/drivers/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM drivers WHERE id = $1', [id]);
    res.json({ message: "Driver deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting driver");
  }
});

// Delete a passenger
router.delete('/passengers/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM passengers WHERE id = $1', [id]);
    res.json({ message: "Passenger deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error deleting passenger");
  }
});

module.exports = router;
