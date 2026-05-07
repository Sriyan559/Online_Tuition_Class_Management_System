import { useMemo, useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { MONTH_NAMES, WEEKDAY_LONG, formatEventLongDate, mergeTeacherTimelineWithSlots } from '../utils/classSchedule';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    Plus, Bell, ChevronLeft, ChevronRight,
    Video, Clock, MoreVertical, Calendar as CalendarIcon,
    Users, Star, MapPin
} from 'lucide-react';

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function startOfDay(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
}

function startOfWeekSunday(d) {
    const x = startOfDay(d);
    x.setDate(x.getDate() - x.getDay());
    return x;
}

function addDays(d, n) {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
}

function isSameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function formatScheduleHeader(d) {
    const day = d.getDate();
    const month = MONTH_NAMES[d.getMonth()];
    const year = d.getFullYear();
    return `${String(day).padStart(2, '0')} ${month}, ${year}`;
}

function formatUpcomingDay(d) {
    return `${WEEKDAY_LONG[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')} ${MONTH_NAMES[d.getMonth()].slice(0, 3)}`;
}

function formatNextScheduleLine(d, timeStart, timeEnd) {
    const dd = String(d.getDate()).padStart(2, '0');
    const mon = MONTH_NAMES[d.getMonth()].slice(0, 3);
    const y = d.getFullYear();
    return `${dd} ${mon} ${y} - ${timeStart} to ${timeEnd}`;
}

