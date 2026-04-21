// server/routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { getAllUsers, getPlatformStats, promoteUser } = require('../controllers/adminController');

// all admin routes require login AND admin role
router.get('/users', protect, adminOnly, getAllUsers);
router.get('/stats', protect, adminOnly, getPlatformStats);
router.put('/users/:id/promote', protect, adminOnly, promoteUser);

module.exports = router;