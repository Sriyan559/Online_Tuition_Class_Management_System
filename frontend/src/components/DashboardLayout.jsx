import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, Users, GraduationCap, CreditCard, CalendarCheck,
    LogOut, Calendar, ClipboardList, Megaphone, FileText, Shield, Wallet,
    Menu, X, Bell, ChevronDown, User, Search, Settings, BookOpen, MessageSquare, Briefcase, Award, Presentation
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
    { label: 'Dashboard', path: '/admin-dashboard', icon: LayoutDashboard, roles: ['ADMIN'] },
    { label: 'Dashboard', path: '/student-dashboard', icon: LayoutDashboard, roles: ['STUDENT'] },
    { label: 'Dashboard', path: '/teacher-dashboard', icon: LayoutDashboard, roles: ['TEACHER'] },
    { label: 'Announcements', path: '/announcements', icon: Megaphone, roles: ['ALL'] },
    { label: 'Lessons', path: '/lessons', icon: BookOpen, roles: ['STUDENT', 'TEACHER'] },
    { label: 'Schedule', path: '/scheduling', icon: Calendar, roles: ['ADMIN', 'TEACHER', 'STUDENT'] },
    { label: 'Exams', path: '/student-exams', icon: FileText, roles: ['STUDENT'] },
    { label: 'Results', path: '/student-results', icon: Award, roles: ['STUDENT'] },
    { label: 'Attendance', path: '/attendance', icon: CalendarCheck, roles: ['STUDENT', 'TEACHER', 'ADMIN'] },
    { label: 'Class', path: '/classes', icon: Presentation, roles: ['ADMIN', 'TEACHER'] },
    { label: 'Assessments', path: '/exams', icon: ClipboardList, roles: ['ADMIN', 'TEACHER'] },
    { label: 'Finance & Billing', path: '/finance', icon: Wallet, roles: ['ALL'] },
    { label: 'Settings', path: '/settings', icon: Settings, roles: ['ALL'] },

    // Admin specific extras
    { label: 'Students', path: '/students', icon: Users, roles: ['ADMIN', 'TEACHER'] },
    { label: 'Payments', path: '/payments', icon: CreditCard, roles: ['ADMIN'] },
    { label: 'Audit Logs', path: '/audit-logs', icon: FileText, roles: ['ADMIN'] },
];

