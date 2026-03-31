// server/controllers/jobController.js
const JobApplication = require('../models/JobApplication');

// GET /api/jobs
// get all job applications for the logged in user only
const getJobs = async (req, res) => {
    try {
        const jobs = await JobApplication.find({ user: req.user._id })
            .sort({ appliedDate: -1 }); // newest first
        res.json(jobs);
    } catch (error) {
        console.error('Get jobs error:', error.message);
        res.status(500).json({ message: 'Server error fetching jobs' });
    }
};

// POST /api/jobs
// create a new job application
const createJob = async (req, res) => {
    try {
        const { company, role, status, location, salary, jobUrl, source, appliedDate } = req.body;

        const job = await JobApplication.create({
            user: req.user._id,
            company,
            role,
            status,
            location,
            salary,
            jobUrl,
            source,
            appliedDate
        });

        res.status(201).json(job);
    } catch (error) {
        console.error('Create job error:', error.message);
        res.status(500).json({ message: 'Server error creating job' });
    }
};

// PUT /api/jobs/:id
// update an existing job application
const updateJob = async (req, res) => {
    try {
        const job = await JobApplication.findOne({
            _id: req.params.id,
            user: req.user._id // make sure this job belongs to the logged in user
        });

        if (!job) {
            return res.status(404).json({ message: 'Job application not found' });
        }

        const { company, role, status, location, salary, jobUrl, source, appliedDate } = req.body;

        // update only the fields that were sent
        if (company) job.company = company;
        if (role) job.role = role;
        if (status) job.status = status;
        if (location !== undefined) job.location = location;
        if (salary !== undefined) job.salary = salary;
        if (jobUrl !== undefined) job.jobUrl = jobUrl;
        if (source !== undefined) job.source = source;
        if (appliedDate) job.appliedDate = appliedDate;

        await job.save();
        res.json(job);
    } catch (error) {
        console.error('Update job error:', error.message);
        res.status(500).json({ message: 'Server error updating job' });
    }
};

// DELETE /api/jobs/:id
// delete a job application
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
        console.error('Delete job error:', error.message);
        res.status(500).json({ message: 'Server error deleting job' });
    }
};

// POST /api/jobs/:id/notes
// add a note to a job application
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
        console.error('Add note error:', error.message);
        res.status(500).json({ message: 'Server error adding note' });
    }
};

// DELETE /api/jobs/:id/notes/:noteId
// delete a note from a job application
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
        console.error('Delete note error:', error.message);
        res.status(500).json({ message: 'Server error deleting note' });
    }
};

module.exports = { getJobs, createJob, updateJob, deleteJob, addNote, deleteNote };