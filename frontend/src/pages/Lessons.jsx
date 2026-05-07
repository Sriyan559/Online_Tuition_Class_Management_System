import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
// eslint-disable-next-line no-unused-vars
import api from '../services/api';
import { BookOpen, Plus, Calendar, Video, FileText, Link as LinkIcon, Trash2 } from 'lucide-react';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';

const Lessons = () => {
    const { user } = useAuth();
    const [lessons, setLessons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ title: '', subject: '', date: '', content: '', link: '' });

    const role = user?.role || 'STUDENT';
    const canEdit = ['TEACHER', 'ADMIN'].includes(role);

    useEffect(() => {
        const fetchLessons = async () => {
            try {
                // Attempt to fetch from API
                // const res = await api.get('/lessons'); 
                // setLessons(res.data);

                // Using Mock Data for Instant Functionality
                const mockLessons = [
                    { id: 1, title: 'Introduction to React Hooks', subject: 'Web Development', date: '2024-02-14', content: 'Read Chapter 4 and watch the attached video tutorial on useEffect.', link: 'https://react.dev', type: 'VIDEO' },
                    { id: 2, title: 'Algebraic Structures', subject: 'Mathematics', date: '2024-02-15', content: 'Complete exercises 1-10 on page 45. Focus on Group Theory concepts.', link: '', type: 'TEXT' },
                    { id: 3, title: 'Database Normalization Forms', subject: 'Database Systems', date: '2024-02-16', content: 'Review 1NF, 2NF, and 3NF. Prepare for tomorrows quiz.', link: 'https://sqlzoo.net', type: 'LINK' }
                ];

                // Simulate network delay
                setTimeout(() => {
                    setLessons(mockLessons);
                    setLoading(false);
                }, 500);

            } catch (error) {
                console.error("Failed to load lessons", error);
                setLoading(false);
            }
        };

        fetchLessons();
    }, [user]);

    const handleAddLesson = async (e) => {
        e.preventDefault();
        const newLesson = {
            id: Date.now(),
            ...form,
            type: form.link ? 'LINK' : 'TEXT'
        };

        // Optimistic update
        setLessons([newLesson, ...lessons]);
        setShowModal(false);
        setForm({ title: '', subject: '', date: '', content: '', link: '' });

        // API Call placeholder
        // await api.post('/lessons', newLesson);
    };

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this lesson?')) {
            setLessons(lessons.filter(l => l.id !== id));
            // await api.delete(`/lessons/${id}`);
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'VIDEO': return <Video size={20} className="text-rose-500" />;
            case 'LINK': return <LinkIcon size={20} className="text-blue-500" />;
            default: return <FileText size={20} className="text-emerald-500" />;
        }
    };

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Daily Lessons</h1>
                    <p className="text-slate-500">Access your study materials and assignments</p>
                </div>
                {canEdit && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 font-medium"
                    >
                        <Plus size={20} />
                        <span>Add Daily Lesson</span>
                    </button>
                )}
            </div>

            {loading ? (
                <div className="p-12 text-center text-slate-400">Loading lessons...</div>
            ) : lessons.length === 0 ? (
                <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-3xl">
                    <BookOpen size={48} className="mx-auto text-slate-300 mb-4" />
                    <p className="text-slate-500">No lessons scheduled yet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence>
                        {lessons.map((lesson, idx) => (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ delay: idx * 0.05 }}
                                key={lesson.id}
                                className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all group"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100">
                                            {getIcon(lesson.type)}
                                        </div>
                                        <div>
                                            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wide">
                                                {lesson.subject}
                                            </span>
                                            <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
                                                <Calendar size={12} />
                                                {lesson.date}
                                            </div>
                                        </div>
                                    </div>
                                    {canEdit && (
                                        <button
                                            onClick={() => handleDelete(lesson.id)}
                                            className="text-slate-300 hover:text-rose-500 transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </div>

                                <h3 className="font-bold text-slate-800 text-lg mb-2 line-clamp-2">{lesson.title}</h3>
                                <p className="text-slate-600 text-sm mb-4 line-clamp-4 leading-relaxed">
                                    {lesson.content}
                                </p>

                                {lesson.link && (
                                    <a
                                        href={lesson.link}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
                                    >
                                        <LinkIcon size={16} />
                                        Open Resource
                                    </a>
                                )}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* Add Lesson Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden"
                    >
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                            <h2 className="text-xl font-bold text-slate-800">Assign New Lesson</h2>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">Close</button>
                        </div>
                        <form onSubmit={handleAddLesson} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Topic / Title</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                    placeholder="e.g. Introduction to Calculus"
                                    value={form.title}
                                    onChange={e => setForm({ ...form, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        placeholder="e.g. Math"
                                        value={form.subject}
                                        onChange={e => setForm({ ...form, subject: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                                    <input
                                        type="date"
                                        className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        value={form.date}
                                        onChange={e => setForm({ ...form, date: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Instructions / Description</label>
                                <textarea
                                    rows={4}
                                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                    placeholder="What should the students do?"
                                    value={form.content}
                                    onChange={e => setForm({ ...form, content: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Resource Link (Optional)</label>
                                <input
                                    type="url"
                                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                    placeholder="https://..."
                                    value={form.link}
                                    onChange={e => setForm({ ...form, link: e.target.value })}
                                />
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50">Cancel</button>
                                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200">Assign Lesson</button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default Lessons;
