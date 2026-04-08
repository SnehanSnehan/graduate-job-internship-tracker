// client/src/pages/Analytics.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
    PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';

// colours for the pie chart slices
const STATUS_COLORS = {
    'Applied': '#3498db',
    'Phone Screen': '#9b59b6',
    'Interview': '#f39c12',
    'Technical Test': '#1abc9c',
    'Offer': '#27ae60',
    'Accepted': '#2ecc71',
    'Rejected': '#e74c3c'
};

const Analytics = () => {
    const { token } = useAuth();
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/jobs', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setApplications(res.data);
            } catch (err) {
                console.error('Failed to fetch applications:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchApplications();
    }, [token]);

    // build data for pie chart — count applications per status
    const statusData = Object.entries(
        applications.reduce((acc, app) => {
            acc[app.status] = (acc[app.status] || 0) + 1;
            return acc;
        }, {})
    ).map(([name, value]) => ({ name, value }));

    // build data for bar chart — applications per week
    const weeklyData = applications.reduce((acc, app) => {
        const date = new Date(app.appliedDate);
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        const weekKey = weekStart.toLocaleDateString('en-GB', { month: 'short', day: 'numeric', timeZone: 'Europe/Dublin' });
        acc[weekKey] = (acc[weekKey] || 0) + 1;
        return acc;
    }, {});

    const barData = Object.entries(weeklyData)
        .map(([week, count]) => ({ week, count }))
        .slice(-8); // show last 8 weeks only

    // calculate key statistics
    const total = applications.length;
    const responded = applications.filter(a =>
        ['Phone Screen', 'Interview', 'Technical Test', 'Offer', 'Accepted', 'Rejected'].includes(a.status)
    ).length;
    const interviews = applications.filter(a =>
        ['Interview', 'Technical Test', 'Offer', 'Accepted'].includes(a.status)
    ).length;
    const offers = applications.filter(a =>
        ['Offer', 'Accepted'].includes(a.status)
    ).length;

    const responseRate = total > 0 ? Math.round((responded / total) * 100) : 0;
    const interviewRate = responded > 0 ? Math.round((interviews / responded) * 100) : 0;
    const offerRate = interviews > 0 ? Math.round((offers / interviews) * 100) : 0;

    if (loading) return <div style={{ padding: '2rem' }}>Loading analytics...</div>;

    return (
        <div style={styles.container}>
            <h1>Analytics</h1>
            <p style={styles.subtitle}>Your job search performance at a glance</p>

            {/* stat cards */}
            <div style={styles.stats}>
                <div style={styles.statCard}>
                    <h2>{total}</h2>
                    <p>Total Applications</p>
                </div>
                <div style={styles.statCard}>
                    <h2>{responseRate}%</h2>
                    <p>Response Rate</p>
                </div>
                <div style={styles.statCard}>
                    <h2>{interviewRate}%</h2>
                    <p>Interview Rate</p>
                </div>
                <div style={styles.statCard}>
                    <h2>{offerRate}%</h2>
                    <p>Offer Rate</p>
                </div>
            </div>

            {total === 0 ? (
                <div style={styles.empty}>
                    <p>No applications yet. Add some applications to see your analytics.</p>
                </div>
            ) : (
                <div style={styles.charts}>
                    {/* pie chart — applications by status */}
                    <div style={styles.chartBox}>
                        <h3>Applications by Status</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={100}
                                    label={({ name, value }) => `${name}: ${value}`}
                                >
                                    {statusData.map((entry) => (
                                        <Cell
                                            key={entry.name}
                                            fill={STATUS_COLORS[entry.name] || '#95a5a6'}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    {/* bar chart — applications per week */}
                    <div style={styles.chartBox}>
                        <h3>Applications Per Week</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={barData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="week" />
                                <YAxis allowDecimals={false} />
                                <Tooltip />
                                <Bar dataKey="count" fill="#2c3e50" name="Applications" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}
        </div>
    );
};

const styles = {
    container: { padding: '2rem' },
    subtitle: { color: '#666', marginBottom: '2rem' },
    stats: { display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' },
    statCard: {
        background: 'white', padding: '1.5rem', borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)', textAlign: 'center', minWidth: '150px', flex: 1
    },
    charts: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' },
    chartBox: { background: 'white', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
    empty: { textAlign: 'center', padding: '3rem', color: '#666' }
};

export default Analytics;