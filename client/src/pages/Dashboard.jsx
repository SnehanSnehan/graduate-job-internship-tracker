// client/src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const response = await axios.get('/api/jobs');
                setApplications(response.data);
            } catch (err) {
                setLoading(false);
            } finally {
                setLoading(false);
            }
        };
        fetchApplications();
    }, []);

    const total = applications.length;
    const interviews = applications.filter(a => a.status === 'Interview').length;
    const offers = applications.filter(a => a.status === 'Offer' || a.status === 'Accepted').length;
    const rejected = applications.filter(a => a.status === 'Rejected').length;

    // find applications that need follow-up today or are overdue
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const followUps = applications.filter(a => {
        if (!a.followUpDate) return false;
        if (['Offer', 'Accepted', 'Rejected'].includes(a.status)) return false;
        const followUp = new Date(a.followUpDate);
        followUp.setHours(0, 0, 0, 0);
        return followUp <= today;
    });

    if (loading) return <div style={styles.center}>Loading dashboard...</div>;

    return (
        <div style={styles.container}>
            <h1>Dashboard</h1>
            <p style={styles.subtitle}>Welcome back! Here's your job search summary.</p>

            {/* follow-up reminders alert */}
            {followUps.length > 0 && (
                <div style={styles.reminderBox}>
                    <h3 style={styles.reminderTitle}>
                        🔔 {followUps.length} Application{followUps.length > 1 ? 's' : ''} Need Follow-up
                    </h3>
                    <ul style={styles.reminderList}>
                        {followUps.map(app => (
                            <li key={app._id} style={styles.reminderItem}>
                                <strong>{app.company}</strong> — {app.role}
                                {app.referralName && (
                                    <span style={styles.referral}> (Referral: {app.referralName})</span>
                                )}
                                <span style={styles.dueDate}>
                                    Due: {new Date(app.followUpDate).toLocaleDateString()}
                                </span>
                            </li>
                        ))}
                    </ul>
                    <p style={styles.reminderHint}>
                        Go to <a href="/applications">My Applications</a> to update these.
                    </p>
                </div>
            )}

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
                            <th>Follow-up Due</th>
                        </tr>
                    </thead>
                    <tbody>
                        {applications.slice(0, 5).map(app => {
                            const isOverdue = app.followUpDate &&
                                new Date(app.followUpDate) <= today &&
                                !['Offer', 'Accepted', 'Rejected'].includes(app.status);
                            return (
                                <tr key={app._id} style={isOverdue ? styles.overdueRow : {}}>
                                    <td>{app.company}</td>
                                    <td>{app.role}</td>
                                    <td>{app.status}</td>
                                    <td>{new Date(app.appliedDate).toLocaleDateString()}</td>
                                    <td style={isOverdue ? styles.overdueText : {}}>
                                        {app.followUpDate
                                            ? new Date(app.followUpDate).toLocaleDateString()
                                            : '—'}
                                        {isOverdue && ' ⚠️'}
                                    </td>
                                </tr>
                            );
                        })}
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
    reminderBox: {
        background: '#fff3cd',
        border: '1px solid #ffc107',
        borderRadius: '8px',
        padding: '1.5rem',
        marginBottom: '2rem'
    },
    reminderTitle: { color: '#856404', marginBottom: '1rem' },
    reminderList: { listStyle: 'none', padding: 0, marginBottom: '1rem' },
    reminderItem: {
        padding: '0.5rem 0',
        borderBottom: '1px solid #ffeeba',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.5rem'
    },
    referral: { color: '#856404', fontSize: '0.9rem' },
    dueDate: {
        background: '#e74c3c',
        color: 'white',
        padding: '0.2rem 0.6rem',
        borderRadius: '3px',
        fontSize: '0.8rem'
    },
    reminderHint: { color: '#856404', fontSize: '0.9rem' },
    cards: { display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' },
    card: {
        background: 'white', padding: '1.5rem', borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)', textAlign: 'center', minWidth: '150px'
    },
    sectionTitle: { marginBottom: '1rem' },
    table: { width: '100%', borderCollapse: 'collapse', background: 'white' },
    overdueRow: { background: '#fff3cd' },
    overdueText: { color: '#e74c3c', fontWeight: 'bold' }
};

export default Dashboard;