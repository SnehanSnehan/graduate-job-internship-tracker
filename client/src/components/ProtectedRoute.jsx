// client/src/components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// this component wraps any page that requires login
// if the user has no token, they get redirected to /login automatically
const ProtectedRoute = ({ children }) => {
    const { token, loading } = useAuth();

    // wait until we've checked localStorage before deciding
    if (loading) {
        return <div>Loading...</div>;
    }

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default ProtectedRoute;