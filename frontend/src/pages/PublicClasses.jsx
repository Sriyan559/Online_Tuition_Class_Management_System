import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Users, Clock } from 'lucide-react';

const items = [
    { title: 'Mathematics Mastery', subtitle: 'Grade 8 - 13', icon: BookOpen },
    { title: 'Science Foundation', subtitle: 'Physics, Chemistry, Biology', icon: Users },
    { title: 'Exam Prep Intensive', subtitle: 'Weekly mock exams', icon: Clock }
];

export default function PublicClasses() {
    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <div className="max-w-6xl mx-auto px-6 py-14">
                <div className="flex items-center justify-between mb-10">
                    <h1 className="text-4xl font-bold tracking-tight">Classes</h1>
                    <Link to="/" className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 transition-colors text-sm font-semibold">
                        Back to Home
                    </Link>
                </div>
                <p className="text-slate-300 mb-8">Explore our structured class programs designed for consistent progress.</p>

                <div className="grid md:grid-cols-3 gap-5">
                    {items.map((item, idx) => (
                        <motion.div
                            key={item.title}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="p-6 rounded-2xl border border-slate-800 bg-slate-900/70"
                        >
                            <item.icon className="text-indigo-400 mb-4" size={24} />
                            <h3 className="font-bold text-lg">{item.title}</h3>
                            <p className="text-slate-400 mt-2 text-sm">{item.subtitle}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}
