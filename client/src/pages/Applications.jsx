// client/src/pages/Applications.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = ['Applied', 'Phone Screen', 'Interview', 'Technical Test', 'Offer', 'Accepted', 'Rejected'];

const Applications = () => {
    const { token } = useAuth();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('All');
    const [showForm, setShowForm] = useState(false);
    const [editingApp, setEditingApp] = useState(null);
    const [countries, setCountries] = useState([]);
    const [form, setForm] = useState({
        company: '', role: '', status: 'Applied',
        location: '', salary: '', source: '', jobUrl: '',
        jobId: '', referralName: ''
    });

    // fetch countries when token is available
    useEffect(() => {
        const fetchCountries = async () => {
            if (!token) return;
            try {
                const res = await axios.get('/api/external/countries');
                setCountries(res.data);
            } catch (err) {
                // countries failed to load — dropdown will just show Remote
            }
        };
        fetchCountries();
    }, [token]);

    useEffect(() => {
        fetchApplications();
    }, []);

    const fetchApplications = async () => {
        try {
            const res = await axios.get('/api/jobs');
            setApplications(res.data);
        } catch (err) {
            // failed to load applications
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingApp) {
                await axios.put(`/api/jobs/${editingApp._id}`, form);
            } else {
                await axios.post('/api/jobs', form);
            }
            setShowForm(false);
            setEditingApp(null);
            setForm({
                company: '', role: '', status: 'Applied',
                location: '', salary: '', source: '', jobUrl: '',
                jobId: '', referralName: ''
            });
            fetchApplications();
        } catch (err) {
            // failed to save
        }
    };

    const handleEdit = (app) => {
        setEditingApp(app);
        setForm({
            company: app.company, role: app.role, status: app.status,
            location: app.location || '', salary: app.salary || '',
            source: app.source || '', jobUrl: app.jobUrl || '',
            jobId: app.jobId || '', referralName: app.referralName || ''
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this application?')) return;
        try {
            await axios.delete(`/api/jobs/${id}`);
            fetchApplications();
        } catch (err) {
            // failed to delete
        }
    };

    const filtered = filterStatus === 'All'
        ? applications
        : applications.filter(a => a.status === filterStatus);

    if (loading) return <div style={{ padding: '2rem' }}>Loading...</div>;

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h1>My Applications</h1>
                <button onClick={() => { setShowForm(!showForm); setEditingApp(null); }} style={styles.addBtn}>
                    {showForm ? 'Cancel' : '+ Add Application'}
                </button>
            </div>

            {showForm && (
                <div style={styles.form}>
                    <h3>{editingApp ? 'Edit Application' : 'Add New Application'}</h3>
                    <form onSubmit={handleSubmit}>
                        <div style={styles.formGrid}>
                            <input placeholder="Company *" value={form.company}
                                onChange={e => setForm({...form, company: e.target.value})}
                                required style={styles.input} />
                            <input placeholder="Role *" value={form.role}
                                onChange={e => setForm({...form, role: e.target.value})}
                                required style={styles.input} />
                            <select value={form.status}
                                onChange={e => setForm({...form, status: e.target.value})}
                                style={styles.input}>
                                {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
                            </select>

                            {/* location dropdown powered by RestCountries API */}
                            <select value={form.location}
                                onChange={e => setForm({...form, location: e.target.value})}
                                style={styles.input}>
                                <option value="">Select Location...</option>
                                <option value="Remote">Remote</option>
                                {countries.map(country => (
                                    <option key={country} value={country}>{country}</option>
                                ))}
                            </select>

                            <input placeholder="Salary" value={form.salary}
                                onChange={e => setForm({...form, salary: e.target.value})}
                                style={styles.input} />
                            <input placeholder="Source (LinkedIn, RemoteOK...)" value={form.source}
                                onChange={e => setForm({...form, source: e.target.value})}
                                style={styles.input} />
                            <input placeholder="Job URL" value={form.jobUrl}
                                onChange={e => setForm({...form, jobUrl: e.target.value})}
                                style={styles.input} />
                            <input placeholder="Job ID (optional)" value={form.jobId}
                                onChange={e => setForm({...form, jobId: e.target.value})}
                                style={styles.input} />
                            <input placeholder="Referral Name (optional)" value={form.referralName}
                                onChange={e => setForm({...form, referralName: e.target.value})}
                                style={styles.input} />
                        </div>
                        <button type="submit" style={styles.saveBtn}>
                            {editingApp ? 'Save Changes' : 'Add Application'}
                        </button>
                    </form>
                </div>
            )}

            <div style={styles.filters}>
                {['All', ...STATUS_OPTIONS].map(s => (
                    <button key={s} onClick={() => setFilterStatus(s)}
                        style={filterStatus === s ? styles.activeFilter : styles.filterBtn}>
                        {s}
                    </button>
                ))}
            </div>

            {filtered.length === 0 ? (
                <p>No applications found.</p>
            ) : (
                <table style={styles.table}>
                    <thead style={styles.thead}>
                        <tr>
                            <th>Company</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Location</th>
                            <th>Job ID</th>
                            <th>Referral</th>
                            <th>Date Applied</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(app => (
                            <tr key={app._id} style={styles.row}>
                                <td>{app.company}</td>
                                <td>{app.role}</td>
                                <td>{app.status}</td>
                                <td>{app.location || '—'}</td>
                                <td>{app.jobId || '—'}</td>
                                <td>{app.referralName || '—'}</td>
                                <td>{new Date(app.appliedDate).toLocaleDateString()}</td>
                                <td>
                                    <button onClick={() => handleEdit(app)} style={styles.editBtn}>Edit</button>
                                    <button onClick={() => handleDelete(app._id)} style={styles.deleteBtn}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

const styles = {
    container: { padding: '2rem' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
    addBtn: { background: '#2c3e50', color: 'white', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '4px', cursor: 'pointer' },
    form: { background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '1.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
    formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', marginBottom: '1rem' },
    input: { padding: '0.6rem', border: '1px solid #ccc', borderRadius: '4px', fontSize: '0.9rem' },
    saveBtn: { background: '#27ae60', color: 'white', border: 'none', padding: '0.6rem 1.5rem', borderRadius: '4px', cursor: 'pointer' },
    filters: { display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' },
    filterBtn: { padding: '0.4rem 0.8rem', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer', background: 'white' },
    activeFilter: { padding: '0.4rem 0.8rem', border: '1px solid #2c3e50', borderRadius: '4px', cursor: 'pointer', background: '#2c3e50', color: 'white' },
    table: { width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: '8px' },
    thead: { background: '#2c3e50', color: 'white' },
    row: { borderBottom: '1px solid #eee' },
    editBtn: { background: '#3498db', color: 'white', border: 'none', padding: '0.3rem 0.7rem', borderRadius: '4px', cursor: 'pointer', marginRight: '0.5rem' },
    deleteBtn: { background: '#e74c3c', color: 'white', border: 'none', padding: '0.3rem 0.7rem', borderRadius: '4px', cursor: 'pointer' }
};

export default Applications;