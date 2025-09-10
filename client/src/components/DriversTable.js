// src/components/DriversTable.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const DriversTable = () => {
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/drivers');
      setDrivers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle availability and update state immediately
  const handleToggle = async (driver) => {
    try {
      const res = await axios.patch(`http://localhost:5000/api/drivers/${driver.id}`, {
        is_available: !driver.is_available
      });
      // Update driver in state instantly
      setDrivers(drivers.map(d => d.id === driver.id ? res.data : d));
    } catch (err) {
      console.error("Error toggling availability:", err);
      alert("Failed to update driver availability.");
    }
  };

  // Update name and state immediately
  const handleNameChange = async (driver, newName) => {
    try {
      const res = await axios.patch(`http://localhost:5000/api/drivers/${driver.id}`, { name: newName });
      setDrivers(drivers.map(d => d.id === driver.id ? res.data : d));
    } catch (err) {
      console.error("Error updating name:", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/drivers/${id}`);
      setDrivers(drivers.filter(d => d.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ width: '80%', margin: '20px auto' }}>
      <h3>Drivers</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead style={{ backgroundColor: '#4CAF50', color: 'white' }}>
          <tr>
            <th>Name</th>
            <th>Latitude</th>
            <th>Longitude</th>
            <th>Available</th>
            <th>Delete</th>
          </tr>
        </thead>
        <tbody>
          {drivers.map(driver => (
            <tr key={driver.id} style={{ backgroundColor: '#f2f2f2' }}>
              <td>
                <input
                  type="text"
                  value={driver.name}
                  onChange={(e) => handleNameChange(driver, e.target.value)}
                  style={{ width: '100%' }}
                />
              </td>
              <td>{driver.latitude}</td>
              <td>{driver.longitude}</td>
              <td>
                <input
                  type="checkbox"
                  checked={driver.is_available}
                  onChange={() => handleToggle(driver)}
                />
              </td>
              <td>
                <button
                  onClick={() => handleDelete(driver.id)}
                  style={{ backgroundColor: 'red', color: 'white', padding: '5px', border: 'none', cursor: 'pointer' }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DriversTable;
