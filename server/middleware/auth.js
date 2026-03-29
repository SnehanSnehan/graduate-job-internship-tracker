// server/middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// this middleware runs before any protected route
// it checks if the request has a valid JWT token
const protect = async (req, res, next) => {
    try {
        let token;

        // JWT token comes in the Authorization header as "Bearer <token>"
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({ message: 'Not authorised, no token provided' });
        }

        // verify the token is valid and not expired
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // attach the logged in user to the request object
        // so route handlers can access req.user
        req.user = await User.findById(decoded.id).select('-password');

        if (!req.user) {
            return res.status(401).json({ message: 'User no longer exists' });
        }

        next(); // token is valid, continue to the route handler
    } catch (error) {
        return res.status(401).json({ message: 'Not authorised, token failed' });
    }
};

// extra middleware for admin only routes
const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied, admin only' });
    }
};

module.exports = { protect, adminOnly };