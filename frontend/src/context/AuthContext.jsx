// @refresh reset
/* eslint-disable react-hooks/set-state-in-effect */
import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null); // { role, userId, entityId, token }
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        try {
            // Hydrate from localStorage
            const token = localStorage.getItem('token');
            const role = localStorage.getItem('role');
            const userId = localStorage.getItem('userId');
            const entityId = localStorage.getItem('entityId');
            const email = localStorage.getItem('email');
            const username = localStorage.getItem('username');

            if (token && role) {
                setUser({
                    token,
                    role,
                    userId: userId ? parseInt(userId) : null,
                    entityId: entityId ? parseInt(entityId) : null,
                    email,
                    username
                });

                // Update axios default header safely
                if (api.defaults && api.defaults.headers && api.defaults.headers.common) {
                    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                } else if (api.defaults && api.defaults.headers) {
                    api.defaults.headers['Authorization'] = `Bearer ${token}`;
                }
            }
        } catch (error) {
            console.error("Failed to hydrate auth state:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    const login = (data) => {
        // Data comes from backend response: { token, role, userId, entityId, email, username }
        setUser(data);
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.role);
        if (data.userId) localStorage.setItem('userId', data.userId);
        if (data.entityId) localStorage.setItem('entityId', data.entityId);
        if (data.email) localStorage.setItem('email', data.email);
        if (data.username) localStorage.setItem('username', data.username);

        if (api.defaults && api.defaults.headers && api.defaults.headers.common) {
            api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
        }

        // Redirect based on role
        if (!data.role) {
            console.error("Login data missing role");
            navigate('/');
            return;
        }
        const rolePath = data.role.toLowerCase() === 'admin' ? '/admin-dashboard' : `/${data.role.toLowerCase()}-dashboard`;
        navigate(rolePath);
    };

    const logout = () => {
        setUser(null);
        localStorage.clear();
        if (api.defaults && api.defaults.headers && api.defaults.headers.common) {
            delete api.defaults.headers.common['Authorization'];
        }
        navigate('/');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {loading ? <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading application...</div> : children}
        </AuthContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
