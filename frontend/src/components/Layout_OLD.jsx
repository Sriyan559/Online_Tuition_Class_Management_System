import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, GraduationCap, CreditCard, CalendarCheck, LogOut, Calendar, ClipboardList, Megaphone, FileText, Shield } from 'lucide-react';

const Sidebar = () => {
    const navigate = useNavigate();
    const role = localStorage.getItem('role') || 'ADMIN';

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
    };

    return (
        <aside style={{ width: '260px', background: 'var(--surface-color)', borderRight: '1px solid var(--border-color)', height: '100vh', position: 'fixed', left: 0, top: 0, display: 'flex', flexDirection: 'column' }}>
            <div className="p-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
                <h1 className="text-xl" style={{ color: 'var(--primary-color)' }}>EduManage Pro</h1>
            </div>

            <nav className="p-4" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem', overflowY: 'auto' }}>
                <NavLink to="/dashboard" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : ''}`} style={{ justifyContent: 'flex-start', gap: '10px', width: '100%', color: 'var(--text-primary)' }}>
                    <LayoutDashboard size={20} /> Dashboard
                </NavLink>
                {(role === 'ADMIN' || role === 'TEACHER') && (
                    <>
                        <NavLink to="/students" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : ''}`} style={{ justifyContent: 'flex-start', gap: '10px', width: '100%', color: 'var(--text-primary)' }}>
                            <Users size={20} /> Students
                        </NavLink>
                        <NavLink to="/classes" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : ''}`} style={{ justifyContent: 'flex-start', gap: '10px', width: '100%', color: 'var(--text-primary)' }}>
                            <GraduationCap size={20} /> Classes
                        </NavLink>
                        <NavLink to="/attendance" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : ''}`} style={{ justifyContent: 'flex-start', gap: '10px', width: '100%', color: 'var(--text-primary)' }}>
                            <CalendarCheck size={20} /> Attendance
                        </NavLink>
                        <NavLink to="/payments" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : ''}`} style={{ justifyContent: 'flex-start', gap: '10px', width: '100%', color: 'var(--text-primary)' }}>
                            <CreditCard size={20} /> Payments
                        </NavLink>
                        <NavLink to="/scheduling" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : ''}`} style={{ justifyContent: 'flex-start', gap: '10px', width: '100%', color: 'var(--text-primary)' }}>
                            <Calendar size={20} /> Scheduling
                        </NavLink>
                        <NavLink to="/exams" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : ''}`} style={{ justifyContent: 'flex-start', gap: '10px', width: '100%', color: 'var(--text-primary)' }}>
                            <ClipboardList size={20} /> Exams & Analytics
                        </NavLink>
                    </>
                )}
                <NavLink to="/announcements" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : ''}`} style={{ justifyContent: 'flex-start', gap: '10px', width: '100%', color: 'var(--text-primary)' }}>
                    <Megaphone size={20} /> Announcements
                </NavLink>
                {(role === 'ADMIN') && (
                    <NavLink to="/audit-logs" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : ''}`} style={{ justifyContent: 'flex-start', gap: '10px', width: '100%', color: 'var(--text-primary)' }}>
                        <FileText size={20} /> Audit Logs
                    </NavLink>
                )}
                <NavLink to="/student-dashboard" className={({ isActive }) => `btn ${isActive ? 'btn-primary' : ''}`} style={{ justifyContent: 'flex-start', gap: '10px', width: '100%', color: 'var(--text-primary)' }}>
                    <Shield size={20} /> My Dashboard
                </NavLink>
            </nav>

            <div className="p-4" style={{ borderTop: '1px solid var(--border-color)' }}>
                <button type="button" className="btn" onClick={handleLogout} style={{ justifyContent: 'flex-start', gap: '10px', width: '100%', color: 'var(--secondary-color)' }}>
                    <LogOut size={20} /> Logout
                </button>
            </div>
        </aside>
    );
};

const Layout = () => {
    return (
        <div style={{ paddingLeft: '260px', minHeight: '100vh' }}>
            <Sidebar />
            <main className="container" style={{ padding: '2rem' }}>
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
