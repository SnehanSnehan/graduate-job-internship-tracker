// client/src/pages/ForgotPassword.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            const res = await axios.post('/api/auth/reset-password', {
                email,
                newPassword
            });
            setMessage(res.data.message);
            setEmail('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err) {
            setError(err.response?.data?.message || 'Reset failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2>Reset Password</h2>
                <p style={styles.info}>
                    Enter your email address and choose a new password.
                </p>

                {message && <p style={styles.success}>{message}</p>}
                {error && <p style={styles.error}>{error}</p>}

                <form onSubmit={handleSubmit}>
                    <div style={styles.field}>
                        <label>Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                            style={styles.input}
                            placeholder="Enter your registered email"
                        />
                    </div>
                    <div style={styles.field}>
                        <label>New Password</label>
                        <input
                            type="password"
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                            required
                            style={styles.input}
                            placeholder="At least 6 characters"
                        />
                    </div>
                    <div style={styles.field}>
                        <label>Confirm New Password</label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e.target.value)}
                            required
                            style={styles.input}
                            placeholder="Repeat your new password"
                        />
                    </div>
                    <button type="submit" disabled={loading} style={styles.btn}>
                        {loading ? 'Resetting...' : 'Reset Password'}
                    </button>
                </form>

                <p style={styles.link}>
                    Remember your password? <Link to="/login">Login</Link>
                </p>
            </div>
        </div>
    );
};

const styles = {
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '80vh'
    },
    card: {
        background: 'white',
        padding: '2rem',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        width: '100%',
        maxWidth: '400px'
    },
    info: {
        color: '#666',
        fontSize: '0.9rem',
        marginBottom: '1rem'
    },
    field: {
        marginBottom: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.3rem'
    },
    input: {
        padding: '0.6rem',
        borderRadius: '4px',
        border: '1px solid #ccc',
        fontSize: '1rem'
    },
    btn: {
        width: '100%',
        padding: '0.8rem',
        backgroundColor: '#2c3e50',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        fontSize: '1rem',
        cursor: 'pointer',
        marginTop: '0.5rem'
    },
    success: {
        color: 'green',
        background: '#d4edda',
        padding: '0.8rem',
        borderRadius: '4px',
        marginBottom: '1rem'
    },
    error: {
        color: 'red',
        marginBottom: '1rem'
    },
    link: {
        textAlign: 'center',
        marginTop: '1rem'
    }
};

export default ForgotPassword;