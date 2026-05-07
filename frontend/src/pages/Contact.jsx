import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin } from 'lucide-react';

export default function Contact() {
    return (
        <div className="min-h-screen bg-slate-950 text-white">
            <div className="max-w-4xl mx-auto px-6 py-14">
                <div className="flex items-center justify-between mb-10">
                    <h1 className="text-4xl font-bold tracking-tight">Contact</h1>
                    <Link to="/" className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 transition-colors text-sm font-semibold">
                        Back to Home
                    </Link>
                </div>
                <p className="text-slate-300 mb-8">Get in touch with our team for admissions, support, or partnership inquiries.</p>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5">
                    <div className="flex items-center gap-3 text-slate-200">
                        <Phone size={18} className="text-indigo-400" />
                        <span>+94 742577460</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-200">
                        <Mail size={18} className="text-indigo-400" />
                        <span>support@edumanagepro.com</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-200">
                        <MapPin size={18} className="text-indigo-400" />
                        <span>Colombo, Sri Lanka</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
