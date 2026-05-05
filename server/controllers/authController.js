// server/controllers/authController.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../config/logger');

// helper function to generate a JWT token for a user
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN
    });
};

// POST /api/auth/register
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already registered' });
        }

        const user = await User.create({ name, email, password });
        const token = generateToken(user._id);

        res.status(201).json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        logger.error(`Register error: ${error.message}`);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

// POST /api/auth/login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = generateToken(user._id);

        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        logger.error(`Login error: ${error.message}`);
        res.status(500).json({ message: 'Server error during login' });
    }
};

// GET /api/auth/me
const getMe = async (req, res) => {
    try {
        res.json({
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                role: req.user.role
            }
        });
    } catch (error) {
        logger.error(`GetMe error: ${error.message}`);
        res.status(500).json({ message: 'Server error' });
    }
};

// POST /api/auth/reset-password
// allows user to reset password by providing email and new password
const resetPassword = async (req, res) => {
    try {
        const { email, newPassword } = req.body;

        // find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'No account found with that email address' });
        }

        // update the password — pre-save hook will hash it automatically
        user.password = newPassword;
        await user.save();

        logger.info(`Password reset for user: ${email}`);
        res.json({ message: 'Password reset successfully. You can now login with your new password.' });
    } catch (error) {
        logger.error(`Reset password error: ${error.message}`);
        res.status(500).json({ message: 'Server error during password reset' });
    }
};

module.exports = { register, login, getMe, resetPassword };