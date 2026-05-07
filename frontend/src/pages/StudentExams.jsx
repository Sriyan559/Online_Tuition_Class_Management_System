import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { openPaperWithAuth } from '../utils/paperAccess';
import { Calendar, Clock, FileText, CheckCircle, BookOpen } from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';

function formatExamTypeLabel(raw) {
    if (!raw) return 'Exam';
    const u = String(raw).toUpperCase();
    const map = {
        QUIZ: 'Quiz',
        MID_TERM: 'Mid-Term',
        FINAL: 'Final',
        ASSIGNMENT: 'Assignment',
    };
    return map[u] || String(raw).replace(/_/g, ' ');
}

function formatScheduleDate(v) {
    if (v == null) return 'Date TBA';
    if (Array.isArray(v) && v.length >= 3) {
        const [y, m, d] = v;
        return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
    const s = String(v);
    return s.length >= 10 ? s.slice(0, 10) : s;
}

function isUpcomingExamDate(v) {
    if (v == null) return true;
    let d;
    if (Array.isArray(v) && v.length >= 3) {
        d = new Date(v[0], v[1] - 1, v[2]);
    } else {
        d = new Date(v);
    }
    if (Number.isNaN(d.getTime())) return true;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    d.setHours(0, 0, 0, 0);
    return d >= today;
}

const StudentExams = () => {
    const { user } = useAuth();
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openingPaperId, setOpeningPaperId] = useState(null);
    const [uploadingExamId, setUploadingExamId] = useState(null);
    const fileInputsRef = useRef({});

    const fetchExams = useCallback(async () => {
        if (!user?.entityId) {
            setExams([]);
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const res = await api.get(`/exams/schedule/student/${user.entityId}`);
            const list = Array.isArray(res.data) ? res.data : [];
            if (list.length > 0) {
                setExams(list);
                return;
            }

            // Fallback: some deployments return an empty schedule even though class exams exist.
            // Build the schedule from active enrollments + /exams/class/{classId}.
            const enrollRes = await api.get(`/enrollments/student/${user.entityId}`);
            const enrollments = Array.isArray(enrollRes.data) ? enrollRes.data : [];
            const activeEnrollments = enrollments.filter((e) => {
                const st = (e?.status ?? '').toString().trim().toUpperCase();
                return !st || st === 'ACTIVE';
            });

            const classInfoById = new Map();
            const classIds = [];
            for (const en of activeEnrollments) {
                const tc = en?.tuitionClass;
                const cid = tc?.id ?? en?.classId ?? en?.class?.id;
                if (!cid) continue;
                if (!classInfoById.has(cid)) {
                    classInfoById.set(cid, {
                        className: tc?.className ?? 'Class',
                        subject: tc?.subject ?? '',
                    });
                    classIds.push(cid);
                }
            }

            const examLists = await Promise.all(
                classIds.map(async (classId) => {
                    try {
                        const examRes = await api.get(`/exams/class/${classId}`);
                        return Array.isArray(examRes.data) ? examRes.data : [];
                    } catch (e) {
                        console.error('Failed to fetch exams for class', classId, e);
                        return [];
                    }
                })
            );

            const seenExamIds = new Set();
            const combined = [];
            examLists.forEach((examsForClass, idx) => {
                const classId = classIds[idx];
                const ci = classInfoById.get(classId) || { className: 'Class', subject: '' };
                for (const exam of examsForClass) {
                    const eid = exam?.id;
                    if (eid == null || !seenExamIds.add(eid)) continue;
                    combined.push({
                        id: eid,
                        examName: exam?.examName,
                        examType: exam?.examType,
                        examDate: exam?.examDate,
                        totalMarks: exam?.totalMarks,
                        paperUrl: exam?.paperUrl,
                        classId,
                        className: ci.className,
                        subject: ci.subject,
                        // Grade / other fields are not needed for display in this view.
                    });
                }
            });

            const toDate = (v) => {
                if (v == null) return null;
                if (Array.isArray(v) && v.length >= 3) return new Date(v[0], v[1] - 1, v[2]);
                const d = new Date(v);
                return Number.isNaN(d.getTime()) ? null : d;
            };

            combined.sort((a, b) => {
                const ad = toDate(a.examDate);
                const bd = toDate(b.examDate);
                if (ad == null && bd == null) return 0;
                if (ad == null) return 1;
                if (bd == null) return -1;
                return ad.getTime() - bd.getTime();
            });

            setExams(combined);
        } catch (error) {
            console.error('Failed to fetch exam schedule', error);
            setExams([]);
        } finally {
            setLoading(false);
        }
    }, [user?.entityId]);

    useEffect(() => {
        fetchExams();
    }, [fetchExams]);

    const upcomingCount = exams.filter((e) => isUpcomingExamDate(e.examDate)).length;

    const classSubtitle = (exam) => {
        const parts = [exam.className, exam.subject].filter(Boolean);
        const head = parts.length ? parts.join(' · ') : 'Your class';
        return (
            <>
                {head} •{' '}
                <span className="text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded text-xs">
                    {formatExamTypeLabel(exam.examType)}
                </span>
            </>
        );
    };

    const handleSubmitAnswerClick = (examId) => {
        fileInputsRef.current[examId]?.click();
    };

    const handleAnswerFileChange = async (examId, e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setUploadingExamId(examId);
        try {
            await api.post(`/exams/${examId}/submit`, formData);
            window.alert('Answer uploaded successfully.');
        } catch (error) {
            console.error('Failed to upload answer', error);
            const msg = error?.response?.data?.message || error?.response?.data?.error || error?.message || 'Failed to upload answer file.';
            window.alert(typeof msg === 'string' ? msg : 'Failed to upload answer file.');
        } finally {
            setUploadingExamId(null);
            e.target.value = '';
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading schedules...</div>;

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Exam Schedule</h1>
                    <p className="text-slate-500">Assessments for your enrolled classes</p>
                </div>
                <div className="bg-indigo-50 text-indigo-600 px-4 py-2 rounded-full text-sm font-medium">
                    {upcomingCount} upcoming · {exams.length} total
                </div>
            </div>

            <div className="grid gap-4">
                {exams.map((exam, idx) => (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        key={exam.id}
                        className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-md transition-shadow"
                    >
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
                                <Calendar size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800 text-lg">{exam.examName || 'Exam'}</h3>
                                <p className="text-slate-500 font-medium text-sm mt-0.5">{classSubtitle(exam)}</p>
                                {exam.totalMarks != null && (
                                    <p className="text-xs text-slate-400 mt-1">Total marks: {exam.totalMarks}</p>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 md:gap-8 text-sm text-slate-600">
                            <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                                <Calendar size={16} className="text-slate-400" />
                                <span>{formatScheduleDate(exam.examDate)}</span>
                            </div>
                            <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 text-slate-400">
                                <Clock size={16} />
                                <span>Time set by your teacher</span>
                            </div>
                            {exam.paperUrl ? (
                                <button
                                    type="button"
                                    disabled={openingPaperId === exam.id}
                                    onClick={() =>
                                        openPaperWithAuth(exam.paperUrl, {
                                            onStart: () => setOpeningPaperId(exam.id),
                                            onEnd: () => setOpeningPaperId(null),
                                        })
                                    }
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-medium hover:bg-slate-800 transition-colors disabled:opacity-60"
                                >
                                    <FileText size={16} />
                                    {openingPaperId === exam.id ? 'Opening…' : 'Open question paper'}
                                </button>
                            ) : (
                                <span className="inline-flex items-center gap-1 text-slate-400 text-sm">
                                    <BookOpen size={16} /> No paper uploaded yet
                                </span>
                            )}
                            <button
                                type="button"
                                onClick={() => handleSubmitAnswerClick(exam.id)}
                                disabled={uploadingExamId === exam.id}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                <CheckCircle size={16} />
                                {uploadingExamId === exam.id ? 'Uploading…' : 'Submit answers'}
                            </button>
                            <input
                                ref={(el) => { fileInputsRef.current[exam.id] = el; }}
                                type="file"
                                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                className="hidden"
                                onChange={(e) => handleAnswerFileChange(exam.id, e)}
                            />
                        </div>
                    </motion.div>
                ))}

                {exams.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-3xl border border-slate-100 border-dashed">
                        <CheckCircle size={48} className="mx-auto text-slate-300 mb-4" />
                        <h3 className="text-lg font-bold text-slate-800">No exams listed</h3>
                        <p className="text-slate-500 max-w-md mx-auto mt-2">
                            When you are enrolled in a class, exams created by your teacher for that class appear here.
                            Ask your teacher if you expect to see a class but it is missing.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentExams;
