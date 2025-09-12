const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./db');
const routes = require('./routes');

const app = express();
app.use(cors());
app.use(express.json());

// Logging middleware for incoming requests
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
});


const PORT = process.env.PORT || 5000;

// Middleware to remove stage name from URL when deployed
const stageName = process.env.STAGE_NAME || 'default';
app.use((req, res, next) => {
    const stagePattern = new RegExp(`^/${stageName}`);
    req.url = req.url.replace(stagePattern, '');
    next();
});

// Test route
app.get("/", (req, res) => {
    res.send("Server is running");
});

// Test database connection
app.get("/testdb", async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json({ time: result.rows[0].now });
    } catch (err) {
        console.error(err);
        res.status(500).send("Database connection error");
    }
});

// Use routes
app.use('/api', routes);

if (process.env.IS_OFFLINE !== 'true') {
    app.listen(PORT, () => {
        console.log(`Server is listening on port ${PORT}`);
    });
}

module.exports = app;
