// client/src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const { token } = useAuth();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/jobs', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setApplications(response.data);
            } catch (err) {
                console.error('Failed to fetch applications:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchApplications();
    }, [token]);

    // calculate summary stats from the applications array
    const total = applications.length;
    const interviews = applications.filter(a => a.status === 'Interview').length;
    const offers = applications.filter(a => a.status === 'Offer' || a.status === 'Accepted').length;
    const rejected = applications.filter(a => a.status === 'Rejected').length;

    if (loading) return <div style={styles.center}>Loading dashboard...</div>;

    return (
        <div style={styles.container}>
            <h1>Dashboard</h1>
            <p style={styles.subtitle}>Welcome back! Here's your job search summary.</p>

            {/* summary cards */}
            <div style={styles.cards}>
                <div style={styles.card}>
                    <h3>{total}</h3>
                    <p>Total Applications</p>
                </div>
                <div style={styles.card}>
                    <h3>{interviews}</h3>
                    <p>Interviews</p>
                </div>
                <div style={styles.card}>
                    <h3>{offers}</h3>
                    <p>Offers</p>
                </div>
                <div style={styles.card}>
                    <h3>{rejected}</h3>
                    <p>Rejected</p>
                </div>
            </div>

            {/* recent applications */}
            <h2 style={styles.sectionTitle}>Recent Applications</h2>
            {applications.length === 0 ? (
                <p>No applications yet. <a href="/applications">Add your first one!</a></p>
            ) : (
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th>Company</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Date Applied</th>
                        </tr>
                    </thead>
                    <tbody>
                        {applications.slice(0, 5).map(app => (
                            <tr key={app._id}>
                                <td>{app.company}</td>
                                <td>{app.role}</td>
                                <td>{app.status}</td>
                                <td>{new Date(app.appliedDate).toLocaleDateString()}</td>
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
    center: { textAlign: 'center', padding: '2rem' },
    subtitle: { color: '#666', marginBottom: '2rem' },
    cards: { display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' },
    card: {
        background: 'white', padding: '1.5rem', borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)', textAlign: 'center', minWidth: '150px'
    },
    sectionTitle: { marginBottom: '1rem' },
    table: { width: '100%', borderCollapse: 'collapse', background: 'white' }
};

export default Dashboard;