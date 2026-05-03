// client/src/pages/Home.jsx
import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div style={styles.container}>
            <h1>Graduate Job & Internship Tracker</h1>
            <p style={styles.subtitle}>
                Track all your job applications in one place.
                Never miss a follow-up deadline again.
            </p>
            <div style={styles.buttons}>
                <Link to="/register" style={styles.primaryBtn}>
                    Get Started
                </Link>
                <Link to="/login" style={styles.secondaryBtn}>
                    Login
                </Link>
            </div>
        </div>
    );
};

const styles = {
    container: {
        textAlign: 'center',
        padding: '5rem 2rem'
    },
    subtitle: {
        fontSize: '1.2rem',
        color: '#666',
        margin: '1rem 0 2rem'
    },
    buttons: {
        display: 'flex',
        gap: '1rem',
        justifyContent: 'center'
    },
    primaryBtn: {
        backgroundColor: '#2c3e50',
        color: 'white',
        padding: '0.8rem 2rem',
        borderRadius: '4px',
        fontSize: '1rem'
    },
    secondaryBtn: {
        backgroundColor: 'white',
        color: '#2c3e50',
        padding: '0.8rem 2rem',
        borderRadius: '4px',
        fontSize: '1rem',
        border: '2px solid #2c3e50'
    }
};

export default Home;