const TeacherDashboard = () => {
    const { user } = useAuth();
    const calendarToday = useMemo(() => startOfDay(new Date()), []);
    const [selectedScheduleDate, setSelectedScheduleDate] = useState(() => startOfDay(new Date()));
    const [scheduleView, setScheduleView] = useState('day');
    const [tuitionClasses, setTuitionClasses] = useState([]);
    const [timetableSlots, setTimetableSlots] = useState([]);
    const [visibleMonth, setVisibleMonth] = useState(() => new Date(calendarToday.getFullYear(), calendarToday.getMonth(), 1));

    useEffect(() => {
        api.get('/classes')
            .then((res) => setTuitionClasses(Array.isArray(res.data) ? res.data : []))
            .catch(() => setTuitionClasses([]));
    }, []);

    useEffect(() => {
        const tid = user?.entityId != null ? Number(user.entityId) : null;
        if (tid == null || Number.isNaN(tid)) {
            setTimetableSlots([]);
            return;
        }
        api.get(`/scheduling/slots/teacher/${tid}`)
            .then((res) => setTimetableSlots(Array.isArray(res.data) ? res.data : []))
            .catch(() => setTimetableSlots([]));
    }, [user?.entityId]);

    const weekDays = useMemo(() => {
        const start = startOfWeekSunday(selectedScheduleDate);
        return Array.from({ length: 7 }, (_, i) => {
            const d = addDays(start, i);
            return {
                date: d,
                day: d.getDate(),
                name: WEEKDAY_SHORT[d.getDay()],
                active: isSameDay(d, selectedScheduleDate),
            };
        });
    }, [selectedScheduleDate]);

    const miniCalendarCells = useMemo(() => {
        const y = visibleMonth.getFullYear();
        const m = visibleMonth.getMonth();
        const firstDow = new Date(y, m, 1).getDay();
        const daysInMonth = new Date(y, m + 1, 0).getDate();
        const cells = [];
        for (let i = 0; i < firstDow; i++) cells.push({ type: 'empty', key: `e-${i}` });
        for (let day = 1; day <= daysInMonth; day++) {
            const d = new Date(y, m, day);
            cells.push({
                type: 'day',
                key: `d-${day}`,
                day,
                fullDate: d,
                isToday: isSameDay(d, calendarToday),
                isSelected: isSameDay(d, selectedScheduleDate),
            });
        }
        return cells;
    }, [visibleMonth, calendarToday, selectedScheduleDate]);

    const teacherEntityId = user?.entityId != null ? Number(user.entityId) : null;

    const scheduleItems = useMemo(
        () =>
            mergeTeacherTimelineWithSlots({
                timetableSlots,
                tuitionClasses,
                todayDate: selectedScheduleDate,
                now: new Date(),
                teacherEntityId,
            }),
        [selectedScheduleDate, tuitionClasses, timetableSlots, teacherEntityId]
    );

    const weekAgenda = useMemo(() => {
        const start = startOfWeekSunday(selectedScheduleDate);
        return Array.from({ length: 7 }, (_, i) => {
            const d = addDays(start, i);
            return {
                date: d,
                label: formatEventLongDate(d),
                items: mergeTeacherTimelineWithSlots({
                    timetableSlots,
                    tuitionClasses,
                    todayDate: d,
                    now: new Date(),
                    teacherEntityId,
                }),
            };
        });
    }, [selectedScheduleDate, tuitionClasses, timetableSlots, teacherEntityId]);

    const upcomingSchedules = useMemo(() => [
        {
            id: 1,
            title: "Design Chitchat with students",
            time: "10:00 PM - 11:00 PM",
            day: formatUpcomingDay(addDays(calendarToday, 3)),
            desc: "A casual conversation about design",
            color: "bg-blue-500"
        },
        {
            id: 2,
            title: "Auto Layout in Figma",
            time: "10:00 PM - 11:00 PM",
            day: formatUpcomingDay(addDays(calendarToday, 4)),
            desc: "Clear demonstration of auto layout",
            color: "bg-blue-500"
        }
    ], [calendarToday]);

    const shiftVisibleMonth = (delta) => {
        setVisibleMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen bg-slate-50 font-sans p-6"
        >
            {/* Top Header Section (Custom for Teacher View) */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        Good Afternoon, {user?.username || 'Teacher'} <span className="text-2xl">😉</span>
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">Track, manage and see the latest updates here</p>
                </div>

                <div className="flex items-center gap-6">
                    <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold flex items-center gap-2 shadow-lg shadow-blue-200 transition-all">
                        New Course <Plus size={18} />
                    </button>

                    {/* Replicated Profile Section from Design */}
                    <div className="flex items-center gap-4 border-l border-slate-200 pl-6">
                        <button className="relative text-slate-500 hover:text-slate-700">
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 text-white text-[10px] flex items-center justify-center rounded-full border border-white">5</div>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                        </button>
                        <button className="relative text-slate-500 hover:text-slate-700">
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full border border-white">5</div>
                            <Bell size={20} />
                        </button>

                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm">
                                <img src="/teacher_avatar_3d.png" alt="Profile" className="w-full h-full object-cover" />
                            </div>
                            <div className="hidden md:block">
                                <h4 className="font-bold text-sm text-slate-800">{user?.username || ''}</h4>
                                <p className="text-xs text-slate-400">Teacher</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-col xl:flex-row gap-8 items-start">
                {/* --- Active Timetable Slots (primary) --- */}
                <section
                    className="w-full xl:flex-1 min-w-0 bg-white rounded-[2rem] p-6 md:p-8 shadow-sm border border-slate-100"
                    aria-labelledby="active-timetable-heading"
                >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                        <div>
                            <h2 id="active-timetable-heading" className="text-xl font-bold text-slate-800">
                                Active Timetable Slots
                            </h2>
                            <p className="text-sm text-slate-500 mt-0.5">
                                {formatScheduleHeader(selectedScheduleDate)}
                                {isSameDay(selectedScheduleDate, calendarToday) ? " · Today's sessions" : ' · Selected day'}
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <Link
                                to="/scheduling"
                                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-full"
                            >
                                Manage scheduling
                            </Link>
                            <div className="bg-slate-100 p-1 rounded-full flex gap-1" role="group" aria-label="Schedule view">
                                <button
                                    type="button"
                                    onClick={() => setScheduleView('day')}
                                    className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                                        scheduleView === 'day' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:bg-white/50'
                                    }`}
                                >
                                    Day
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setScheduleView('week')}
                                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                                        scheduleView === 'week' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:bg-white/50'
                                    }`}
                                >
                                    Week
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-between items-center mb-8 border-b border-slate-50 pb-4 overflow-x-auto gap-2">
                        {weekDays.map((d) => (
                            <button
                                key={`${d.date.getFullYear()}-${d.date.getMonth()}-${d.date.getDate()}`}
                                type="button"
                                onClick={() => setSelectedScheduleDate(startOfDay(d.date))}
                                className={`flex flex-col items-center gap-2 min-w-[3rem] shrink-0 group ${d.active ? 'text-slate-900' : 'text-slate-400'}`}
                            >
                                <span className="text-xs font-medium group-hover:text-indigo-600 transition-colors">{d.name}</span>
                                <span
                                    className={`w-10 h-10 flex items-center justify-center rounded-full text-sm font-bold transition-all ${
                                        d.active ? 'bg-black text-white shadow-lg' : 'bg-transparent group-hover:bg-slate-100'
                                    }`}
                                >
                                    {d.day}
                                </span>
                            </button>
                        ))}
                    </div>

                    {scheduleView === 'day' && (
                        <div className="space-y-8 relative">
                            {[8, 9, 10, 11, 12, 13, 14, 15].map((hour) => {
                                const timeString = `${hour < 10 ? '0' + hour : hour}.00`;
                                const hourEvents = scheduleItems.filter(
                                    (item) => parseInt(item.timeStart.split(':')[0], 10) === hour
                                );

                                return (
                                    <div key={hour} className="relative min-h-[56px]">
                                        <div className="absolute left-0 top-0 w-14 text-xs font-medium text-slate-400">{timeString}</div>
                                        <div className="ml-16 border-t border-dashed border-slate-200 w-full absolute top-2.5" />

                                        {hourEvents.map((event) => (
                                            <div key={event.id} className="ml-16 mt-2 relative z-10">
                                                <div
                                                    className={`rounded-2xl p-4 border-l-4 ${event.borderColor} bg-slate-50/80 shadow-sm border border-slate-100/80 hover:shadow-md transition-shadow ${
                                                        event.isCurrent ? 'ring-2 ring-emerald-400/80 ring-offset-2' : ''
                                                    }`}
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="min-w-0 flex-1">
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
                                                            <h3 className="font-bold text-slate-800 text-sm">{event.title}</h3>
                                                            {event.subtitle && (
                                                                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1 flex-wrap">
                                                                    {event.source === 'timetable' && (
                                                                        <MapPin size={12} className="text-violet-500 shrink-0" />
                                                                    )}
                                                                    {event.subtitle}
                                                                </p>
                                                            )}
                                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-xs text-slate-500">
                                                                <div className="flex items-center gap-1">
                                                                    <CalendarIcon size={14} className="text-blue-500 shrink-0" /> {event.date}
                                                                </div>
                                                                <div className="flex items-center gap-1">
                                                                    <Clock size={14} className="text-blue-500 shrink-0" /> Time: {event.timeStart} to{' '}
                                                                    {event.timeEnd}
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
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })}

                            {scheduleItems.length === 0 && (
                                <div className="ml-16 rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 px-6 py-10 text-center">
                                    <p className="text-sm font-medium text-slate-600">No sessions on this day</p>
                                    <p className="text-xs text-slate-500 mt-2">
                                        Add slots in Scheduling or set class times under Classes.
                                    </p>
                                    <Link
                                        to="/scheduling"
                                        className="inline-block mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                                    >
                                        Open Scheduling →
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}

                    {scheduleView === 'week' && (
                        <div className="space-y-8">
                            {weekAgenda.map((block) => (
                                <div key={block.label} className="border-b border-slate-100 last:border-0 pb-6 last:pb-0">
                                    <h3 className="text-sm font-bold text-slate-800 mb-3">{block.label}</h3>
                                    {block.items.length === 0 ? (
                                        <p className="text-xs text-slate-400">No sessions</p>
                                    ) : (
                                        <ul className="space-y-3">
                                            {block.items.map((event) => (
                                                <li
                                                    key={`${block.label}-${event.id}`}
                                                    className={`rounded-xl p-3 border-l-4 ${event.borderColor} bg-slate-50/80 border border-slate-100`}
                                                >
                                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${event.color}`}>
                                                            {event.type}
                                                        </span>
                                                        {event.isCurrent && isSameDay(block.date, calendarToday) && (
                                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-600 text-white">
                                                                Live now
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="font-bold text-slate-800 text-sm">{event.title}</p>
                                                    <p className="text-xs text-slate-500 mt-1">
                                                        {event.timeStart} – {event.timeEnd}
                                                        {event.subtitle ? ` · ${event.subtitle}` : ''}
                                                    </p>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* --- Sidebar --- */}
                <aside className="w-full xl:w-[22rem] shrink-0 space-y-8">

                    {/* Mini Calendar Widget */}
                    <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="font-bold text-slate-800">{MONTH_NAMES[visibleMonth.getMonth()]} {visibleMonth.getFullYear()}</h3>
                            <div className="flex gap-2">
                                <button type="button" onClick={() => shiftVisibleMonth(-1)} className="p-1 hover:bg-slate-100 rounded-full text-slate-400" aria-label="Previous month"><ChevronLeft size={16} /></button>
                                <button type="button" onClick={() => shiftVisibleMonth(1)} className="p-1 hover:bg-slate-100 rounded-full text-slate-400" aria-label="Next month"><ChevronRight size={16} /></button>
                            </div>
                        </div>

                        <Link
                            to="/scheduling"
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-3 rounded-xl mb-6 shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
                        >
                            Create New Schedule <Plus size={16} />
                        </Link>

                        {/* Simplified Calendar Grid */}
                        <div className="grid grid-cols-7 gap-y-4 text-center text-xs font-medium text-slate-600">
                            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={`h-${i}`} className="text-slate-400">{d}</span>)}
                            {miniCalendarCells.map((cell) =>
                                cell.type === 'empty' ? (
                                    <div key={cell.key} className="w-8 h-8" aria-hidden />
                                ) : (
                                    <button
                                        key={cell.key}
                                        type="button"
                                        onClick={() => setSelectedScheduleDate(startOfDay(cell.fullDate))}
                                        className={`w-8 h-8 flex items-center justify-center rounded-full mx-auto text-xs transition-colors ${
                                            cell.isSelected
                                                ? 'bg-indigo-600 text-white shadow-md'
                                                : cell.isToday
                                                  ? 'ring-2 ring-slate-900 ring-offset-1 text-slate-900 font-semibold'
                                                  : 'hover:bg-slate-100 text-slate-600'
                                        }`}
                                    >
                                        {cell.day}
                                    </button>
                                )
                            )}
                        </div>
                    </div>

                    {/* Next Schedule Card */}
                    <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
                        <h3 className="font-bold text-slate-800 mb-4">Next Schedule</h3>

                        <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-100">
                            <h4 className="font-bold text-slate-800 text-sm mb-3">
                                {scheduleItems[0]?.title || 'No upcoming item'}
                            </h4>

                            <div className="space-y-2 text-xs text-slate-500 mb-4">
                                <div className="flex items-center gap-2">
                                    <Clock size={14} />
                                    {scheduleItems[0]
                                        ? formatNextScheduleLine(selectedScheduleDate, scheduleItems[0].timeStart, scheduleItems[0].timeEnd)
                                        : 'Select a date with scheduled classes'}
                                </div>
                                <div className="flex items-center gap-2"><Video size={14} /> meet.google.com/dkje-fdf-yhf</div>
                                <div className="flex items-center gap-2">
                                    <Users size={14} />
                                    {scheduleItems[0] && typeof scheduleItems[0].attendees === 'number'
                                        ? `${scheduleItems[0].attendees} Participants`
                                        : 'Participants TBA'}
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button className="flex-1 bg-black text-white text-xs font-bold py-2.5 rounded-lg hover:bg-gray-800 transition-colors">
                                    Join Meeting
                                </button>
                                <button className="flex-1 bg-slate-100 text-slate-600 text-xs font-bold py-2.5 rounded-lg hover:bg-slate-200 transition-colors">
                                    Invite
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Upcoming Schedules List */}
                    <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
                        <h3 className="font-bold text-slate-800">Upcoming Schedules</h3>
                        <p className="text-xs text-slate-400 mb-4">Don't miss scheduled events</p>

                        <div className="space-y-4">
                            {upcomingSchedules.map(item => (
                                <div key={item.id} className="flex gap-3 relative pb-4 last:pb-0">
                                    {/* Simple Timeline Dot */}
                                    <div className="flex flex-col items-center">
                                        <div className={`w-3 h-3 rounded-full ${item.color} ring-4 ring-blue-50`}></div>
                                        <div className="w-px h-full bg-slate-100 mt-1"></div>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-800">{item.title}</h4>
                                        <p className="text-[10px] text-slate-500 mb-1">{item.time}, {item.day}</p>
                                        <p className="text-xs text-slate-400">{item.desc}</p>
                                    </div>
                                    <button className="absolute right-0 top-0 text-slate-300 hover:text-slate-500">
                                        <MoreVertical size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Pro Plan Upsell */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-[2rem] p-6 text-center border border-blue-100">
                        <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl mx-auto mb-3 shadow-lg shadow-blue-200">
                            <Star fill="currentColor" size={20} />
                        </div>
                        <h3 className="font-bold text-slate-800 mb-1">Upgrade your Plan</h3>
                        <p className="text-xs text-slate-500 mb-4 px-4">Get Access to all the features</p>
                        <button className="bg-slate-900 text-white text-xs font-bold py-2 px-6 rounded-lg hover:bg-black transition-colors">
                            Go PRO
                        </button>
                    </div>

                </aside>
            </div>
        </motion.div>
    );
};

export default TeacherDashboard;
