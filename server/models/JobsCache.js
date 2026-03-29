// server/models/JobsCache.js
const mongoose = require('mongoose');

// this collection stores job listings fetched from RemoteOK API
// if the API goes down, we serve from this cache instead of showing an error
const jobsCacheSchema = new mongoose.Schema({
    jobs: {
        type: Array,
        required: true
    },
    fetchedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('JobsCache', jobsCacheSchema);