// server/routes/jobRoutes.js
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { protect } = require('../middleware/auth');
const {
    getJobs, createJob, updateJob, deleteJob, addNote, deleteNote
} = require('../controllers/jobController');

// validation middleware
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: 'Validation failed',
            errors: errors.array().map(e => e.msg)
        });
    }
    next();
};

// job creation validation
const jobValidation = [
    body('company')
        .trim()
        .notEmpty().withMessage('Company name is required'),
    body('role')
        .trim()
        .notEmpty().withMessage('Role is required'),
    body('status')
        .optional()
        .isIn(['Applied', 'Phone Screen', 'Interview', 'Technical Test', 'Offer', 'Accepted', 'Rejected'])
        .withMessage('Invalid status value')
];

// note validation
const noteValidation = [
    body('text')
        .trim()
        .notEmpty().withMessage('Note text is required')
];

// all routes protected
router.get('/', protect, getJobs);
router.post('/', protect, jobValidation, handleValidationErrors, createJob);
router.put('/:id', protect, jobValidation, handleValidationErrors, updateJob);
router.delete('/:id', protect, deleteJob);

// notes routes
router.post('/:id/notes', protect, noteValidation, handleValidationErrors, addNote);
router.delete('/:id/notes/:noteId', protect, deleteNote);

module.exports = router;