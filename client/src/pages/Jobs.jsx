// client/src/pages/Jobs.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Jobs = () => {
    const { token } = useAuth();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [tracked, setTracked] = useState({});

    const headers = { Authorization: `Bearer ${token}` };

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/external/jobs', { headers });
                setJobs(res.data);
            } catch (err) {
                setError('Could not load job listings. Please try again later.');
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    // track this job — adds it to the user's applications
    const handleTrack = async (job) => {
        try {
            await axios.post('http://localhost:5000/api/jobs', {
                company: job.company,
                role: job.role,
                location: job.location,
                jobUrl: job.jobUrl,
                source: 'RemoteOK',
                status: 'Applied'
            }, { headers: { ...headers, 'Content-Type': 'application/json' } });

            // mark this job as tracked so button changes
            setTracked(prev => ({ ...prev, [job.id]: true }));
        } catch (err) {
            console.error('Failed to track job:', err);
        }
    };

    // filter jobs by search term
    const filtered = jobs.filter(job =>
        job.company?.toLowerCase().includes(search.toLowerCase()) ||
        job.role?.toLowerCase().includes(search.toLowerCase()) ||
        job.tags?.some(tag => tag.toLowerCase().includes(search.toLowerCase()))
    );

    if (loading) return <div style={{ padding: '2rem' }}>Loading live job listings...</div>;

    return (
        <div style={styles.container}>
            <h1>Discover Jobs</h1>
            <p style={styles.subtitle}>Live remote job listings from RemoteOK</p>

            {error && <p style={styles.error}>{error}</p>}

            {/* search bar */}
            <input
                placeholder="Search by company, role or tag..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={styles.search}
            />

            <p style={styles.count}>{filtered.length} jobs found</p>

            {/* job cards */}
            <div style={styles.grid}>
                {filtered.map(job => (
                    <div key={job.id} style={styles.card}>
                        <div style={styles.cardHeader}>
                            <h3 style={styles.role}>{job.role}</h3>
                            <span style={styles.company}>{job.company}</span>
                        </div>
                        <p style={styles.location}>📍 {job.location}</p>
                        {job.salary && <p style={styles.salary}>💰 {job.salary}</p>}

                        {/* tags */}
                        <div style={styles.tags}>
                            {job.tags?.slice(0, 4).map(tag => (
                                <span key={tag} style={styles.tag}>{tag}</span>
                            ))}
                        </div>

                        <div style={styles.cardFooter}>
                            <a href={job.jobUrl} target="_blank" rel="noreferrer" style={styles.viewBtn}>
                                View Job
                            </a>
                            <button
                                onClick={() => handleTrack(job)}
                                disabled={tracked[job.id]}
                                style={tracked[job.id] ? styles.trackedBtn : styles.trackBtn}>
                                {tracked[job.id] ? '✓ Tracked' : 'Track This Job'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const styles = {
    container: { padding: '2rem' },
    subtitle: { color: '#666', marginBottom: '1rem' },
    error: { color: 'red', marginBottom: '1rem' },
    search: { width: '100%', padding: '0.8rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '1rem', marginBottom: '0.5rem' },
    count: { color: '#666', marginBottom: '1rem' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' },
    card: { background: 'white', borderRadius: '8px', padding: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
    cardHeader: { marginBottom: '0.5rem' },
    role: { fontSize: '1.1rem', marginBottom: '0.2rem' },
    company: { color: '#666', fontSize: '0.9rem' },
    location: { color: '#555', fontSize: '0.9rem', marginBottom: '0.3rem' },
    salary: { color: '#27ae60', fontSize: '0.9rem', marginBottom: '0.5rem' },
    tags: { display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginBottom: '1rem' },
    tag: { background: '#eef', color: '#336', padding: '0.2rem 0.5rem', borderRadius: '3px', fontSize: '0.75rem' },
    cardFooter: { display: 'flex', gap: '0.5rem', justifyContent: 'space-between' },
    viewBtn: { background: '#2c3e50', color: 'white', padding: '0.5rem 1rem', borderRadius: '4px', fontSize: '0.85rem' },
    trackBtn: { background: '#27ae60', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' },
    trackedBtn: { background: '#95a5a6', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'not-allowed', fontSize: '0.85rem' }
};

export default Jobs;