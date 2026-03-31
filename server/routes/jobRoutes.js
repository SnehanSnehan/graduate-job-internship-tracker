// server/routes/jobRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
    getJobs,
    createJob,
    updateJob,
    deleteJob,
    addNote,
    deleteNote
} = require('../controllers/jobController');

// all routes here are protected — user must be logged in
router.get('/', protect, getJobs);
router.post('/', protect, createJob);
router.put('/:id', protect, updateJob);
router.delete('/:id', protect, deleteJob);

// notes routes
router.post('/:id/notes', protect, addNote);
router.delete('/:id/notes/:noteId', protect, deleteNote);

module.exports = router;