import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Calendar, LayoutList, Clock, MapPin, AlertCircle, BookOpen, ChevronRight, FileText, X, Trash2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const Scheduling = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [branches, setBranches] = useState([]);
    const [classes, setClasses] = useState([]);
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [enrollingSlotId, setEnrollingSlotId] = useState(null);
    const [enrolledClassIds, setEnrolledClassIds] = useState([]);
    const [loadingEnrollments, setLoadingEnrollments] = useState(false);

    const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
    
    // Modal states
    const [showBranchModal, setShowBranchModal] = useState(false);
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [branchForm, setBranchForm] = useState({ name: '', address: '' });
    const [scheduleForm, setScheduleForm] = useState({ classId: '', branchId: '', dayOfWeek: '1', startTime: '', endTime: '', room: '' });

    const roleUpper = String(user?.role || '').toUpperCase();
    const isStudent = roleUpper === 'STUDENT';
    const examsPath = isStudent ? '/student-exams' : '/exams';

    const fetchBranches = async () => {
        try {
            const res = await api.get('/scheduling/branches');
            setBranches(res.data || []);
        } catch (e) { console.error(e); }
    };

    const fetchClasses = async () => {
        try {
            const res = await api.get('/classes');
            setClasses(res.data || []);
        } catch (e) { console.error(e); }
    };

    const fetchSlots = async () => {
        try {
            const res = await api.get('/scheduling/slots');
            setSlots(res.data || []);
        } catch (e) { console.error(e); }
    };

    const fetchEnrollments = useCallback(async () => {
        if (!user?.entityId) {
            setEnrolledClassIds([]);
            return;
        }

        setLoadingEnrollments(true);
        try {
            const res = await api.get(`/enrollments/student/${user.entityId}`);
            const list = Array.isArray(res.data) ? res.data : [];
            const ids = list
                .map((e) => e?.tuitionClass?.id ?? e?.classId ?? e?.class?.id)
                .filter(Boolean);
            setEnrolledClassIds(ids);
        } catch (e) {
            console.error(e);
            setEnrolledClassIds([]);
        } finally {
            setLoadingEnrollments(false);
        }
    }, [user?.entityId]);

    useEffect(() => {
        const loadAllData = async () => {
            setLoading(true);
            await Promise.all([
                fetchBranches(),
                fetchClasses(),
                fetchSlots()
            ]);
            setLoading(false);
        };
        loadAllData();
    }, []);

    useEffect(() => {
        if (!isStudent) {
            setEnrolledClassIds([]);
            return;
        }
        fetchEnrollments();
    }, [isStudent, fetchEnrollments]);

    const getClassById = (id) => classes.find(c => c.id === id)?.className || classes.find(c => c.id === id)?.name || `#${id}`;
    const getBranchById = (id) => branches.find(b => b.id === id)?.name || `#${id}`;

    const handleEnroll = async (slot) => {
        const classId = slot.tuitionClass?.id;
        if (!classId || !user?.entityId) {
            alert('Unable to enroll: missing class or student profile.');
            return;
        }
        setEnrollingSlotId(slot.id);
        try {
            await api.post('/enrollments', { studentId: user.entityId, classId });
            await fetchEnrollments();
            navigate('/student-exams');
        } catch (err) {
            console.error(err);
            const msg = err.response?.data?.message || err.message || 'Enrollment failed.';
            alert(typeof msg === 'string' ? msg : 'Enrollment failed. You may already be enrolled.');
        } finally {
            setEnrollingSlotId(null);
        }
    };

    const handleAddBranch = async (e) => {
        e.preventDefault();
        try {
            await api.post('/scheduling/branches', branchForm);
            fetchBranches();
            setShowBranchModal(false);
            setBranchForm({ name: '', address: '' });
        } catch (err) { alert('Failed to add branch.'); }
    };

    const handleCreateSchedule = async (e) => {
        e.preventDefault();
        try {
            await api.post('/scheduling/slots', {
                dayOfWeek: parseInt(scheduleForm.dayOfWeek),
                startTime: scheduleForm.startTime,
                endTime: scheduleForm.endTime,
                room: scheduleForm.room,
                tuitionClass: { id: parseInt(scheduleForm.classId) },
                branch: { id: parseInt(scheduleForm.branchId) }
            });
            fetchSlots();
            setShowScheduleModal(false);
            setScheduleForm({ classId: '', branchId: '', dayOfWeek: '1', startTime: '', endTime: '', room: '' });
        } catch (err) { alert('Failed to create schedule.'); }
    };

    const handleDeleteSlot = async (id) => {
        if (!window.confirm('Are you sure you want to delete this schedule slot?')) return;
        try {
            await api.delete(`/scheduling/slots/${id}`);
            fetchSlots();
        } catch (e) { alert('Failed to delete slot.'); }
    };

    const enrolledClassIdSet = new Set(enrolledClassIds);
    const enrolledSlots = isStudent
        ? slots.filter((s) => s.tuitionClass?.id && enrolledClassIdSet.has(s.tuitionClass.id))
        : slots;

    // Helper to calculate mock overview stats
    const totalSlots = enrolledSlots.length;
    const activeRooms = [...new Set(enrolledSlots.map(s => s.room).filter(Boolean))].length;
    const conflicts = 0; // Mock 0 conflicts for now
    const totalClassesMetric = isStudent ? enrolledClassIdSet.size : classes.length;
    const slotsForDisplay = isStudent
        ? [...slots].sort((a, b) => {
            const aId = a.tuitionClass?.id;
            const bId = b.tuitionClass?.id;
            const aEnrolled = aId && enrolledClassIdSet.has(aId);
            const bEnrolled = bId && enrolledClassIdSet.has(bId);
            return Number(bEnrolled) - Number(aEnrolled);
        })
        : slots;

    return (
        <div className="max-w-7xl mx-auto pb-12 space-y-8 bg-[#F8FAFC] min-h-screen font-sans">

            {/* Header Section */}
            <div className="border-b border-slate-200 pb-6 pt-4 px-4 md:px-0 flex flex-col sm:flex-row justify-between sm:items-end gap-4">
                <div>
                    <div className="flex items-center gap-2 text-sm text-slate-500 font-medium mb-3">
                        <span className="hover:text-indigo-600 cursor-pointer transition-colors">Dashboard</span>
                        <ChevronRight size={14} />
                        <span className="text-indigo-600 font-semibold">Class Timetable</span>
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Class Timetable</h1>
                    <p className="text-slate-500 mt-2 text-sm">Manage and optimize academic schedules, slots, and branches seamlessly.</p>
                </div>
                {!isStudent && (
                    <div className="flex gap-3">
                        <button onClick={() => setShowBranchModal(true)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors shadow-sm text-sm">
                            + Add Branch
                        </button>
                        <button onClick={() => setShowScheduleModal(true)} className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 text-sm">
                            Create Schedule
                        </button>
                    </div>
                )}
            </div>

            {/* Schedule Overview Metrics  */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 px-4 md:px-0">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex items-center justify-between hover:-translate-y-1 transition-transform duration-200">
                    <div>
                        <p className="text-sm font-semibold text-slate-500 mb-1">Total Classes</p>
                            <h3 className="text-2xl font-bold text-slate-800">{totalClassesMetric}</h3>
                    </div>
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                        <BookOpen size={22} />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex items-center justify-between hover:-translate-y-1 transition-transform duration-200">
                    <div>
                        <p className="text-sm font-semibold text-slate-500 mb-1">Slots This Week</p>
                        <h3 className="text-2xl font-bold text-slate-800">{totalSlots}</h3>
                    </div>
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                        <Calendar size={22} />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex items-center justify-between hover:-translate-y-1 transition-transform duration-200">
                    <div>
                        <p className="text-sm font-semibold text-slate-500 mb-1">Active Rooms</p>
                        <h3 className="text-2xl font-bold text-slate-800">{activeRooms}</h3>
                    </div>
                    <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                        <MapPin size={22} />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex items-center justify-between hover:-translate-y-1 transition-transform duration-200">
                    <div>
                        <p className="text-sm font-semibold text-slate-500 mb-1">Conflict Alerts</p>
                        <h3 className="text-2xl font-bold text-slate-800">{conflicts}</h3>
                    </div>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${conflicts > 0 ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-400'}`}>
                        <AlertCircle size={22} />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-4 md:px-0">

                {/* Left Column: Branches */}
                <div className="lg:col-span-1 space-y-8">

                    <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)] p-6">
                        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <Building2 size={18} className="text-indigo-500" /> Active Branches
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {branches.map((b, index) => (
                                <div key={b.id} className="flex flex-col border border-slate-100 bg-slate-50 rounded-xl p-3 w-full hover:border-indigo-100 transition-colors">
                                    <div className="flex items-center justify-between">
                                        <span className="font-bold text-slate-700 text-sm flex items-center gap-1.5">
                                            {b.name}
                                            {index === 0 && <span className="text-[10px] uppercase font-bold tracking-wider bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full ml-2">Primary</span>}
                                        </span>
                                    </div>
                                    <span className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                                        <MapPin size={12} /> {b.address || 'No address specified'}
                                    </span>
                                </div>
                            ))}
                            {branches.length === 0 && (
                                <div className="text-sm text-slate-500 py-2 border border-dashed border-slate-200 w-full text-center rounded-xl bg-slate-50">
                                    No branches configured.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Timetable Grid */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)] overflow-hidden flex flex-col h-full">

                        {/* Table Header Controls */}
                        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                <Calendar size={18} className="text-indigo-500" /> Active Timetable Slots
                            </h3>

                            <div className="flex bg-slate-100 p-1 rounded-lg">
                                <button
                                    className={`px-4 py-1.5 text-sm font-bold rounded-md transition-colors ${viewMode === 'list' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                    onClick={() => setViewMode('list')}
                                >
                                    <div className="flex items-center gap-1.5"><LayoutList size={14} /> List</div>
                                </button>
                                <button
                                    className={`px-4 py-1.5 text-sm font-bold rounded-md transition-colors ${viewMode === 'calendar' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                    onClick={() => setViewMode('calendar')}
                                >
                                    <div className="flex items-center gap-1.5"><Calendar size={14} /> Calendar</div>
                                </button>
                            </div>
                        </div>

                        {/* Table Content */}
                        <div className="flex-1 overflow-x-auto">
                            {loading ? (
                                <div className="p-10 flex justify-center items-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                                </div>
                            ) : viewMode === 'list' ? (
                                <table className="w-full border-collapse text-sm">
                                    <thead className="bg-[#F1F5F9] border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-4 font-semibold text-slate-700 text-left">Class Information</th>
                                            <th className="px-6 py-4 font-semibold text-slate-700 text-left">Schedule</th>
                                            <th className="px-6 py-4 font-semibold text-slate-700 text-left">Location</th>
                                            <th className="px-6 py-4 font-semibold text-slate-700 text-left">Status</th>
                                            <th className="px-6 py-4 font-semibold text-slate-700 text-left whitespace-nowrap">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {slotsForDisplay.map(s => {
                                            const classInfo = s.tuitionClass ? getClassById(s.tuitionClass.id) : '—';
                                            const branchInfo = s.branch ? getBranchById(s.branch.id) : '—';
                                            const dayName = DAYS[(s.dayOfWeek || 1) - 1];
                                            const classId = s.tuitionClass?.id;
                                            const isEnrolled = isStudent && classId && enrolledClassIdSet.has(classId);

                                            // Format times nicely (remove seconds if present)
                                            const startStr = s.startTime?.substring(0, 5) || '';
                                            const endStr = s.endTime?.substring(0, 5) || '';

                                            return (
                                                <tr key={s.id} className="hover:bg-slate-50/80 transition-colors group">
                                                    <td className="px-6 py-4">
                                                        <div className="font-bold text-slate-800">{classInfo}</div>
                                                        <div className="text-xs text-slate-500 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">ID: {s.id}</div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-md text-xs">{dayName}</div>
                                                            <div className="text-slate-600 font-medium flex items-center gap-1">
                                                                <Clock size={12} className="text-slate-400" /> {startStr} - {endStr}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="font-semibold text-slate-700">{s.room || 'TBA'}</div>
                                                        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                                                            <MapPin size={10} /> {branchInfo}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 border border-emerald-100 text-emerald-600">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Active
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            {isStudent && classId ? (
                                                                isEnrolled ? (
                                                                    <button
                                                                        type="button"
                                                                        disabled
                                                                        className="px-3 py-1.5 text-xs font-bold rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-sm transition-colors"
                                                                    >
                                                                        Enrolled
                                                                    </button>
                                                                ) : (
                                                                    <button
                                                                        type="button"
                                                                        disabled={enrollingSlotId === s.id}
                                                                        onClick={() => handleEnroll(s)}
                                                                        className="px-3 py-1.5 text-xs font-bold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 disabled:pointer-events-none shadow-sm shadow-indigo-200 transition-colors"
                                                                    >
                                                                        {enrollingSlotId === s.id ? 'Enrolling…' : 'Enroll'}
                                                                    </button>
                                                                )
                                                            ) : null}
                                                            <button
                                                                type="button"
                                                                onClick={() => navigate(examsPath)}
                                                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors"
                                                            >
                                                                <FileText size={12} className="text-indigo-500" />
                                                                Go to Exams
                                                            </button>
                                                            {!isStudent && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleDeleteSlot(s.id)}
                                                                    className="p-1.5 text-xs font-bold rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:border-rose-300 transition-colors"
                                                                    title="Delete Slot"
                                                                >
                                                                    <Trash2 size={16} strokeWidth={2.5} />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        {slots.length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                                    <Calendar size={32} className="mx-auto text-slate-300 mb-3" />
                                                    <p className="font-medium text-slate-600">No timetable slots found</p>
                                                    <p className="text-sm mt-1">Slots are managed from the admin scheduling tools.</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="flex flex-col h-[600px] overflow-y-auto bg-slate-50 rounded-b-2xl relative custom-scrollbar">
                                    <div className="flex border-b border-slate-200 sticky top-0 bg-white/95 backdrop-blur z-30 shadow-sm">
                                        <div className="w-16 shrink-0 border-r border-slate-200"></div>
                                        {DAYS.map((day, idx) => (
                                            <div key={idx} className="flex-1 text-center py-3 font-bold text-slate-700 text-sm border-r border-slate-200 last:border-r-0">
                                                {day}
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex relative flex-1 min-h-[660px]">
                                        {/* Background Grid Lines */}
                                        <div className="absolute inset-0 flex flex-col z-0 pointer-events-none">
                                            {Array.from({ length: 11 }, (_, i) => i + 8).map(h => (
                                                <div key={h} className="w-full border-t border-slate-200/60" style={{ height: '60px' }}></div>
                                            ))}
                                        </div>

                                        {/* Time Axis */}
                                        <div className="w-16 shrink-0 border-r border-slate-200 z-10 bg-slate-50/80">
                                            {Array.from({ length: 11 }, (_, i) => i + 8).map(h => (
                                                <div key={h} className="text-xs text-slate-500 font-medium text-right pr-2 -translate-y-2.5" style={{ height: '60px' }}>
                                                    {h > 12 ? `${h - 12} PM` : h === 12 ? '12 PM' : `${h} AM`}
                                                </div>
                                            ))}
                                        </div>

                                        {/* Day Columns */}
                                        {DAYS.map((_, dayIdx) => {
                                            const daySlots = slots.filter(s => (s.dayOfWeek || 1) === dayIdx + 1);
                                            return (
                                                <div key={dayIdx} className="flex-1 relative border-r border-slate-200/50 hover:bg-slate-200/30 transition-colors last:border-r-0 z-20">
                                                    {daySlots.map(s => {
                                                        const [startH, startM] = (s.startTime || '09:00:00').split(':').map(Number);
                                                        const [endH, endM] = (s.endTime || '10:00:00').split(':').map(Number);

                                                        const startDec = startH + (startM / 60);
                                                        const endDec = endH + (endM / 60);

                                                        const top = (startDec - 8) * 60;
                                                        const height = (endDec - startDec) * 60;

                                                        const classInfo = s.tuitionClass ? getClassById(s.tuitionClass.id) : 'Class';
                                                        const classId = s.tuitionClass?.id;
                                                        const isEnrolled = isStudent && classId && enrolledClassIdSet.has(classId);

                                                        if (startDec < 8 && endDec <= 8) return null;

                                                        return (
                                                            <div
                                                                key={s.id}
                                                                className={`absolute left-1 right-1 bg-indigo-100/90 border-l-4 border-indigo-500 rounded shadow-sm hover:shadow-md transition-shadow cursor-default overflow-hidden group ${isEnrolled ? 'ring-2 ring-indigo-300' : ''}`}
                                                                style={{ top: `${top}px`, height: `${height}px` }}
                                                                title={`${classInfo} \n${s.startTime.substring(0, 5)} - ${s.endTime.substring(0, 5)}\nRoom: ${s.room || 'TBA'}`}
                                                            >
                                                                <div className="p-1.5 text-xs h-full flex flex-col">
                                                                    <span className="font-bold text-indigo-900 truncate leading-tight">{classInfo}</span>
                                                                    {height >= 40 && (
                                                                        <span className="text-indigo-700 font-medium truncate mt-0.5 opacity-90">{s.startTime.substring(0, 5)}</span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Create Branch Modal */}
            {showBranchModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="bg-slate-50 border-b border-slate-100 p-4 flex justify-between items-center">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2"><Building2 size={18} className="text-indigo-500"/> Add New Branch</h3>
                            <button onClick={() => setShowBranchModal(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                        </div>
                        <form onSubmit={handleAddBranch} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Branch Name</label>
                                <input type="text" required value={branchForm.name} onChange={e => setBranchForm({...branchForm, name: e.target.value})} className="w-full border border-slate-200 rounded-xl px-4 py-2 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-colors" placeholder="e.g. Malabe Primary" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Address Location</label>
                                <input type="text" value={branchForm.address} onChange={e => setBranchForm({...branchForm, address: e.target.value})} className="w-full border border-slate-200 rounded-xl px-4 py-2 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-colors" placeholder="Enter physical address" />
                            </div>
                            <div className="pt-4 flex justify-end gap-3">
                                <button type="button" onClick={() => setShowBranchModal(false)} className="px-4 py-2 rounded-xl text-slate-500 hover:bg-slate-100 font-semibold transition-colors text-sm">Cancel</button>
                                <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-colors shadow-sm text-sm">Save Branch</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Create Schedule Modal */}
            {showScheduleModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="bg-slate-50 border-b border-slate-100 p-4 flex justify-between items-center">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2"><Calendar size={18} className="text-indigo-500"/> Create Class Schedule</h3>
                            <button onClick={() => setShowScheduleModal(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
                        </div>
                        <form onSubmit={handleCreateSchedule} className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Select Class</label>
                                    <select required value={scheduleForm.classId} onChange={e => setScheduleForm({...scheduleForm, classId: e.target.value})} className="w-full border border-slate-200 rounded-xl px-4 py-2 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none">
                                        <option value="">-- Choose Class --</option>
                                        {classes.map(c => <option key={c.id} value={c.id}>{c.className || c.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Select Branch</label>
                                    <select required value={scheduleForm.branchId} onChange={e => setScheduleForm({...scheduleForm, branchId: e.target.value})} className="w-full border border-slate-200 rounded-xl px-4 py-2 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none">
                                        <option value="">-- Choose Branch --</option>
                                        {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                                    </select>
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Day of the Week</label>
                                <select required value={scheduleForm.dayOfWeek} onChange={e => setScheduleForm({...scheduleForm, dayOfWeek: e.target.value})} className="w-full border border-slate-200 rounded-xl px-4 py-2 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none">
                                    {DAYS.map((d, i) => <option key={i} value={i + 1}>{d}</option>)}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Start Time</label>
                                    <input type="time" required value={scheduleForm.startTime} onChange={e => setScheduleForm({...scheduleForm, startTime: e.target.value})} className="w-full border border-slate-200 rounded-xl px-4 py-2 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">End Time</label>
                                    <input type="time" required value={scheduleForm.endTime} onChange={e => setScheduleForm({...scheduleForm, endTime: e.target.value})} className="w-full border border-slate-200 rounded-xl px-4 py-2 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Room / Location Name</label>
                                <input type="text" required value={scheduleForm.room} onChange={e => setScheduleForm({...scheduleForm, room: e.target.value})} className="w-full border border-slate-200 rounded-xl px-4 py-2 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none" placeholder="e.g. Hall F1305" />
                            </div>

                            <div className="pt-4 flex justify-end gap-3">
                                <button type="button" onClick={() => setShowScheduleModal(false)} className="px-4 py-2 rounded-xl text-slate-500 hover:bg-slate-100 font-semibold transition-colors text-sm">Cancel</button>
                                <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-colors shadow-sm text-sm">Create Schedule</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Scheduling;
