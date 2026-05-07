import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const posts = [
    { title: '5 Study Techniques That Actually Work', date: 'Mar 2026' },
    { title: 'How Parents Can Support Online Learning', date: 'Feb 2026' },
    { title: 'Building Consistent Learning Habits', date: 'Jan 2026' }
];

export default function Blogs() {
    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <div className="max-w-6xl mx-auto px-6 py-14">
                <div className="flex items-center justify-between mb-10">
                    <h1 className="text-4xl font-bold tracking-tight">Blogs</h1>
                    <Link to="/" className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 transition-colors text-sm font-semibold">
                        Back to Home
                    </Link>
                </div>
                <p className="text-slate-300 mb-8">Insights, study guides, and practical tips from the EduManage team.</p>

                <div className="grid gap-4">
                    {posts.map((post, idx) => (
                        <motion.article
                            key={post.title}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="p-6 rounded-2xl border border-slate-800 bg-slate-900/70"
                        >
                            <p className="text-xs uppercase tracking-wide text-indigo-300">{post.date}</p>
                            <h2 className="text-xl font-semibold mt-2">{post.title}</h2>
                        </motion.article>
                    ))}
                </div>
            </div>
        </div>
    );
}
