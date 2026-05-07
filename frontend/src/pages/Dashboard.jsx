import { useMemo, useState, useEffect } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import {
    Phone, ChevronRight,
    Code, Smartphone, Terminal, Box, Search,
    Filter, LayoutGrid, List, CheckCircle2,
    Calendar as CalendarIcon, Clock, CalendarDays,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { buildTimelineScheduleItems, formatScheduleHeaderFromDate } from '../utils/classSchedule';

// --- Sub-Components ---

const TopBanner = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2 bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 relative overflow-hidden flex items-center"
        >
            <div className="relative z-10 max-w-lg">
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Take Advance Courses to Achieve Your Goal !</h2>
                <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                    It is a long established fact that a reader will be distracted of a page when looking at its layout.
                </p>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-semibold shadow-lg shadow-blue-200 transition-all">
                    Start Now!
                </button>
            </div>
            {/* Decorative circles */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full translate-x-1/3 -translate-y-1/3 z-0" />
            <div className="absolute bottom-0 right-20 w-32 h-32 bg-blue-50 rounded-full z-0" />
        </motion.div>

        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-orange-500 rounded-2xl p-8 flex items-center justify-center relative overflow-hidden shadow-lg shadow-orange-200"
        >
            <div className="text-center text-white relative z-10">
                <div className="w-12 h-12 border-2 border-white/30 rounded-full flex items-center justify-center mx-auto mb-4 bg-white/10 backdrop-blur-sm">
                    <Phone size={24} />
                </div>
                <h3 className="text-2xl font-bold mb-1">+1 1234 456 789</h3>
                <p className="text-orange-100 text-sm opacity-90">Toll Free</p>
            </div>
            {/* Decor */}
            <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full" />
            <div className="absolute top-10 right-10 w-10 h-10 bg-white/20 rounded-full" />
        </motion.div>
    </div>
);

// eslint-disable-next-line no-unused-vars
const CourseClassCard = ({ title, icon: Icon, color, bg }) => (
    <motion.div
        whileHover={{ y: -5 }}
        className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 cursor-pointer"
    >
        <div className={`w-14 h-14 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>
            <Icon size={28} className={color} />
        </div>
        <div>
            <h4 className="font-bold text-slate-800 text-lg">{title}</h4>
            <div className="flex items-center gap-1 text-xs text-slate-400 font-medium mt-1">
                <span>Learn more</span> <ChevronRight size={14} />
            </div>
        </div>
    </motion.div>
);

const MyCourseCard = ({ title, image }) => (
    <motion.div
        whileHover={{ scale: 1.02 }}
        className="group relative h-48 rounded-2xl overflow-hidden cursor-pointer shadow-sm"
    >
        <div className="absolute inset-0 bg-slate-900/40 group-hover:bg-slate-900/30 transition-colors z-10" />
        <img src={image} alt={title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />

        <div className="absolute bottom-0 left-0 w-full p-4 z-20">
            <div className="bg-white/90 backdrop-blur-md px-4 py-3 rounded-xl">
                <h4 className="font-bold text-slate-800">{title}</h4>
            </div>
        </div>
    </motion.div>
);

const ProgressBar = ({ label, value, color }) => (
    <div className="mb-6 last:mb-0">
        <div className="flex justify-between items-center mb-2">
            <span className={`text-sm font-semibold ${color === 'bg-blue-600' ? 'text-blue-600' : color === 'bg-green-500' ? 'text-green-600' : color === 'bg-orange-400' ? 'text-orange-400' : 'text-red-500'}`}>
                {label}
            </span>
            <span className="text-xs text-slate-400 font-medium">{value}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2">
            <div className={`h-2 rounded-full ${color}`} style={{ width: `${value}%` }} />
        </div>
        <p className="text-right text-[10px] text-slate-400 mt-1">117 User</p>
    </div>
);

// eslint-disable-next-line no-unused-vars
const LessonItem = ({ title, author, date, icon: Icon, color }) => (
    <div className="flex items-center justify-between p-4 bg-white border border-slate-50 rounded-xl hover:shadow-sm transition-shadow group">
        <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-lg ${color} flex items-center justify-center text-white shadow-sm`}>
                <Icon size={20} />
            </div>
            <div>
                <h4 className="font-bold text-slate-800 text-sm">{title}</h4>
                <p className="text-xs text-slate-400">{author}, {date}</p>
            </div>
        </div>
        <ChevronRight size={18} className="text-slate-300 transform group-hover:translate-x-1 transition-transform" />
    </div>
);

function WeeklyScheduleTimeline({ scheduleItems, headerDate, loading }) {
    return (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 md:p-8 mb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <CalendarDays className="text-indigo-500 shrink-0" size={22} /> Weekly Schedule Overview
                </h3>
                <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm font-semibold text-slate-600">{headerDate}</span>
                    <Link
                        to="/classes"
                        className="text-sm font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-lg"
                    >
                        Manage classes
                    </Link>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-16">
                    <div className="animate-spin rounded-full h-9 w-9 border-2 border-indigo-600 border-t-transparent" />
                </div>
            ) : (
                <div className="space-y-8 relative">
                    {[8, 9, 10, 11, 12, 13, 14, 15].map((hour) => {
                        const timeString = `${hour < 10 ? `0${hour}` : hour}.00`;
                        const hourEvents = scheduleItems.filter(
                            (item) => parseInt(item.timeStart.split(':')[0], 10) === hour
                        );

                        return (
                            <div key={hour} className="relative min-h-[56px]">
                                <div className="absolute left-0 top-0 w-14 text-xs font-medium text-slate-400">
                                    {timeString}
                                </div>
                                <div className="ml-16 border-t border-dashed border-slate-200 w-full absolute top-2.5" />

                                {hourEvents.map((event) => (
                                    <div key={event.id} className="ml-16 mt-2 relative z-10">
                                        <div
                                            className={`rounded-2xl p-4 border-l-4 ${event.borderColor} bg-slate-50/80 shadow-sm border border-slate-100/80 hover:shadow-md transition-shadow ${
                                                event.isCurrent ? 'ring-2 ring-emerald-400/70 ring-offset-2' : ''
                                            }`}
                                        >
                                            <div className="flex flex-wrap items-center gap-2 mb-1">
                                                <span className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${event.color}`}>
                                                    {event.type}
                                                </span>
                                                {event.isCurrent && (
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-600 text-white">
                                                        Live now
                                                    </span>
                                                )}
                                            </div>
                                            <h4 className="font-bold text-slate-800 text-sm">{event.title}</h4>
                                            {event.subtitle && (
                                                <p className="text-xs text-slate-500 mt-0.5">{event.subtitle}</p>
                                            )}
                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-xs text-slate-500">
                                                <div className="flex items-center gap-1">
                                                    <CalendarIcon size={14} className="text-blue-500 shrink-0" />
                                                    {event.date}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Clock size={14} className="text-blue-500 shrink-0" />
                                                    Time: {event.timeStart} to {event.timeEnd}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 mt-3">
                                                <div className="flex -space-x-2">
                                                    {[1, 2, 3].map((i) => (
                                                        <div key={i} className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white" />
                                                    ))}
                                                </div>
                                                <span className="text-xs text-slate-400">
                                                    {typeof event.attendees === 'number'
                                                        ? `and ${event.attendees} others registered`
                                                        : 'Class roster'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

const CustomCalendar = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    // Mocking Feb 2026 as per image
    const dates = Array.from({ length: 35 }, (_, i) => {
        const d = i - 2; // Offset to start properly
        return d > 0 && d <= 28 ? d : '';
    });

    return (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 h-full">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-800">February 2026</h3>
                <div className="flex gap-1">
                    <button className="p-1 hover:bg-slate-100 rounded text-slate-400"><ChevronRight className="rotate-180" size={16} /></button>
                    <button className="p-1 bg-blue-600 text-white rounded shadow-md shadow-blue-200"><ChevronRight size={16} /></button>
                </div>
            </div>

            <div className="grid grid-cols-7 text-center mb-2">
                {days.map(d => <span key={d} className="text-xs font-semibold text-slate-400 py-2">{d}</span>)}
            </div>
            <div className="grid grid-cols-7 text-center gap-y-2">
                {dates.map((d, i) => (
                    <div key={i} className="relative h-10 flex items-center justify-center">
                        <span className={`text-sm font-medium w-8 h-8 flex items-center justify-center rounded-full cursor-pointer 
                            ${d === 3 ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' :
                                d === 12 ? 'bg-green-500 text-white shadow-lg shadow-green-200' : 'text-slate-600 hover:bg-slate-50'}`}>
                            {d || ''}
                        </span>
                        {/* Event Tooltips style (mocked) */}
                        {d === 3 && (
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-[10px] px-2 py-1 rounded shadow-sm whitespace-nowrap z-10 hidden group-hover:block">
                                10:20a Meeting
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- Main Page ---

const Dashboard = () => {
    // eslint-disable-next-line no-unused-vars
    const { user } = useAuth();

    const today = useMemo(() => {
        const x = new Date();
        x.setHours(0, 0, 0, 0);
        return x;
    }, []);

    const [tuitionClasses, setTuitionClasses] = useState([]);
    const [scheduleLoading, setScheduleLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        setScheduleLoading(true);
        api.get('/classes')
            .then((res) => {
                if (!cancelled) setTuitionClasses(Array.isArray(res.data) ? res.data : []);
            })
            .catch(() => {
                if (!cancelled) setTuitionClasses([]);
            })
            .finally(() => {
                if (!cancelled) setScheduleLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    const scheduleItems = useMemo(
        () =>
            buildTimelineScheduleItems({
                classes: tuitionClasses,
                todayDate: today,
                now: new Date(),
                filterTeacherId: null,
                includeDemoFallback: true,
            }),
        [today, tuitionClasses]
    );

    // Fallback for non-admin to safeguard
    // if (user?.role !== 'ADMIN') return null;

    return (
        <div className="min-h-screen bg-slate-50/50 p-2 md:p-6 font-sans">

            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                <TopBanner />
            </motion.div>

            <WeeklyScheduleTimeline
                scheduleItems={scheduleItems}
                headerDate={formatScheduleHeaderFromDate(today)}
                loading={scheduleLoading}
            />

            {/* Course Classes */}
            <div className="mb-10">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-slate-800 text-lg">Course Classes</h3>
                    <button className="text-blue-600 text-xs font-semibold bg-blue-50 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors">
                        View All
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <CourseClassCard title="Angular Class" icon={Code} color="text-red-500" bg="bg-red-50" />
                    <CourseClassCard title="Android Class" icon={Smartphone} color="text-green-600" bg="bg-green-50" />
                    <CourseClassCard title="Python Class" icon={Terminal} color="text-yellow-600" bg="bg-yellow-50" />
                    <CourseClassCard title="Laravel" icon={Box} color="text-orange-600" bg="bg-orange-50" />
                </div>
            </div>

            {/* My Courses */}
            <div className="mb-10">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-slate-800 text-lg">My Courses</h3>
                    <div className="flex gap-2">
                        <button className="text-slate-500 text-xs font-semibold bg-white border border-slate-200 px-3 py-1.5 rounded-full hover:bg-slate-50">Most Popular v</button>
                        <button className="text-blue-600 text-xs font-semibold bg-blue-50 px-3 py-1.5 rounded-full hover:bg-blue-100">View All</button>
                    </div>
                </div>

                {/* Search Bar for this section */}
                <div className="bg-white p-2 rounded-xl border border-slate-100 shadow-sm mb-6 flex items-center gap-2">
                    <div className="flex items-center gap-4 px-4 border-r border-slate-100">
                        <button className="p-1 hover:bg-slate-100 rounded"><LayoutGrid size={18} className="text-slate-500" /></button>
                        <button className="p-1 hover:bg-slate-100 rounded"><List size={18} className="text-slate-400" /></button>
                        <button className="p-1 hover:bg-slate-100 rounded"><CheckCircle2 size={18} className="text-slate-400" /></button>
                    </div>
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input type="text" placeholder="Search" className="w-full pl-10 pr-4 py-2 text-sm focus:outline-none text-slate-600" />
                    </div>
                    <div className="px-2">
                        <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400"><Filter size={18} /></button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <MyCourseCard title="Management" image="/admin_img_management.png" />
                    <MyCourseCard title="Networking" image="/admin_img_networking.png" />
                    <MyCourseCard title="Security" image="/admin_img_networking.png" />
                    <MyCourseCard title="Language" image="/admin_img_management.png" />
                </div>
            </div>

            {/* Performance & Statistics */}
            <div className="mb-10">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-slate-800 text-lg">Performance & Statistics</h3>
                    <div className="flex gap-2">
                        <button className="text-slate-500 text-xs font-semibold bg-white border border-slate-200 px-3 py-1.5 rounded-full">All Type v</button>
                        <button className="text-blue-600 text-xs font-semibold bg-blue-50 px-3 py-1.5 rounded-full">View All</button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Course Completion */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                        <div className="flex justify-between items-center mb-6">
                            <h4 className="font-bold text-slate-700">Course completion</h4>
                            <span className="text-xs bg-slate-50 text-slate-500 px-2 py-1 rounded">View All</span>
                        </div>
                        <div className="space-y-6">
                            <ProgressBar label="In Progress" value={40} color="bg-blue-600" />
                            <ProgressBar label="Completed" value={20} color="bg-green-500" />
                            <ProgressBar label="Inactive" value={18} color="bg-orange-400" />
                            <ProgressBar label="Expired" value={7} color="bg-red-500" />
                            <ProgressBar label="In Progress" value={40} color="bg-blue-600" />
                        </div>
                    </div>

                    {/* Lessons */}
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                        <div className="flex justify-between items-center mb-6">
                            <h4 className="font-bold text-slate-700">Lessons</h4>
                            <span className="text-xs bg-slate-50 text-slate-500 px-2 py-1 rounded">View All</span>
                        </div>
                        <div className="space-y-4">
                            <LessonItem title="Informatic Course" author="Johen Doe" date="19 April" icon={CheckCircle2} color="bg-orange-400" />
                            <LessonItem title="Live Drawing" author="Micak Doe" date="12 June" icon={Code} color="bg-blue-600" />
                            <LessonItem title="Contemporary Art" author="Potar doe" date="27 July" icon={CheckCircle2} color="bg-red-500" />
                            <LessonItem title="Live Drawing" author="Micak Doe" date="12 June" icon={Code} color="bg-blue-400" />
                        </div>
                    </div>

                    {/* Calendar */}
                    <div className="h-full">
                        <CustomCalendar />
                    </div>

                </div>
            </div>

        </div>
    );
};

export default Dashboard;
