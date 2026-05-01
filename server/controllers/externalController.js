// server/controllers/externalController.js
const axios = require('axios');
const JobsCache = require('../models/JobsCache');
const logger = require('../config/logger');

// simple in-memory cache to avoid hammering RemoteOK on every request
let memoryCache = null;
let memoryCacheTime = null;
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes in milliseconds

// GET /api/external/jobs
const getExternalJobs = async (req, res) => {
    try {
        const now = Date.now();
        if (memoryCache && memoryCacheTime && (now - memoryCacheTime < CACHE_DURATION)) {
            logger.info('Serving jobs from memory cache');
            return res.json(memoryCache);
        }

        const response = await axios.get(process.env.REMOTEOK_API_URL, {
            headers: { 'User-Agent': 'GraduateJobTracker/1.0' },
            timeout: 10000
        });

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

        memoryCache = jobs;
        memoryCacheTime = now;

        await JobsCache.deleteMany({});
        await JobsCache.create({ jobs });

        res.json(jobs);
    } catch (error) {
        logger.error(`RemoteOK API error: ${error.message}`);

        try {
            const cached = await JobsCache.findOne().sort({ fetchedAt: -1 });
            if (cached) {
                logger.info('Serving jobs from MongoDB cache due to API error');
                return res.json(cached.jobs);
            }
        } catch (cacheError) {
            logger.error(`Cache retrieval error: ${cacheError.message}`);
        }

        res.status(503).json({
            message: 'Job listings temporarily unavailable. Please try again later.'
        });
    }
};

// GET /api/external/countries
const getCountries = async (req, res) => {
    try {
        const response = await axios.get(`${process.env.COUNTRIES_API_URL}?fields=name`, {
            timeout: 10000
        });

        const countries = response.data
            .map(country => country.name.common)
            .sort();

        res.json(countries);
    } catch (error) {
        logger.error(`RestCountries API error: ${error.message}`);
        res.status(503).json({
            message: 'Countries list temporarily unavailable.'
        });
    }
};

module.exports = { getExternalJobs, getCountries };