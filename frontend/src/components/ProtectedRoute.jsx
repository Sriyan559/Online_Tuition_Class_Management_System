import { Outlet, Navigate, useLocation } from 'react-router-dom';

/**
 * Protects dashboard routes: only signed-up members who have logged in can access.
 * Redirects to log in if no token is present.
 */
const ProtectedRoute = () => {
    const token = localStorage.getItem('token');
    const location = useLocation();

    if (!token) {
        return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
