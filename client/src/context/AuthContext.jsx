// client/src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';

// create the context — think of this as a global variable
// that any component in the app can read from
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // when the app first loads, check if there's a saved token in localStorage
    // this keeps the user logged in after a page refresh
    useEffect(() => {
        const savedToken = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
        if (savedToken && savedUser) {
            setToken(savedToken);
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    // called after successful login or register
    const login = (userData, userToken) => {
        setUser(userData);
        setToken(userToken);
        localStorage.setItem('token', userToken);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    // called when user clicks logout
    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

// custom hook so any component can easily access auth state
// usage: const { user, token, login, logout } = useAuth();
export const useAuth = () => useContext(AuthContext);