const Sidebar = ({ isOpen, setIsOpen, role }) => {
    return (
        <motion.aside
            initial={{ x: -260 }}
            animate={{ x: 0 }}
            exit={{ x: -260 }}
            className={`fixed left-0 top-0 h-full w-64 bg-indigo-600 text-white z-50 flex flex-col transition-transform duration-300 ${!isOpen ? '-translate-x-full md:translate-x-0' : 'translate-x-0'} rounded-none md:rounded-r-none`}
        >
            <div className="p-8 pb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center text-white font-bold backdrop-blur-sm">
                        <Shield size={18} fill="currentColor" />
                    </div>
                    <span className="text-xl font-bold tracking-wide">EduManagePro</span>
                </div>
                <button onClick={() => setIsOpen(false)} className="md:hidden text-white/70 hover:text-white">
                    <X size={24} />
                </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-8 px-4 space-y-2">
                {NAV_ITEMS.filter(item => item.roles.includes('ALL') || item.roles.includes(role)).map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `
                            flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                            ${isActive
                                ? 'bg-white text-indigo-600 shadow-lg translate-x-2'
                                : 'text-indigo-100 hover:bg-white/10 hover:translate-x-1'}
                        `}
                    >
                        {({ isActive }) => (
                            <>
                                <item.icon size={20} className={isActive ? 'text-indigo-600' : 'text-indigo-200'} />
                                {item.label}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="p-6">
                <button className="flex items-center gap-3 text-indigo-200 hover:text-white transition-colors text-sm font-medium w-full px-4 py-3 rounded-xl hover:bg-white/10">
                    <LogOut size={20} />
                    Log Out
                </button>
            </div>
        </motion.aside>
    );
};

const DashboardLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);

    const role = user?.role || 'STUDENT';

    const MOCK_NOTIFICATIONS = [
        { id: 1, title: 'New System Update', time: '10 min ago', isRead: false },
        { id: 2, title: 'Your password was changed', time: '1 hour ago', isRead: false },
        { id: 3, title: 'Welcome to EduManage Pro', time: '1 day ago', isRead: true },
    ];

    return (
        <div className="min-h-screen bg-indigo-600 flex">
            {/* The outer bg is indigo to match the sidebar, creating the curved effect if we round the main content */}

            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} role={role} />

            {/* Main Content */}
            <div className="flex-1 md:ml-64 flex flex-col min-h-screen transition-all duration-300 bg-slate-50 md:rounded-l-[2rem] overflow-hidden shadow-2xl relative">

                {/* Header */}
                <header className="h-20 bg-slate-50 border-b border-transparent sticky top-0 z-30 px-4 md:px-8 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setSidebarOpen(true)} className="md:hidden text-slate-500 hover:text-slate-700">
                            <Menu size={24} />
                        </button>

                        {/* Search Bar - styled like the reference */}
                        <div className="hidden md:flex items-center relative w-96">
                            <Search className="absolute left-4 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search"
                                className="w-full pl-12 pr-4 py-2.5 bg-white border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-sm"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 bg-white rounded-full p-1 border border-slate-100 shadow-sm hidden md:flex">
                            <span className="text-xs font-bold text-slate-600 px-2">ENG</span>
                            <ChevronDown size={14} className="text-slate-400 mr-1" />
                        </div>

                        {/* Notifications Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => { setNotificationsOpen(!notificationsOpen); setUserMenuOpen(false); }}
                                className="relative p-2 text-slate-600 hover:text-slate-800 transition-colors"
                            >
                                {MOCK_NOTIFICATIONS.some(n => !n.isRead) && (
                                    <div className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full border border-white flex items-center justify-center text-[10px] text-white font-bold">
                                        {MOCK_NOTIFICATIONS.filter(n => !n.isRead).length}
                                    </div>
                                )}
                                <Bell size={20} />
                            </button>

                            <AnimatePresence>
                                {notificationsOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="absolute right-0 mt-2 w-72 md:w-80 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden"
                                    >
                                        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                                            <h3 className="font-bold text-slate-800">Notifications</h3>
                                            <span className="text-xs font-medium bg-indigo-100 text-indigo-600 px-2 py-1 rounded-full">{MOCK_NOTIFICATIONS.filter(n => !n.isRead).length} new</span>
                                        </div>
                                        <div className="max-h-80 overflow-y-auto">
                                            {MOCK_NOTIFICATIONS.map(notif => (
                                                <div key={notif.id} className={`p-4 border-b border-slate-50 hover:bg-slate-50 transition-colors ${!notif.isRead ? 'bg-indigo-50/30' : ''}`}>
                                                    <div className="flex gap-3">
                                                        <div className="flex-1">
                                                            <p className="text-sm font-medium text-slate-800">{notif.title}</p>
                                                            <p className="text-xs text-slate-500 mt-1">{notif.time}</p>
                                                        </div>
                                                        {!notif.isRead && <div className="w-2 h-2 bg-indigo-600 rounded-full mt-1.5" />}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="p-3 border-t border-slate-100 text-center bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors">
                                            <button className="text-sm font-medium text-indigo-600">View All</button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* User Profile Dropdown */}
                        <div className="relative pl-4 border-l border-slate-200">
                            <div
                                className="flex items-center gap-3 cursor-pointer select-none"
                                onClick={() => { setUserMenuOpen(!userMenuOpen); setNotificationsOpen(false); }}
                            >
                                <div className="w-10 h-10 rounded-full bg-indigo-100 border-2 border-white shadow-sm overflow-hidden">
                                    <img
                                        src={`https://ui-avatars.com/api/?name=${user?.username || 'User'}&background=random`}
                                        alt="Profile"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <div className="hidden md:block">
                                    <p className="text-sm font-bold text-slate-800 leading-tight">{user?.username || 'User'}</p>
                                    <p className="text-xs text-slate-500 capitalize">{user?.role?.toLowerCase() || 'Role'}</p>
                                </div>
                                <ChevronDown size={16} className={`text-slate-400 hidden md:block transition-transform duration-200 ${userMenuOpen ? 'rotate-180' : ''}`} />
                            </div>

                            <AnimatePresence>
                                {userMenuOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="absolute right-0 mt-4 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden"
                                    >
                                        <div className="p-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
                                            <div className="w-12 h-12 rounded-full bg-indigo-100 border-2 border-white shadow-sm overflow-hidden flex-shrink-0">
                                                <img
                                                    src={`https://ui-avatars.com/api/?name=${user?.username || 'User'}&background=random`}
                                                    alt="Profile"
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div className="overflow-hidden">
                                                <p className="text-sm font-bold text-slate-800 truncate">{user?.username || 'User'}</p>
                                                <p className="text-xs text-slate-500 truncate">{user?.email || 'user@example.com'}</p>
                                            </div>
                                        </div>
                                        <div className="p-2">
                                            <button
                                                onClick={() => { setUserMenuOpen(false); navigate('/settings'); }}
                                                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-indigo-600 rounded-xl transition-colors flex items-center gap-3 font-medium"
                                            >
                                                <Settings size={18} className="text-slate-400" />
                                                Edit Profile
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setUserMenuOpen(false);
                                                    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
                                                        console.log('Account deletion requested');
                                                        // Call API here to delete account
                                                    }
                                                }}
                                                className="w-full text-left px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-3 font-medium mt-1"
                                            >
                                                <Shield size={18} className="text-rose-400" />
                                                Delete Account
                                            </button>
                                        </div>
                                        <div className="p-2 border-t border-slate-100">
                                            <button
                                                onClick={() => { setUserMenuOpen(false); logout(); }}
                                                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-indigo-600 rounded-xl transition-colors flex items-center gap-3 font-medium"
                                            >
                                                <LogOut size={18} className="text-slate-400" />
                                                Log Out
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-4 md:p-8 overflow-x-hidden overflow-y-auto bg-slate-50">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
