// server/controllers/jobController.js
const JobApplication = require('../models/JobApplication');
const logger = require('../config/logger');

// GET /api/jobs
const getJobs = async (req, res) => {
    try {
        const jobs = await JobApplication.find({ user: req.user._id })
            .sort({ appliedDate: -1 });
        res.json(jobs);
    } catch (error) {
        logger.error(`Get jobs error: ${error.message}`);
        res.status(500).json({ message: 'Server error fetching jobs' });
    }
};

// POST /api/jobs
const createJob = async (req, res) => {
    try {
        const { company, role, status, location, salary, jobUrl, source, jobId, referralName, appliedDate } = req.body;

        // automatically set follow-up reminder to 3 days from now
        const followUpDate = new Date();
        followUpDate.setDate(followUpDate.getDate() + 3);

        const job = await JobApplication.create({
            user: req.user._id,
            company, role, status, location, salary, jobUrl,
            source, jobId, referralName, appliedDate, followUpDate
        });

        res.status(201).json(job);
    } catch (error) {
        logger.error(`Create job error: ${error.message}`);
        res.status(500).json({ message: 'Server error creating job' });
    }
};

// PUT /api/jobs/:id
const updateJob = async (req, res) => {
    try {
        const job = await JobApplication.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!job) {
            return res.status(404).json({ message: 'Job application not found' });
        }

        const { company, role, status, location, salary, jobUrl, source, jobId, referralName, appliedDate } = req.body;

        if (company) job.company = company;
        if (role) job.role = role;
        if (status) job.status = status;
        if (location !== undefined) job.location = location;
        if (salary !== undefined) job.salary = salary;
        if (jobUrl !== undefined) job.jobUrl = jobUrl;
        if (source !== undefined) job.source = source;
        if (jobId !== undefined) job.jobId = jobId;
        if (referralName !== undefined) job.referralName = referralName;
        if (appliedDate) job.appliedDate = appliedDate;

        await job.save();
        res.json(job);
    } catch (error) {
        logger.error(`Update job error: ${error.message}`);
        res.status(500).json({ message: 'Server error updating job' });
    }
};

// DELETE /api/jobs/:id
const deleteJob = async (req, res) => {
    try {
        const job = await JobApplication.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!job) {
            return res.status(404).json({ message: 'Job application not found' });
        }

        await job.deleteOne();
        res.json({ message: 'Job application deleted' });
    } catch (error) {
        logger.error(`Delete job error: ${error.message}`);
        res.status(500).json({ message: 'Server error deleting job' });
    }
};

// POST /api/jobs/:id/notes
const addNote = async (req, res) => {
    try {
        const job = await JobApplication.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!job) {
            return res.status(404).json({ message: 'Job application not found' });
        }

        job.notes.push({ text: req.body.text });
        await job.save();
        res.status(201).json(job);
    } catch (error) {
        logger.error(`Add note error: ${error.message}`);
        res.status(500).json({ message: 'Server error adding note' });
    }
};

// DELETE /api/jobs/:id/notes/:noteId
const deleteNote = async (req, res) => {
    try {
        const job = await JobApplication.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!job) {
            return res.status(404).json({ message: 'Job application not found' });
        }

        job.notes = job.notes.filter(note => note._id.toString() !== req.params.noteId);
        await job.save();
        res.json(job);
    } catch (error) {
        logger.error(`Delete note error: ${error.message}`);
        res.status(500).json({ message: 'Server error deleting note' });
    }
};

module.exports = { getJobs, createJob, updateJob, deleteJob, addNote, deleteNote };