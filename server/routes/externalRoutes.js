// server/routes/externalRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getExternalJobs, getCountries } = require('../controllers/externalController');

// both routes are protected — user must be logged in
router.get('/jobs', protect, getExternalJobs);
router.get('/countries', protect, getCountries);

module.exports = router;