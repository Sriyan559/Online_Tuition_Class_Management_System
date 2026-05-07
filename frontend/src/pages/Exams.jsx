import { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Plus, Award, ChevronRight, BookOpen,
    Users, TrendingUp, CheckCircle2, Medal, X, BarChart3, Trash2, Pencil, ExternalLink
} from 'lucide-react';
import api from '../services/api';
import { openPaperWithAuth as fetchAndOpenPaper } from '../utils/paperAccess';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, CartesianGrid, Legend } from 'recharts';

const COLORS = ['#22C55E', '#EF4444', '#F59E0B', '#3B82F6'];

/** Stable numeric id for batch-ranking rows (API Map keys / casing / types vary). */
function parseRankingRowResultId(row) {
    if (!row || typeof row !== 'object') return null;
    const candidates = [
        row.resultId,
        row.examResultId,
        row.result_id,
        row.exam_result_id,
        row.id,
        row.ID,
    ];
    let raw;
    for (const c of candidates) {
        if (c !== null && c !== undefined && c !== '') {
            raw = c;
            break;
        }
    }
    if (raw === undefined) {
        const key = Object.keys(row).find((k) => k.toLowerCase().replace(/_/g, '') === 'resultid');
        if (key) raw = row[key];
    }
    if (raw === null || raw === undefined || raw === '') return null;
    if (typeof raw === 'bigint') {
        const n = Number(raw);
        return Number.isSafeInteger(n) ? n : null;
    }
    const n = typeof raw === 'string' ? Number(raw.trim()) : Number(raw);
    return Number.isFinite(n) ? n : null;
}

