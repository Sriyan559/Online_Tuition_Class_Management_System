import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Award, TrendingUp, Download, CheckCircle, XCircle } from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const PASS_GRADE_PREFIXES = ['A', 'B', 'C', 'D'];

function normalizeDate(v) {
    if (v == null) return '';
    if (Array.isArray(v) && v.length >= 3) {
        const [y, m, d] = v;
        return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
    const s = String(v);
    return s.length >= 10 ? s.slice(0, 10) : s;
}

function gradeFromPercent(pct) {
    if (!Number.isFinite(pct)) return 'N/A';
    const s = Math.max(0, Math.min(100, Math.round(pct)));
    if (s >= 85) return 'A+';
    if (s >= 80) return 'A';
    if (s >= 75) return 'A-';
    if (s >= 70) return 'B+';
    if (s >= 65) return 'B';
    if (s >= 60) return 'B-';
    if (s >= 55) return 'C+';
    if (s >= 50) return 'C';
    if (s >= 45) return 'C-';
    if (s >= 40) return 'D';
    return 'F';
}

const StudentResults = () => {
    const { user } = useAuth();
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [averageMarks, setAverageMarks] = useState(0);

    useEffect(() => {
        if (user?.entityId) fetchResults();
        else {
            setResults([]);
            setAverageMarks(0);
            setLoading(false);
        }
    }, [user]);

    const fetchResults = async () => {
        setLoading(true);
        try {
            const perfRes = await api.get(`/exams/performance/student/${user.entityId}`);
            const perfData = perfRes?.data || {};
            const rawResults = Array.isArray(perfData.examResults) ? perfData.examResults : [];

            const normalized = rawResults.map((r) => {
                const total = r?.exam?.totalMarks ?? 100;
                const marks = r?.marksObtained ?? 0;
                const pct = total > 0 ? (marks / total) * 100 : 0;
                return {
                    id: r?.id,
                    examName: r?.exam?.examName || r?.examName || 'Examination',
                    date: normalizeDate(r?.exam?.examDate || r?.date),
                    marksObtained: marks,
                    totalMarks: total,
                    grade: r?.grade || gradeFromPercent(pct),
                };
            });

            setResults(normalized);
            setAverageMarks(Number.isFinite(perfData.averageMarks) ? perfData.averageMarks : 0);
        } catch (error) {
            console.error("Failed to load results", error);
            setResults([]);
            setAverageMarks(0);
        } finally {
            setLoading(false);
        }
    };

    const getGradeColor = (grade) => {
        const g = grade != null ? String(grade) : '';
        if (g.startsWith('A')) return 'bg-green-100 text-green-700 border-green-200';
        if (g.startsWith('B')) return 'bg-blue-100 text-blue-700 border-blue-200';
        if (g.startsWith('C')) return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        return 'bg-red-100 text-red-700 border-red-200';
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading results...</div>;

    const averageGrade = gradeFromPercent(averageMarks);
    const passedCount = results.filter((r) => PASS_GRADE_PREFIXES.some((prefix) => String(r.grade || '').startsWith(prefix))).length;
    const failedCount = results.length - passedCount;
    const chartData = results.map(r => ({
        name: r.examName?.split(' ')[0] || 'Exam',
        score: r.marksObtained
    }));

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Academic Results</h1>
                    <p className="text-slate-500">Your performance history and grades</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors shadow-sm">
                    <Download size={18} />
                    <span>Download Report</span>
                </button>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
                        <Award size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 font-medium">Average Grade</p>
                        <h3 className="text-2xl font-bold text-slate-800">{averageGrade}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                        <CheckCircle size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 font-medium">Passed Exams</p>
                        <h3 className="text-2xl font-bold text-slate-800">{passedCount}</h3>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                        <XCircle size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 font-medium">Failed</p>
                        <h3 className="text-2xl font-bold text-slate-800">{failedCount}</h3>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Chart Section */}
                <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-slate-800 gap-2 flex items-center">
                            <TrendingUp size={20} className="text-indigo-600" />
                            Trends
                        </h3>
                    </div>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={10} />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Bar dataKey="score" radius={[6, 6, 6, 6]}>
                                    {chartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.score >= 80 ? '#4f46e5' : '#818cf8'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* List Section */}
                <div className="lg:col-span-2 space-y-4">
                    {results.length === 0 && (
                        <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm text-center text-slate-500">
                            No exam results available yet.
                        </div>
                    )}
                    {results.map((result, idx) => (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            key={result.id ?? idx}
                            className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between hover:translate-x-1 transition-all"
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg border ${getGradeColor(result.grade || 'A')}`}>
                                    {result.grade || 'A'}
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800">{result.examName || 'Examination'}</h4>
                                    <p className="text-xs text-slate-500">{result.date || 'Recently'}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="text-2xl font-bold text-slate-800">{result.marksObtained}</span>
                                <span className="text-xs text-slate-400 font-medium"> / {result.totalMarks || 100}</span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default StudentResults;
