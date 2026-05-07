import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import {
    Clock, MoreVertical
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, Tooltip as RechartsTooltip,
    ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';

// --- Components ---

const WelcomeBanner = ({ student }) => (
    <div className="relative bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 overflow-hidden min-h-[280px]">
        <div className="relative z-10 max-w-lg">
            <h1 className="text-3xl font-bold text-slate-800 mb-2">
                Hello, {student?.firstName || 'Student'}!
            </h1>
            <p className="text-slate-500 mb-6 text-lg">
                You have <span className="font-bold text-indigo-600">3 new tasks</span>. It is a lot of work for today! So let's start!
            </p>
            <button className="text-indigo-600 font-medium underline underline-offset-4 hover:text-indigo-700">
                Review it
            </button>
        </div>

        {/* Decorative 3D Illustration */}
        <div className="absolute top-0 right-0 h-full w-1/2 md:w-1/3 flex items-center justify-center pointer-events-none">
            <img
                src="/student_3d.png"
                alt="Student 3D"
                className="object-contain h-[140%] w-auto transform translate-y-4 translate-x-4 drop-shadow-2xl"
            />
        </div>
    </div>
);

const SectionHeader = ({ title, action }) => (
    <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-slate-800">{title}</h2>
        {action}
    </div>
);

const PerformanceChart = ({ data }) => {
    const [animatedData, setAnimatedData] = useState([]);
    const [overallScore, setOverallScore] = useState(1.0);

    const defaultData = [
        { name: 'Algo', score: 85 },
        { name: 'Obj Prog', score: 64 },
        { name: 'DB', score: 84 },
        { name: 'Web', score: 45 },
        { name: 'Mobile', score: 43 },
        { name: 'ML', score: 74 },
    ];

    const actualData = Array.isArray(data) && data.length > 0
        ? data.map(r => ({ name: r.exam?.examName?.substring(0, 10) || 'Exam', score: Math.max(1, r.marksObtained || 1) }))
        : defaultData;

    const targetOverallScore = actualData.length > 0
        ? actualData.reduce((acc, curr) => acc + curr.score, 0) / actualData.length
        : 1.0;

    useEffect(() => {
        // Force initial state to 1% for animation
        const initialData = actualData.map(item => ({ ...item, score: 1 }));
        setAnimatedData(initialData);

        // Animate to actual real-time analytics values
        const timer = setTimeout(() => {
            setAnimatedData(actualData);
            setOverallScore(targetOverallScore);
        }, 100);

        return () => clearTimeout(timer);
    }, [data]);

    // Format the animated score during the transition
    const displayScore = overallScore.toFixed(1);

    return (
        <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 h-full flex flex-col">
            <SectionHeader
                title="Performance"
                action={
                    <button className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors">
                        Real-time Analytics
                    </button>
                }
            />

            <div className="mb-4">
                <div className="flex items-end gap-3">
                    <span className="text-4xl font-bold text-slate-800 transition-all duration-1000 ease-out">{displayScore}</span>
                    <span className="text-xs text-slate-500 font-medium mb-1 bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                        Overall Average
                    </span>
                </div>
            </div>

            <div className="flex-1 w-full min-h-[150px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={animatedData} barSize={12}>
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10, fill: '#94a3b8' }}
                            dy={10}
                        />
                        <RechartsTooltip
                            cursor={{ fill: 'transparent' }}
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        />
                        <Bar
                            dataKey="score"
                            radius={[10, 10, 10, 10]}
                            animationDuration={1500}
                        >
                            {animatedData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.score > 80 ? '#4f46e5' : '#818cf8'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

const AttendanceDoughnut = ({ label, percentage, color }) => {
    const data = [
        { name: 'Present', value: percentage },
        { name: 'Absent', value: 100 - percentage },
    ];

    return (
        <div className="flex flex-col items-center">
            <div className="relative h-20 w-20 md:h-24 md:w-24">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={30}
                            outerRadius={40}
                            startAngle={90}
                            endAngle={-270}
                            dataKey="value"
                            stroke="none"
                        >
                            <Cell fill={color} />
                            <Cell fill="#f1f5f9" />
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-lg font-bold text-slate-800">{percentage}%</span>
                </div>
            </div>
            <p className="text-center text-xs font-medium text-slate-600 mt-2 max-w-[80px] leading-tight">
                {label}
            </p>
        </div>
    );
};

const VisitStats = ({ data }) => {
    // Map backend class-wise attendance data to the charts.
    // Default defaults to 1% instead of 0 for aesthetic requirement.
    const defaultAttendances = [
        { label: 'Loading...', percentage: 1, color: "#4f46e5" }
    ];

    const safeData = Array.isArray(data) ? data : [];

    const chartData = safeData.length > 0 ? safeData.map(item => ({
        label: item.tuitionClass?.className || 'Undefined',
        percentage: Math.max(1, Math.round(item.attendanceRate) || 1), // Enforce 1% minimum
        color: item.attendanceRate > 80 ? '#4f46e5' : '#818cf8'
    })) : defaultAttendances;

    return (
        <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 h-full flex flex-col">
            <SectionHeader
                title="My visit"
                action={
                    <button className="text-slate-400 hover:text-slate-600 text-xs font-medium">
                        Real-time Stats
                    </button>
                }
            />
            <div className="flex-1 grid grid-cols-2 gap-4 place-items-center content-center overflow-y-auto">
                {chartData.map((d, index) => (
                    <AttendanceDoughnut key={index} label={d.label} percentage={d.percentage} color={d.color} />
                ))}
            </div>
        </div>
    );
};

const TeacherCard = ({ name, role, bg }) => (
    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
        <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full ${bg} flex items-center justify-center text-xl font-bold text-white shadow-sm flex-shrink-0`}>
                {name.charAt(0)}
            </div>
            <div>
                <h4 className="font-bold text-slate-800 text-sm">{name}</h4>
                <p className="text-xs text-slate-500">{role}</p>
            </div>
        </div>
        <div className="flex gap-2 text-slate-400">
            <button className="hover:text-indigo-600 transition-colors w-8 h-8 rounded-full bg-white flex items-center justify-center border border-slate-200">✉</button>
            <button className="hover:text-indigo-600 transition-colors w-8 h-8 rounded-full bg-white flex items-center justify-center border border-slate-200">📞</button>
        </div>
    </div>
);

const CalendarWidget = () => (
    <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-800">Calendar</h2>
            <button className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1 rounded-full transition-colors">
                Today v
            </button>
        </div>

        <p className="text-slate-400 text-xs mb-4">6 events today</p>

        <div className="space-y-4 relative">
            <div className="absolute left-[54px] top-4 bottom-4 w-px border-l-2 border-dashed border-slate-200" />

            <div className="flex items-start gap-4 relative z-10">
                <div className="w-10 text-xs font-medium text-slate-400 pt-1">10:00</div>
                <div className="flex-1 bg-indigo-600 rounded-2xl p-4 text-white shadow-lg shadow-indigo-200">
                    <h4 className="font-bold text-sm mb-1">Electronics lesson</h4>
                    <div className="flex items-center text-indigo-200 text-xs gap-2">
                        <Clock size={12} /> 9:45 - 10:30, 21 lesson
                    </div>
                </div>
            </div>

            <div className="flex items-start gap-4 relative z-10">
                <div className="w-10 text-xs font-medium text-slate-400 pt-1">11:00</div>
                <div className="flex-1 bg-slate-50 rounded-2xl p-4 border border-slate-100 hover:bg-white hover:shadow-md transition-all">
                    <h4 className="font-bold text-slate-700 text-sm mb-1">Mathematics</h4>
                    <div className="flex items-center text-slate-400 text-xs gap-2">
                        <Clock size={12} /> 11:00 - 11:45, 23 lesson
                    </div>
                </div>
            </div>

            <div className="flex items-start gap-4 relative z-10">
                <div className="w-10 text-xs font-medium text-slate-400 pt-1">12:00</div>
                <div className="flex-1 bg-slate-50 rounded-2xl p-4 border border-slate-100 hover:bg-white hover:shadow-md transition-all">
                    <h4 className="font-bold text-slate-700 text-sm mb-1">Robotics lesson</h4>
                    <div className="flex items-center text-slate-400 text-xs gap-2">
                        <Clock size={12} /> 12:00 - 12:45, 25 lesson
                    </div>
                </div>
            </div>
        </div>
    </div>
);

const UpcomingEvents = () => (
    <div className="space-y-4">
        <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800">Upcoming events</h3>
            <button className="text-xs text-indigo-600 font-medium hover:underline">See all</button>
        </div>

        <div className="bg-white rounded-[1.5rem] p-4 border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow cursor-pointer">
            <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center flex-shrink-0 text-white">
                <span className="text-xl">🚀</span>
            </div>
            <div className="flex-1">
                <h4 className="font-bold text-slate-800 text-sm leading-tight mb-1">Robot Fest 2024</h4>
                <p className="text-xs text-slate-400">14 Dec 2024, 12:00 pm</p>
            </div>
            <MoreVertical size={16} className="text-slate-400" />
        </div>

        <div className="bg-white rounded-[1.5rem] p-4 border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow cursor-pointer">
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0 text-indigo-600">
                <span className="text-xl">🎨</span>
            </div>
            <div className="flex-1">
                <h4 className="font-bold text-slate-800 text-sm leading-tight mb-1">Design Tools Webinar</h4>
                <p className="text-xs text-slate-400">21 Dec 2024, 11:00 pm</p>
            </div>
            <MoreVertical size={16} className="text-slate-400" />
        </div>
    </div>
);

// --- Main Page ---

const StudentDashboard = () => {
    const { user } = useAuth();
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user?.entityId) {
            const fetchData = async () => {
                try {
                    const params = await Promise.all([
                        api.get(`/students/dashboard/${user.entityId}`),
                        api.get(`/exams/performance/student/${user.entityId}`).catch(() => ({ data: [] })),
                        api.get(`/attendance/analytics/overview/${user.entityId}`).catch(() => ({ data: [] }))
                    ]);

                    const dashRes = params[0];
                    const perfRes = params[1];
                    const attRes = params[2];

                    setDashboard({
                        ...dashRes.data,
                        examResults: perfRes?.data || [],
                        attendanceOverview: attRes?.data || []
                    });
                } catch (error) {
                    console.error("Failed to load dashboard data", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchData();
        } else {
            const timer = setTimeout(() => setLoading(false), 500);
            return () => clearTimeout(timer);
        }
    }, [user]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-pulse flex flex-col items-center">
                    <div className="h-12 w-12 bg-indigo-200 rounded-full mb-4"></div>
                    <div className="h-4 w-32 bg-slate-200 rounded"></div>
                </div>
            </div>
        );
    }

    const { student, activeEnrollments, examResults, attendanceOverview } = dashboard || {};

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen bg-slate-50 font-sans pb-10"
        >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                {/* --- Left Column (Main) --- */}
                <div className="lg:col-span-8 space-y-8">

                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                    >
                        <WelcomeBanner student={student} />
                    </motion.div>

                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-8"
                    >
                        <div className="h-80 md:h-[22rem]">
                            <PerformanceChart data={examResults} />
                        </div>
                        <div className="h-80 md:h-[22rem]">
                            <VisitStats data={attendanceOverview} />
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100"
                    >
                        <SectionHeader
                            title="Linked Teachers"
                            action={<button className="text-indigo-600 text-xs font-medium hover:underline">See all</button>}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {Array.isArray(activeEnrollments) && activeEnrollments.length > 0 ? (
                                activeEnrollments.slice(0, 4).map((enrollment, idx) => (
                                    <TeacherCard
                                        key={idx}
                                        name={`${enrollment?.tuitionClass?.teacher?.firstName || 'Teacher'} ${enrollment?.tuitionClass?.teacher?.lastName || ''}`}
                                        role={enrollment?.tuitionClass?.className || 'Class'}
                                        bg={idx % 2 === 0 ? 'bg-indigo-500' : 'bg-rose-500'}
                                    />
                                ))
                            ) : (
                                <p className="text-slate-400 text-sm text-center col-span-2 py-4">No active enrollments found.</p>
                            )}
                        </div>
                    </motion.div>

                </div>

                {/* --- Right Column (Sidebar Widgets) --- */}
                <div className="lg:col-span-4 space-y-8">
                    <motion.div
                        initial={{ x: 20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        <CalendarWidget />
                    </motion.div>

                    <motion.div
                        initial={{ x: 20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.4 }}
                    >
                        <UpcomingEvents />
                    </motion.div>
                </div>

            </div>
        </motion.div>
    );
};

export default StudentDashboard;
