// server/models/JobApplication.js
const mongoose = require('mongoose');

// schema for individual notes on a job application
const noteSchema = new mongoose.Schema({
    text: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const jobApplicationSchema = new mongoose.Schema({
    // links this application to the user who created it
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    company: {
        type: String,
        required: [true, 'Company name is required'],
        trim: true
    },
    role: {
        type: String,
        required: [true, 'Role is required'],
        trim: true
    },
    status: {
        type: String,
        enum: ['Applied', 'Phone Screen', 'Interview', 'Technical Test', 'Offer', 'Accepted', 'Rejected'],
        default: 'Applied'
    },
    location: {
        type: String,
        trim: true
    },
    salary: {
        type: String,
        trim: true
    },
    jobUrl: {
        type: String,
        trim: true
    },
    source: {
        type: String,
        trim: true
        // e.g. LinkedIn, RemoteOK, Direct
    },
    jobId: {
        type: String,
        trim: true
        // job posting ID from the company's system
    },
    referralName: {
        type: String,
        trim: true
        // name of person who referred you for this role
    },
    followUpDate: {
        type: Date,
        default: null
        // automatically set to 3 days after applying
    },
    appliedDate: {
        type: Date,
        default: Date.now
    },
    // notes are embedded directly inside each application
    notes: [noteSchema],
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// automatically update the updatedAt field every time the document is saved
// index on user field — every query filters by user so this speeds up lookups
jobApplicationSchema.index({ user: 1 });
jobApplicationSchema.index({ user: 1, status: 1 }); // compound index for filtered queries
jobApplicationSchema.pre('save', function() {
    this.updatedAt = Date.now();
});

module.exports = mongoose.model('JobApplication', jobApplicationSchema);