import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Monitor, MessageSquare, FileCheck } from 'lucide-react';

const features = [
    { title: 'Interactive Live Classes', text: 'Real-time lessons with screen sharing and instant Q&A.', icon: Monitor },
    { title: 'Discussion Channels', text: 'Structured doubt-clearing and community support.', icon: MessageSquare },
    { title: 'Smart Assessments', text: 'Auto-marked quizzes and detailed feedback reports.', icon: FileCheck }
];

export default function LearningSuite() {
    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <div className="max-w-6xl mx-auto px-6 py-14">
                <div className="flex items-center justify-between mb-10">
                    <h1 className="text-4xl font-bold tracking-tight">Learning Suite</h1>
                    <Link to="/" className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 transition-colors text-sm font-semibold">
                        Back to Home
                    </Link>
                </div>
                <p className="text-slate-300 mb-8">A complete digital learning ecosystem for students, teachers, and parents.</p>

                <div className="space-y-4">
                    {features.map((feature, idx) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="p-6 rounded-2xl border border-slate-800 bg-slate-900/70 flex gap-4"
                        >
                            <feature.icon className="text-indigo-400 shrink-0 mt-0.5" size={22} />
                            <div>
                                <h3 className="font-bold text-lg">{feature.title}</h3>
                                <p className="text-slate-400 mt-1 text-sm">{feature.text}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}
