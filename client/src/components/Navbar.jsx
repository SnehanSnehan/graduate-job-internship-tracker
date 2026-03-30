// client/src/components/Navbar.jsx
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav style={styles.nav}>
            <div style={styles.brand}>
                <Link to="/">Job Tracker</Link>
            </div>

            <div style={styles.links}>
                {user ? (
                    // show these links when logged in
                    <>
                        <Link to="/dashboard">Dashboard</Link>
                        <Link to="/applications">My Applications</Link>
                        <Link to="/jobs">Discover Jobs</Link>
                        <Link to="/analytics">Analytics</Link>
                        {user.role === 'admin' && (
                            <Link to="/admin">Admin</Link>
                        )}
                        <span style={styles.username}>Hi, {user.name}</span>
                        <button onClick={handleLogout} style={styles.logoutBtn}>
                            Logout
                        </button>
                    </>
                ) : (
                    // show these links when not logged in
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

const styles = {
    nav: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem 2rem',
        backgroundColor: '#2c3e50',
        color: 'white'
    },
    brand: {
        fontSize: '1.5rem',
        fontWeight: 'bold',
        color: 'white'
    },
    links: {
        display: 'flex',
        gap: '1.5rem',
        alignItems: 'center',
        color: 'white'
    },
    username: {
        color: '#bdc3c7'
    },
    logoutBtn: {
        background: '#e74c3c',
        color: 'white',
        border: 'none',
        padding: '0.4rem 1rem',
        borderRadius: '4px',
        cursor: 'pointer'
    }
};

export default Navbar;