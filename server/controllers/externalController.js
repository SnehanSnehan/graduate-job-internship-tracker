// server/controllers/externalController.js
const axios = require('axios');
const JobsCache = require('../models/JobsCache');

// simple in-memory cache to avoid hammering RemoteOK on every request
let memoryCache = null;
let memoryCacheTime = null;
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes in milliseconds

// GET /api/external/jobs
// fetches live job listings from RemoteOK API
const getExternalJobs = async (req, res) => {
    try {
        // check if we have a fresh in-memory cache first
        const now = Date.now();
        if (memoryCache && memoryCacheTime && (now - memoryCacheTime < CACHE_DURATION)) {
            console.log('Serving jobs from memory cache');
            return res.json(memoryCache);
        }

        // fetch fresh data from RemoteOK
        const response = await axios.get(process.env.REMOTEOK_API_URL, {
            headers: {
                // RemoteOK requires a user-agent header or it blocks the request
                'User-Agent': 'GraduateJobTracker/1.0'
            },
            timeout: 10000 // 10 second timeout
        });

        // RemoteOK returns an array — first item is metadata, rest are jobs
        const jobs = response.data.slice(1).map(job => ({
            id: job.id,
            company: job.company,
            role: job.position,
            location: job.location || 'Remote',
            tags: job.tags || [],
            jobUrl: job.url,
            salary: job.salary || null,
            date: job.date
        }));

        // save to memory cache
        memoryCache = jobs;
        memoryCacheTime = now;

        // also save to MongoDB cache for graceful degradation
        // if RemoteOK goes down next time, we serve from here
        await JobsCache.deleteMany({}); // clear old cache
        await JobsCache.create({ jobs });

        res.json(jobs);
    } catch (error) {
        console.error('RemoteOK API error:', error.message);

        // graceful degradation — try to serve from MongoDB cache
        try {
            const cached = await JobsCache.findOne().sort({ fetchedAt: -1 });
            if (cached) {
                console.log('Serving jobs from MongoDB cache due to API error');
                return res.json(cached.jobs);
            }
        } catch (cacheError) {
            console.error('Cache retrieval error:', cacheError.message);
        }

        res.status(503).json({
            message: 'Job listings temporarily unavailable. Please try again later.'
        });
    }
};

// GET /api/external/countries
// fetches country list from RestCountries API
const getCountries = async (req, res) => {
    try {
        const response = await axios.get(`${process.env.COUNTRIES_API_URL}?fields=name`, {
    timeout: 10000
});

        // extract just the country names and sort alphabetically
        const countries = response.data
            .map(country => country.name.common)
            .sort();

        res.json(countries);
    } catch (error) {
        console.error('RestCountries API error:', error.message);
        res.status(503).json({
            message: 'Countries list temporarily unavailable.'
        });
    }
};

module.exports = { getExternalJobs, getCountries };