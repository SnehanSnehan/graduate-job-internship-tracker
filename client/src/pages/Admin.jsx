// client/src/pages/Admin.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Admin = () => {
    const { user, token } = useAuth();
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    const headers = { Authorization: `Bearer ${token}` };

    // redirect non-admin users away immediately
    useEffect(() => {
        if (user && user.role !== 'admin') {
            navigate('/dashboard');
        }
    }, [user]);

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const [usersRes, statsRes] = await Promise.all([
                    axios.get('/api/admin/users', { headers }),
                    axios.get('/api/admin/stats', { headers })
                ]);
                setUsers(usersRes.data);
                setStats(statsRes.data);
            } catch (err) {
                console.error('Failed to fetch admin data:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchAdminData();
    }, [token]);

    const handlePromote = async (userId) => {
        try {
            const res = await axios.put(`/api/admin/users/${userId}/promote`, {}, { headers });
            setMessage(res.data.message);
            // refresh users list
            const usersRes = await axios.get('/api/admin/users', { headers });
            setUsers(usersRes.data);
        } catch (err) {
            setMessage(err.response?.data?.message || 'Failed to update role');
        }
    };

    if (loading) return <div style={{ padding: '2rem' }}>Loading admin dashboard...</div>;

    return (
        <div style={styles.container}>
            <h1>Admin Dashboard</h1>
            <p style={styles.subtitle}>Platform management and statistics</p>

            {message && <p style={styles.message}>{message}</p>}

            {/* platform stats */}
            {stats && (
                <div style={styles.statsRow}>
                    <div style={styles.statCard}>
                        <h2>{stats.totalUsers}</h2>
                        <p>Total Users</p>
                    </div>
                    <div style={styles.statCard}>
                        <h2>{stats.totalApplications}</h2>
                        <p>Total Applications</p>
                    </div>
                </div>
            )}

            {/* popular companies */}
            {stats && stats.popularCompanies.length > 0 && (
                <div style={styles.section}>
                    <h3>Most Tracked Companies</h3>
                    <table style={styles.table}>
                        <thead style={styles.thead}>
                            <tr>
                                <th>Company</th>
                                <th>Applications</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.popularCompanies.map(c => (
                                <tr key={c._id} style={styles.row}>
                                    <td>{c._id}</td>
                                    <td>{c.count}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* all users table */}
            <div style={styles.section}>
                <h3>All Registered Users</h3>
                <table style={styles.table}>
                    <thead style={styles.thead}>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Registered</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u._id} style={styles.row}>
                                <td>{u.name}</td>
                                <td>{u.email}</td>
                                <td>
                                    <span style={u.role === 'admin' ? styles.adminBadge : styles.userBadge}>
                                        {u.role}
                                    </span>
                                </td>
                                <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                                <td>
                                    {u._id !== user.id && (
                                        <button
                                            onClick={() => handlePromote(u._id)}
                                            style={u.role === 'admin' ? styles.demoteBtn : styles.promoteBtn}>
                                            {u.role === 'admin' ? 'Demote' : 'Promote to Admin'}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const styles = {
    container: { padding: '2rem' },
    subtitle: { color: '#666', marginBottom: '2rem' },
    message: { background: '#d4edda', color: '#155724', padding: '0.8rem', borderRadius: '4px', marginBottom: '1rem' },
    statsRow: { display: 'flex', gap: '1rem', marginBottom: '2rem' },
    statCard: { background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', textAlign: 'center', minWidth: '150px' },
    section: { background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginBottom: '2rem' },
    table: { width: '100%', borderCollapse: 'collapse', marginTop: '1rem' },
    thead: { background: '#2c3e50', color: 'white' },
    row: { borderBottom: '1px solid #eee' },
    adminBadge: { background: '#e74c3c', color: 'white', padding: '0.2rem 0.6rem', borderRadius: '3px', fontSize: '0.8rem' },
    userBadge: { background: '#3498db', color: 'white', padding: '0.2rem 0.6rem', borderRadius: '3px', fontSize: '0.8rem' },
    promoteBtn: { background: '#e74c3c', color: 'white', border: 'none', padding: '0.3rem 0.7rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' },
    demoteBtn: { background: '#95a5a6', color: 'white', border: 'none', padding: '0.3rem 0.7rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }
};

export default Admin;