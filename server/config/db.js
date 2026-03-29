// server/config/db.js
const mongoose = require('mongoose');

// this function connects to MongoDB Atlas using the URI from .env
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`MongoDB connection error: ${error.message}`);
        // exit the process if we can't connect to the database
        process.exit(1);
    }
};

module.exports = connectDB;