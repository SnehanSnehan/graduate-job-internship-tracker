// server/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// load environment variables from .env file — must be before anything else
dotenv.config();

const logger = require('./config/logger');

const app = express();

// connect to MongoDB Atlas
connectDB();

// middleware — these run on every single incoming request
app.use(helmet()); // adds security headers
app.use(morgan('dev')); // logs every request to the terminal
app.use(cors({
    origin: process.env.CLIENT_URL, // only allow requests from our React frontend
    credentials: true
}));
app.use(express.json()); // lets us read JSON from request bodies

// basic health check route — useful for testing the server is alive
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});

// routes
app.use('/api/auth', require('./routes/authRoutes'));
const jobRoutes = require('./routes/jobRoutes');
app.use('/api/jobs', jobRoutes);
app.use('/api/external', require('./routes/externalRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
});