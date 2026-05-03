// server/server.js
const express = require('express');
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
app.use(helmet());
app.use(morgan('dev'));
app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}));
app.use(express.json());

// basic health check route
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Server is running' });
});

// routes
app.use('/api/auth', require('./routes/authRoutes'));
const jobRoutes = require('./routes/jobRoutes');
app.use('/api/jobs', jobRoutes);
app.use('/api/external', require('./routes/externalRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// 404 handler — catches any request that didn't match a route above
app.use((req, res) => {
    res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// global error handler — catches any error thrown in route handlers
app.use((err, req, res, next) => {
    logger.error(`Unhandled error: ${err.message}`);
    res.status(err.status || 500).json({
        message: err.message || 'Internal server error'
    });
});

// start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
});