const Exams = () => {
    const [classes, setClasses] = useState([]);
    const [exams, setExams] = useState([]);
    const [selectedClass, setSelectedClass] = useState('');
    const [classAnalytics, setClassAnalytics] = useState(null);
    const [selectedExam, setSelectedExam] = useState('');
    const [batchRanking, setBatchRanking] = useState(null);
    const [showExamModal, setShowExamModal] = useState(false);

    const [examForm, setExamForm] = useState({ tuitionClass: '', examName: '', examType: 'QUIZ', examDate: '', totalMarks: 100 });
    const [resultForm, setResultForm] = useState({ exam: '', student: '', marksObtained: '', remarks: '' });
    const [students, setStudents] = useState([]);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploadingPaper, setIsUploadingPaper] = useState(false);
    const [examPaperFile, setExamPaperFile] = useState(null);
    const [deletingResultId, setDeletingResultId] = useState(null);
    const [examModalMode, setExamModalMode] = useState('create');
    const [editingExamId, setEditingExamId] = useState(null);
    const [deletingExamId, setDeletingExamId] = useState(null);
    const [openingPaperId, setOpeningPaperId] = useState(null);

    const openExamPaperWithAuth = (paperUrl, examRowId) =>
        fetchAndOpenPaper(paperUrl, {
            onStart: () => setOpeningPaperId(examRowId),
            onEnd: () => setOpeningPaperId(null),
        });

    const refreshClassData = useCallback(async (classId) => {
        const cid = classId != null && classId !== '' ? String(classId) : '';
        if (!cid) return;
        const [examsRes, analyticsRes] = await Promise.all([
            api.get(`/exams/class/${cid}`),
            api.get(`/exams/analytics/class/${cid}`)
        ]);
        setExams(Array.isArray(examsRes.data) ? examsRes.data : []);
        setClassAnalytics(analyticsRes.data);
    }, []);

    useEffect(() => {
        api.get('/classes').then(r => setClasses(r.data)).catch(console.error);
        api.get('/students').then(r => setStudents(r.data)).catch(console.error);
    }, []);

    useEffect(() => {
        if (selectedClass) {
            refreshClassData(selectedClass).catch((e) => console.error(e));
        } else {
            setExams([]);
            setClassAnalytics(null);
            setSelectedExam('');
        }
    }, [selectedClass, refreshClassData]);

    useEffect(() => {
        if (selectedClass && selectedExam) {
            api.get(`/exams/batch-ranking/class/${selectedClass}/exam/${selectedExam}`)
                .then(r => setBatchRanking(r.data))
                .catch(console.error);
        } else {
            setBatchRanking(null);
        }
    }, [selectedClass, selectedExam]);

    const handleSaveExam = async (e) => {
        e.preventDefault();
        try {
            if (examModalMode === 'edit' && editingExamId != null) {
                const classIdToRefresh = examForm.tuitionClass || selectedClass;
                await api.put(`/exams/${editingExamId}`, {
                    examName: examForm.examName,
                    examType: examForm.examType,
                    examDate: examForm.examDate || null,
                    totalMarks: examForm.totalMarks ? +examForm.totalMarks : 100
                });
                if (examPaperFile) {
                    const fd = new FormData();
                    fd.append('file', examPaperFile);
                    setIsUploadingPaper(true);
                    await api.post(`/exams/${editingExamId}/paper`, fd);
                }
                setShowExamModal(false);
                setExamModalMode('create');
                setEditingExamId(null);
                setExamForm({ tuitionClass: '', examName: '', examType: 'QUIZ', examDate: '', totalMarks: 100 });
                setExamPaperFile(null);
                if (classIdToRefresh) await refreshClassData(classIdToRefresh);
            } else {
                const created = await api.post('/exams', {
                    tuitionClass: { id: parseInt(examForm.tuitionClass, 10) },
                    examName: examForm.examName,
                    examType: examForm.examType,
                    examDate: examForm.examDate,
                    totalMarks: examForm.totalMarks ? +examForm.totalMarks : 100
                });
                const createdExamId = created?.data?.id;
                if (examPaperFile && createdExamId != null) {
                    const fd = new FormData();
                    fd.append('file', examPaperFile);
                    setIsUploadingPaper(true);
                    await api.post(`/exams/${createdExamId}/paper`, fd);
                }
                setShowExamModal(false);
                const createdForClassId = examForm.tuitionClass;
                setExamModalMode('create');
                setEditingExamId(null);
                setExamForm({ tuitionClass: '', examName: '', examType: 'QUIZ', examDate: '', totalMarks: 100 });
                setExamPaperFile(null);
                if (createdForClassId) {
                    const cid = String(createdForClassId);
                    setSelectedClass(cid);
                    setSelectedExam('');
                    await refreshClassData(cid);
                }
            }
        } catch (e) {
            console.error(e);
            const msg = e.response?.data?.error || e.response?.data?.message || e.message || 'Failed to save exam';
            window.alert(typeof msg === 'string' ? msg : 'Failed to save exam');
        } finally {
            setIsUploadingPaper(false);
        }
    };

    const openEditExam = (exam) => {
        if (!exam?.id) return;
        setExamModalMode('edit');
        setEditingExamId(exam.id);
        setExamForm({
            tuitionClass: String(exam.tuitionClass?.id ?? selectedClass ?? ''),
            examName: exam.examName || '',
            examType: exam.examType || 'QUIZ',
            examDate: exam.examDate ? String(exam.examDate).slice(0, 10) : '',
            totalMarks: exam.totalMarks != null ? exam.totalMarks : 100
        });
        setExamPaperFile(null);
        setShowExamModal(true);
    };

    const closeExamModal = () => {
        setShowExamModal(false);
        setExamModalMode('create');
        setEditingExamId(null);
        setExamPaperFile(null);
        setExamForm({ tuitionClass: '', examName: '', examType: 'QUIZ', examDate: '', totalMarks: 100 });
    };

    const handleDeleteExam = async (exam) => {
        const rawId = exam?.id ?? exam?.ID ?? exam?.examId;
        const examId = typeof rawId === 'string' ? Number(rawId.trim()) : Number(rawId);
        if (!Number.isFinite(examId) || examId <= 0) {
            window.alert('Cannot delete this exam: missing or invalid id. Refresh the page and try again.');
            return;
        }
        if (!window.confirm(`Delete "${exam.examName}"? All recorded marks for this exam will be removed.`)) return;
        setDeletingExamId(examId);
        try {
            await api.post(`/exams/${examId}/remove`);
            if (String(selectedExam) === String(examId)) {
                setSelectedExam('');
                setBatchRanking(null);
            }
            setResultForm((f) => (String(f.exam) === String(examId) ? { ...f, exam: '' } : f));
            if (selectedClass) await refreshClassData(selectedClass);
        } catch (e) {
            console.error(e);
            const status = e.response?.status;
            const msg =
                status === 403
                    ? e.response?.data?.error || e.response?.data?.message || 'You are not allowed to delete this exam.'
                    : e.response?.data?.error || e.response?.data?.message || e.message || 'Failed to delete exam';
            window.alert(typeof msg === 'string' ? msg : 'Failed to delete exam');
        } finally {
            setDeletingExamId(null);
        }
    };

    const handleRecordResult = async (e) => {
        e.preventDefault();
        if (!resultForm.exam || !resultForm.student) return;
        setIsSaving(true);
        try {
            await api.post('/exams/results', {
                exam: { id: parseInt(resultForm.exam) },
                student: { id: parseInt(resultForm.student) },
                marksObtained: +resultForm.marksObtained,
                remarks: resultForm.remarks
            });
            setResultForm({ exam: '', student: '', marksObtained: '', remarks: '' });
            if (selectedClass && selectedExam) {
                const r = await api.get(`/exams/batch-ranking/class/${selectedClass}/exam/${selectedExam}`);
                setBatchRanking(r.data);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteRankingRow = async (resultId) => {
        const rid = resultId != null && resultId !== '' ? Number(resultId) : NaN;
        if (!Number.isFinite(rid)) {
            window.alert('Cannot delete this row: missing result id. Refresh the page and try again.');
            return;
        }
        let classNum = selectedClass !== '' ? Number(selectedClass) : NaN;
        let examNum = selectedExam !== '' ? Number(selectedExam) : NaN;
        if (!Number.isFinite(classNum) && batchRanking?.classId != null) {
            classNum = Number(batchRanking.classId);
        }
        if (!Number.isFinite(examNum) && batchRanking?.examId != null) {
            examNum = Number(batchRanking.examId);
        }
        if (!window.confirm("Remove this student's result from this exam? This cannot be undone.")) return;
        setDeletingResultId(rid);
        try {
            await api.delete(`/exams/batch-ranking/results/${rid}`);
            if (Number.isFinite(classNum) && Number.isFinite(examNum)) {
                const [rankRes, analyticsRes] = await Promise.all([
                    api.get(`/exams/batch-ranking/class/${classNum}/exam/${examNum}`),
                    api.get(`/exams/analytics/class/${classNum}`)
                ]);
                setBatchRanking(rankRes.data);
                setClassAnalytics(analyticsRes.data);
            } else {
                setBatchRanking((prev) =>
                    prev?.rankings
                        ? { ...prev, rankings: (prev.rankings || []).filter((row) => parseRankingRowResultId(row) !== rid) }
                        : prev
                );
            }
        } catch (e) {
            console.error(e);
            const status = e.response?.status;
            const msg =
                status === 401
                    ? 'You are not signed in, or your session expired. Please log in again.'
                    : status === 403
                      ? e.response?.data?.error || 'You are not allowed to delete this result.'
                      : status === 404
                        ? 'Result not found.'
                        : e.response?.data?.error || e.response?.data?.message || e.message || 'Could not delete result.';
            window.alert(typeof msg === 'string' ? msg : 'Could not delete result.');
        } finally {
            setDeletingResultId(null);
        }
    };

    const getMarkColorClass = (marks) => {
        const num = Number(marks);
        if (num >= 75) return 'text-emerald-500 bg-emerald-50 border-emerald-200';
        if (num >= 50) return 'text-amber-500 bg-amber-50 border-amber-200';
        return 'text-rose-500 bg-rose-50 border-rose-200';
    };

    const getMarkTextColor = (marks) => {
        const num = Number(marks);
        if (num >= 75) return 'text-emerald-600';
        if (num >= 50) return 'text-amber-600';
        return 'text-rose-600';
    };

    const rosterLabelByStudentId = useMemo(() => {
        const map = new Map();
        for (const s of students) {
            if (s.id == null) continue;
            const fn = (s.firstName || '').trim();
            const ln = (s.lastName || '').trim();
            let label = `${fn} ${ln}`.trim();
            if (!label) {
                const email = s.user?.email;
                if (email && String(email).trim()) label = String(email).trim();
            }
            map.set(Number(s.id), label || null);
        }
        return map;
    }, [students]);

    const formatRankingStudent = (r) => {
        const apiName = r.studentName != null && String(r.studentName).trim() !== '' ? String(r.studentName).trim() : '';
        if (apiName) return apiName;
        const fn = (r.firstName || '').trim();
        const ln = (r.lastName || '').trim();
        const combined = `${fn} ${ln}`.trim();
        if (combined) return combined;
        const sid = r.studentId != null && r.studentId !== '' ? Number(r.studentId) : NaN;
        if (!Number.isNaN(sid)) {
            const fromRoster = rosterLabelByStudentId.get(sid);
            if (fromRoster) return fromRoster;
        }
        if (!Number.isNaN(sid)) return `Student (ID ${sid})`;
        return 'Unknown student';
    };

    const formatMarksWithGrade = (marks, grade) => {
        const g = grade != null && String(grade).trim() !== '' ? ` (${String(grade).trim()})` : '';
        return `${marks} Marks${g}`;
    };

    // Calculate Summary Stats based on analytics/rankings
    const rankingsList = batchRanking?.rankings || [];
    const avgScore = classAnalytics?.examSummaries?.length > 0
        ? (classAnalytics.examSummaries.reduce((acc, curr) => acc + curr.averageMarks, 0) / classAnalytics.examSummaries.length).toFixed(1)
        : 0;
    const passedStudents = rankingsList.filter(r => r.marksObtained >= 50).length;
    const passRate = rankingsList.length > 0 ? Math.round((passedStudents / rankingsList.length) * 100) : 0;

    // Charts Data Prep
    const trendData = classAnalytics?.examSummaries?.map(s => ({
        name: s.examName,
        average: Number(s.averageMarks).toFixed(1)
    })) || [];

    const pieData = rankingsList.length > 0 ? [
        { name: 'Pass', value: passedStudents },
        { name: 'Fail', value: rankingsList.length - passedStudents }
    ] : [];

    return (
        <div className="max-w-7xl mx-auto pb-12 space-y-8 bg-[#F8FAFC] min-h-screen font-sans">

            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6 pt-4 px-4 md:px-0">
                <div>
                    <div className="flex items-center gap-2 text-sm text-slate-500 font-medium mb-3">
                        <span className="hover:text-indigo-600 cursor-pointer transition-colors">Dashboard</span>
                        <ChevronRight size={14} />
                        <span className="text-indigo-600 font-semibold">Assessments</span>
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Examination & Analytics</h1>
                    <p className="text-slate-500 mt-2 text-sm">Monitor academic performance and real-time batch rankings.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => {
                            setExamModalMode('create');
                            setEditingExamId(null);
                            setExamForm((f) => ({
                                ...f,
                                tuitionClass: selectedClass !== '' ? selectedClass : f.tuitionClass
                            }));
                            setExamPaperFile(null);
                            setShowExamModal(true);
                        }}
                        className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white font-bold rounded-xl transition-all shadow-md shadow-indigo-200 text-sm whitespace-nowrap"
                    >
                        <Plus size={18} /> Create Exam
                    </button>
                </div>
            </div>

            {/* Performance Overview Summary Cards  */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 px-4 md:px-0">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex items-center justify-between hover:-translate-y-1 transition-transform duration-200">
                    <div>
                        <p className="text-sm font-semibold text-slate-500 mb-1">Total Exams</p>
                        <h3 className="text-2xl font-bold text-slate-800">{exams.length}</h3>
                    </div>
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                        <BookOpen size={22} />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex items-center justify-between hover:-translate-y-1 transition-transform duration-200">
                    <div>
                        <p className="text-sm font-semibold text-slate-500 mb-1">Students Evaluated</p>
                        <h3 className="text-2xl font-bold text-slate-800">{rankingsList.length}</h3>
                    </div>
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                        <Users size={22} />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex items-center justify-between hover:-translate-y-1 transition-transform duration-200">
                    <div>
                        <p className="text-sm font-semibold text-slate-500 mb-1">Average Score</p>
                        <h3 className="text-2xl font-bold text-slate-800">{avgScore}</h3>
                    </div>
                    <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                        <TrendingUp size={22} />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex items-center justify-between hover:-translate-y-1 transition-transform duration-200">
                    <div>
                        <p className="text-sm font-semibold text-slate-500 mb-1">Pass Rate</p>
                        <h3 className={`text-2xl font-bold ${passRate >= 50 ? 'text-emerald-600' : 'text-rose-600'}`}>{passRate}%</h3>
                    </div>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${passRate >= 50 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                        <CheckCircle2 size={22} />
                    </div>
                </div>
            </div>

            {/* Selection & Controls */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-4 md:px-0">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)] p-6 md:col-span-1">
                    <h3 className="text-lg font-bold text-slate-800 mb-5 border-b border-slate-100 pb-3">Target Scope</h3>
                    <div className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Select Class</label>
                            <select
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700 cursor-pointer"
                                value={selectedClass}
                                onChange={e => setSelectedClass(e.target.value)}
                            >
                                <option value="">— Select class —</option>
                                {classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Select Exam</label>
                            <select
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700 cursor-pointer"
                                value={selectedExam}
                                onChange={e => setSelectedExam(e.target.value)}
                                disabled={!selectedClass}
                            >
                                <option value="">— Select exam —</option>
                                {exams.map(e => <option key={e.id} value={e.id}>{e.examName} ({e.examType})</option>)}
                            </select>
                            {!selectedClass && <p className="text-xs text-amber-500 mt-1">Please select a class first</p>}
                        </div>
                    </div>
                </div>

                {/* Record Marks Form */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)] p-6 md:col-span-2 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-indigo-500"></div>
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-5">
                        <h3 className="text-lg font-bold text-slate-800">Record Student Marks</h3>
                    </div>

                    <form onSubmit={handleRecordResult} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                        <div className="space-y-1.5 md:col-span-3">
                            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Target Exam</label>
                            <select
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700"
                                value={resultForm.exam}
                                onChange={e => setResultForm({ ...resultForm, exam: e.target.value })}
                                required
                            >
                                <option value="">Select Exam</option>
                                {exams.map(e => <option key={e.id} value={e.id}>{e.examName}</option>)}
                            </select>
                        </div>
                        <div className="space-y-1.5 md:col-span-3">
                            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Select Student</label>
                            <select
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700"
                                value={resultForm.student}
                                onChange={e => setResultForm({ ...resultForm, student: e.target.value })}
                                required
                            >
                                <option value="">Select Student</option>
                                {students.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}
                            </select>
                        </div>
                        <div className="space-y-1.5 md:col-span-2">
                            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Marks (0-100)</label>
                            <input
                                type="number"
                                step="0.01"
                                min="0" max="100"
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-900"
                                value={resultForm.marksObtained}
                                onChange={e => setResultForm({ ...resultForm, marksObtained: e.target.value })}
                                required
                            />
                        </div>
                        <div className="space-y-1.5 md:col-span-2">
                            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Remarks</label>
                            <input
                                type="text"
                                placeholder="Optional"
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-700"
                                value={resultForm.remarks}
                                onChange={e => setResultForm({ ...resultForm, remarks: e.target.value })}
                            />
                        </div>
                        <div className="md:col-span-2">
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="w-full h-[42px] bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 disabled:opacity-70 text-white font-bold rounded-lg transition-all shadow-md shadow-indigo-100 flex items-center justify-center gap-2"
                            >
                                {isSaving ? <div className="animate-spin w-4 h-4 border-2 border-white rounded-full border-t-transparent"></div> : 'Save Marks'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Exams list — edit / delete */}
            {selectedClass && (
                <div className="px-4 md:px-0">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)] overflow-hidden">
                        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                <BookOpen className="text-indigo-500" size={20} /> Exams for this class
                            </h3>
                            <span className="text-xs font-bold bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full">{exams.length} total</span>
                        </div>
                        <div className="overflow-x-auto">
                            {exams.length === 0 ? (
                                <p className="p-8 text-center text-slate-500 text-sm">No exams yet. Use Create Exam to add one.</p>
                            ) : (
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="text-left text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 bg-slate-50/80">
                                            <th className="px-5 py-3">Exam</th>
                                            <th className="px-5 py-3 hidden sm:table-cell">Type</th>
                                            <th className="px-5 py-3 hidden md:table-cell">Date</th>
                                            <th className="px-5 py-3 hidden lg:table-cell">Max marks</th>
                                            <th className="px-5 py-3 hidden md:table-cell">Paper</th>
                                            <th className="px-5 py-3 text-right w-40">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {exams.map((ex) => (
                                            <tr key={ex.id} className="hover:bg-slate-50/80 transition-colors">
                                                <td className="px-5 py-3 font-medium text-slate-800">{ex.examName}</td>
                                                <td className="px-5 py-3 text-slate-600 hidden sm:table-cell">{ex.examType}</td>
                                                <td className="px-5 py-3 text-slate-600 hidden md:table-cell">
                                                    {ex.examDate ? String(ex.examDate).slice(0, 10) : '—'}
                                                </td>
                                                <td className="px-5 py-3 text-slate-600 hidden lg:table-cell">{ex.totalMarks ?? '—'}</td>
                                                <td className="px-5 py-3 hidden md:table-cell">
                                                    {ex.paperUrl ? (
                                                        <button
                                                            type="button"
                                                            disabled={openingPaperId === ex.id}
                                                            onClick={() => openExamPaperWithAuth(ex.paperUrl, ex.id)}
                                                            className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-medium disabled:opacity-50"
                                                        >
                                                            <ExternalLink size={14} />
                                                            {openingPaperId === ex.id ? 'Opening…' : 'Open'}
                                                        </button>
                                                    ) : (
                                                        <span className="text-slate-400">—</span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3 text-right">
                                                    <div className="flex justify-end gap-2 flex-wrap">
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditExam(ex)}
                                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs"
                                                        >
                                                            <Pencil size={14} /> Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            disabled={deletingExamId === ex.id}
                                                            onClick={() => handleDeleteExam(ex)}
                                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold text-xs disabled:opacity-50"
                                                        >
                                                            <Trash2 size={14} /> {deletingExamId === ex.id ? '…' : 'Delete'}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Performance Analytics & Charts */}
            {selectedClass && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 px-4 md:px-0">
                    {/* Trend Line Chart */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)]">
                        <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <TrendingUp className="text-indigo-500" size={18} /> Performance Trend (Class Average)
                        </h3>
                        {trendData.length > 0 ? (
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={trendData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dx={-10} domain={[0, 100]} />
                                        <Tooltip cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '5 5' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                        <Line type="monotone" dataKey="average" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6, stroke: '#4f46e5', strokeWidth: 2 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-sm">
                                No historical data available
                            </div>
                        )}
                    </div>

                    {/* Pass/Fail Distribution Pie Chart */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)]">
                        <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <BarChart3 className="text-indigo-500" size={18} /> Current Exam Distribution
                        </h3>
                        {selectedExam && rankingsList.length > 0 ? (
                            <div className="h-64 flex justify-center">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                        <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '13px', paddingTop: '10px' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-sm">
                                Select an exam to view distribution
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Batch Ranking Table */}
            {selectedExam && (
                <div className="px-4 md:px-0">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.02)] overflow-hidden">
                        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                <Award className="text-amber-500" size={20} /> Official Batch Ranking
                            </h3>
                            <span className="text-xs font-bold bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full">{rankingsList.length} Records</span>
                        </div>

                        {/* Top 3 Highlight */}
                        {rankingsList.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-100 bg-slate-50/50">
                                {[0, 1, 2].map((idx) => {
                                    const row = rankingsList[idx];
                                    if (!row) return null;
                                    const rankColors = ['text-yellow-500 bg-yellow-100', 'text-slate-400 bg-slate-200', 'text-orange-400 bg-orange-100'];

                                    return (
                                        <div key={parseRankingRowResultId(row) ?? `top-${idx}-${row.studentId}`} className="p-4 flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-sm ${rankColors[idx]}`}>
                                                <Medal size={20} />
                                            </div>
                                            <div>
                                                <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Rank {idx + 1}</p>
                                                <p className="text-sm font-bold text-slate-800">{formatRankingStudent(row)}</p>
                                                <p className={`text-xs font-bold mt-0.5 ${getMarkTextColor(row.marksObtained)}`}>
                                                    {formatMarksWithGrade(row.marksObtained, row.grade)}
                                                </p>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-[#F1F5F9] border-y border-slate-200">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold text-slate-700 text-left w-20">Rank</th>
                                        <th className="px-6 py-4 font-semibold text-slate-700 text-left">Student Reference</th>
                                        <th className="px-6 py-4 font-semibold text-slate-700 text-left">Score</th>
                                        <th className="px-6 py-4 font-semibold text-slate-700 text-left">Academic Grade</th>
                                        <th className="px-6 py-4 font-semibold text-slate-700 text-right w-28">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {rankingsList.map((r, i) => (
                                        <tr key={parseRankingRowResultId(r) ?? `rank-${r.studentId}-${i}`} className="hover:bg-slate-50/80 transition-colors">
                                            <td className="px-6 py-3.5">
                                                <span className={`inline-flex w-6 h-6 items-center justify-center rounded-full text-xs font-bold ${i < 3 ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200' : 'bg-slate-100 text-slate-600'}`}>
                                                    {i + 1}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3.5 font-medium text-slate-800">
                                                {formatRankingStudent(r)}
                                            </td>
                                            <td className="px-6 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${getMarkColorClass(r.marksObtained)}`}>
                                                        {r.marksObtained}
                                                    </span>
                                                    {/* Visual bar map */}
                                                    <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden hidden md:block">
                                                        <div
                                                            className={`h-full ${r.marksObtained >= 75 ? 'bg-emerald-500' : r.marksObtained >= 50 ? 'bg-amber-400' : 'bg-rose-500'}`}
                                                            style={{ width: `${Math.min(100, r.marksObtained)}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3.5">
                                                <span className="font-bold text-slate-700">{r.grade != null && String(r.grade).trim() !== '' ? r.grade : '—'}</span>
                                            </td>
                                            <td className="px-6 py-3.5 text-right relative z-10">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        if (deletingResultId != null) return;
                                                        const rowId = parseRankingRowResultId(r);
                                                        if (rowId == null) {
                                                            window.alert('Cannot delete this row: missing result id. Refresh the page and try again.');
                                                            return;
                                                        }
                                                        handleDeleteRankingRow(rowId);
                                                    }}
                                                    disabled={deletingResultId != null}
                                                    className="inline-flex items-center justify-center min-h-10 min-w-10 rounded-lg text-rose-600 hover:bg-rose-50 border border-slate-200/80 hover:border-rose-200 transition-colors disabled:opacity-50 cursor-pointer touch-manipulation"
                                                    title="Delete result"
                                                    aria-label={`Delete result for ${formatRankingStudent(r)}`}
                                                >
                                                    <Trash2
                                                        size={18}
                                                        className={deletingResultId === parseRankingRowResultId(r) ? 'animate-pulse' : ''}
                                                        aria-hidden
                                                    />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {rankingsList.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-12 text-center text-slate-500 bg-white">
                                                <Award size={32} className="mx-auto text-slate-300 mb-3" />
                                                <p className="font-medium text-slate-600">No results recorded yet</p>
                                                <p className="text-sm mt-1">Use the form above to add student marks.</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Create / Edit Exam Modal */}
            <AnimatePresence>
                {showExamModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
                            onClick={closeExamModal}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative z-50 border border-slate-100"
                        >
                            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800">
                                        {examModalMode === 'edit' ? 'Edit Exam' : 'Create New Exam'}
                                    </h2>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        {examModalMode === 'edit'
                                            ? 'Update details or upload a new question paper.'
                                            : 'Schedule a new academic assessment.'}
                                    </p>
                                </div>
                                <button type="button" className="text-slate-400 hover:text-slate-600 transition-colors" onClick={closeExamModal}>
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSaveExam} className="p-6 space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Target Class</label>
                                    <select
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700 disabled:opacity-60 disabled:cursor-not-allowed"
                                        value={examForm.tuitionClass}
                                        onChange={e => setExamForm({ ...examForm, tuitionClass: e.target.value })}
                                        required
                                        disabled={examModalMode === 'edit'}
                                    >
                                        <option value="">Select a class...</option>
                                        {classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Exam Name</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700"
                                        placeholder="e.g. Mid Term Algebra"
                                        value={examForm.examName}
                                        onChange={e => setExamForm({ ...examForm, examName: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Exam Type</label>
                                        <select
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700"
                                            value={examForm.examType}
                                            onChange={e => setExamForm({ ...examForm, examType: e.target.value })}
                                        >
                                            <option value="QUIZ">Quiz</option>
                                            <option value="MID_TERM">Mid Term</option>
                                            <option value="FINAL">Final Exam</option>
                                            <option value="ASSIGNMENT">Assignment</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Date</label>
                                        <input
                                            type="date"
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700"
                                            value={examForm.examDate}
                                            onChange={e => setExamForm({ ...examForm, examDate: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Max Total Marks</label>
                                    <input
                                        type="number"
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-900"
                                        placeholder="100"
                                        value={examForm.totalMarks}
                                        onChange={e => setExamForm({ ...examForm, totalMarks: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">Question Paper (Optional)</label>
                                    <input
                                        type="file"
                                        accept=".pdf,.doc,.docx"
                                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 file:mr-3 file:px-3 file:py-1.5 file:border-0 file:rounded-md file:bg-indigo-100 file:text-indigo-700 file:font-semibold hover:file:bg-indigo-200"
                                        onChange={(e) => setExamPaperFile(e.target.files?.[0] || null)}
                                    />
                                    <p className="text-[11px] text-slate-500">
                                        Allowed: PDF, DOC, DOCX. Max 15 MB.
                                        {examModalMode === 'edit' ? ' Leave empty to keep the current file.' : ''}
                                    </p>
                                </div>

                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        className="flex-1 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors text-sm"
                                        onClick={closeExamModal}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isUploadingPaper}
                                        className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-sm shadow-indigo-200 text-sm"
                                    >
                                        {isUploadingPaper
                                            ? 'Uploading Paper...'
                                            : examModalMode === 'edit'
                                              ? 'Save Changes'
                                              : 'Create Assessment'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Exams;
