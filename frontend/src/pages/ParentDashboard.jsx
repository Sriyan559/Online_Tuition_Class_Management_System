import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { motion } from 'framer-motion';
import {
    Bell, Calendar as CalendarIcon, Clock, BookOpen, User,
    FileText, CheckCircle, AlertCircle, TrendingUp
} from 'lucide-react';

const ParentDashboard = () => {
    const { user } = useAuth();

    const [loading, setLoading] = useState(true);
    const [parentDashboard, setParentDashboard] = useState(null);
    const [notices, setNotices] = useState([]);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const dashRes = await api.get('/students/parent-dashboard');
                setParentDashboard(dashRes.data || null);

                const annRes = await api.get('/announcements?role=PARENT');
                const list = Array.isArray(annRes.data) ? annRes.data : [];
                setNotices(list);
            } catch (e) {
                console.error('Failed to load parent dashboard', e);
                setParentDashboard(null);
                setNotices([]);
                setErrorMessage(e?.response?.data?.error || e?.response?.data?.message || e?.message || 'Failed to load parent dashboard.');
            } finally {
                setLoading(false);
            }
        };

        load();
    }, []);

    const studentInfo = {
        name: parentDashboard?.student?.firstName && parentDashboard?.student?.lastName
            ? `${parentDashboard.student.firstName} ${parentDashboard.student.lastName}`
            : (parentDashboard?.student?.firstName || 'Student'),
        attendance: null,
        session: parentDashboard?.student?.enrollmentDate
            ? (() => {
                const d = new Date(parentDashboard.student.enrollmentDate);
                const y = d.getFullYear();
                return `${y}-${y + 1}`;
            })()
            : null
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen bg-slate-50 p-6 space-y-6"
        >
            {loading && (
                <div className="p-8 text-center text-slate-500">Loading parent dashboard...</div>
            )}
            {!loading && !parentDashboard && (
                <div className="p-8 text-center text-slate-500">
                    {errorMessage || 'No student linked to this parent account yet.'}
                </div>
            )}
            {!loading && parentDashboard && (
            <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Welcome Card */}
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 flex items-center gap-6">
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-lg overflow-hidden border-4 border-slate-50 shadow-md flex-shrink-0">
                        <img src="/student_avatar.png" alt="Student" className="w-full h-full object-cover" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 mb-2">Welcome, {studentInfo.name}! Keep Going.</h2>
                        <p className="text-slate-400 text-sm">
                            Current Session: {studentInfo.session || '—'}
                        </p>
                    </div>
                </div>

                {/* Notice Board */}
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 flex flex-col">
                    <div className="p-4 border-b border-slate-100">
                        <h3 className="font-bold text-slate-700">Notice Board</h3>
                    </div>
                    <div className="p-4 space-y-3 overflow-y-auto max-h-48">
                        {notices.length === 0 ? (
                            <div className="text-sm text-slate-500">No notices yet.</div>
                        ) : (
                            notices.map((notice) => (
                                <div key={notice.id} className="flex items-start gap-3 text-sm">
                                    <Bell size={16} className="mt-0.5 text-rose-500" />
                                    <span className="text-slate-600">
                                        <span className="font-semibold">{notice.title}</span>
                                        {notice.body ? ` - ${notice.body}` : ''}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Middle Section: Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                {/* Subject Progress */}
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 flex flex-col">
                    <div className="p-4 border-b border-slate-100">
                        <h3 className="font-bold text-slate-700">Subject Progress</h3>
                    </div>
                    <div className="p-4 space-y-4">
                        <div className="text-sm text-slate-500">
                            Subject progress will appear here once attendance/assessment analytics are enabled.
                        </div>
                    </div>
                </div>

                {/* Upcoming Class */}
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 flex flex-col">
                    <div className="p-4 border-b border-slate-100">
                        <h3 className="font-bold text-slate-700">Upcoming Class</h3>
                    </div>
                    <div className="p-4 space-y-4">
                        <div className="text-sm text-slate-500">Upcoming classes will appear here.</div>
                    </div>
                </div>

                {/* Homework */}
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 flex flex-col">
                    <div className="p-4 border-b border-slate-100">
                        <h3 className="font-bold text-slate-700">Homework</h3>
                    </div>
                    <div className="p-4 space-y-4">
                        <div className="text-sm text-slate-500">Homework list will appear here.</div>
                    </div>
                </div>
            </div>

            {/* Bottom Section: Teachers & Library */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Teacher List (Simplified) */}
                <div className="bg-white rounded-lg shadow-sm border border-slate-200">
                    <div className="p-4 border-b border-slate-100">
                        <h3 className="font-bold text-slate-700">Teacher List</h3>
                    </div>
                    <div className="p-4 space-y-3">
                        <div className="text-sm text-slate-500">Teachers will appear here.</div>
                    </div>
                </div>

                {/* Library Book Issue List */}
                <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-slate-200">
                    <div className="p-4 border-b border-slate-100">
                        <h3 className="font-bold text-slate-700">Library Book Issue List</h3>
                    </div>
                    <div className="p-4 overflow-x-auto">
                        <div className="text-sm text-slate-500">Library issues will appear here.</div>
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 text-slate-500 font-medium">
                                <tr>
                                    <th className="p-2 rounded-l-md">Book No.</th>
                                    <th className="p-2">Book Title</th>
                                    <th className="p-2">Issue Date</th>
                                    <th className="p-2 rounded-r-md">Due Return</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50"></tbody>
                        </table>
                    </div>
                </div>

                </div>
            </>
            )}
        </motion.div>
    );
};

export default ParentDashboard;
