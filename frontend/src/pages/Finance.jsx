import React, { useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Wallet, TrendingUp, Users, AlertCircle,
    Download, Plus, Search, Filter, CheckCircle2,
    Calendar, CreditCard, Banknote, Receipt,
    Building2, Mail, MoreVertical, Layers, ArrowUpRight, ArrowDownRight, Printer, X
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const TABS = [
    { id: 'overview', label: 'Overview Dashboard', icon: Layers },
    { id: 'fees', label: 'Fee Structures', icon: Building2 },
    { id: 'payments', label: 'Payment Tracking', icon: CreditCard },
    { id: 'receipts', label: 'Receipt Generation', icon: Receipt },
    { id: 'outstanding', label: 'Outstanding Dues', icon: AlertCircle },
];

const MONTHLY_REVENUE = [
    { name: 'Jan', revenue: 45000, expected: 50000 },
    { name: 'Feb', revenue: 52000, expected: 50000 },
    { name: 'Mar', revenue: 48000, expected: 55000 },
    { name: 'Apr', revenue: 61000, expected: 55000 },
    { name: 'May', revenue: 59000, expected: 60000 },
    { name: 'Jun', revenue: 65000, expected: 60000 },
];

const PAYMENT_STATUS = [
    { name: 'Paid in Full', value: 65, color: '#10B981' },
    { name: 'Partial', value: 20, color: '#F59E0B' },
    { name: 'Overdue', value: 15, color: '#EF4444' },
];

const INITIAL_FEE_STRUCTURES = [
    { id: 1, name: 'Grade 10 Tuition - Annual', type: 'Term-Based', classes: 'Grade 10', total: 5000, status: 'Active' },
    { id: 2, name: 'Primary Science Lab', type: 'Monthly', classes: 'Grade 4-6', total: 150, status: 'Active' },
    { id: 3, name: 'Registration & Onboarding', type: 'One-Time', classes: 'All New', total: 500, status: 'Active' },
];

const RECENT_PAYMENTS = [
    { id: 'PAY-1042', student: 'Sarah Jenkins', class: 'Grade 10-A', amount: 1200, date: 'Today, 10:42 AM', method: 'Online / Card', status: 'Verified' },
    { id: 'PAY-1041', student: 'Marcus Cole', class: 'Grade 8-B', amount: 450, date: 'Today, 09:15 AM', method: 'Cash', status: 'Pending Admin' },
    { id: 'PAY-1040', student: 'Emily Chen', class: 'Grade 12-Sci', amount: 2500, date: 'Yesterday', method: 'Bank Transfer', status: 'Verified' },
    { id: 'PAY-1039', student: 'James Wilson', class: 'Grade 10-A', amount: 800, date: 'Yesterday', method: 'Online / Card', status: 'Failed' },
];

const OUTSTANDING_STUDENTS = [
    { id: 'STU-001', name: 'Alex Thompson', class: 'Grade 10', balance: 1500, daysLate: 14, fine: 150 },
    { id: 'STU-002', name: 'Nina Patel', class: 'Grade 11', balance: 800, daysLate: 5, fine: 0 },
    { id: 'STU-003', name: 'David Kim', class: 'Grade 9', balance: 3500, daysLate: 45, fine: 500 },
];

const RECEIPTS = [
    { id: 'RCP-2023-089', student: 'Emma Watson', date: '27 Oct 2023', amount: 1500, balance: 0 },
    { id: 'RCP-2023-088', student: 'Lucas Grey', date: '26 Oct 2023', amount: 400, balance: 1200 },
];

const formatLkr = (value) => `LKR ${Number(value || 0).toLocaleString()}`;

export default function Finance() {
    const { user } = useAuth();
    const isStudent = user?.role === 'STUDENT';
    const tabs = isStudent ? [
        { id: 'overview', label: 'My Dashboard', icon: Layers },
        { id: 'payments', label: 'My Payments', icon: CreditCard },
        { id: 'fees', label: 'My Plan', icon: Building2 },
        { id: 'receipts', label: 'My Receipts', icon: Receipt },
    ] : TABS;
    const [activeTab, setActiveTab] = useState('overview');
    const [isNewModalOpen, setIsNewModalOpen] = useState(false);
    
    // ----------------------------------------------
    // Data & Modals
    // ----------------------------------------------
    const [onlineModalOpen, setOnlineModalOpen] = useState(false);
    const [offlineModalOpen, setOfflineModalOpen] = useState(false);
    const [viewDetailModalOpen, setViewDetailModalOpen] = useState(false);
    const [selectedPlanDetail, setSelectedPlanDetail] = useState(null);
    const [myPayments, setMyPayments] = useState([]);
    const [pendingPayments, setPendingPayments] = useState([]);
    const [myClasses, setMyClasses] = useState([]);
    const [summary, setSummary] = useState({ outstandingAmount: 0, pendingPayments: [] });
    const [paymentResult, setPaymentResult] = useState(null);

    const [onlineForm, setOnlineForm] = useState({ classId: '', firstName: '', lastName: '', amount: '', cardNo: '', expiry: '', cvv: '', cardholder: '' });
    const [offlineForm, setOfflineForm] = useState({ classId: '', bankName: '', depositDate: '', amount: '', file: null });

    React.useEffect(() => {
        fetchData();
    }, [isStudent, user]);

    const fetchData = async () => {
        try {
            // Always fetch classes for the dropdowns
            const classRes = await api.get(`/classes`);
            setMyClasses(classRes.data);

            const resolvedStudentId = user?.entityId || user?.userId || 1;
            console.log("Finance: Fetching for Student ID:", resolvedStudentId, "User Obj:", user);

            if (isStudent) {
                const payRes = await api.get(`/payments/student/${resolvedStudentId}`);
                console.log("Finance: payRes =", payRes.data);
                setMyPayments(payRes.data);
                
                const outRes = await api.get(`/payments/outstanding/student/${resolvedStudentId}`);
                setSummary(outRes.data);
            } else if (!isStudent) {
                const penRes = await api.get('/payments/pending');
                setPendingPayments(penRes.data);
                const payRes = await api.get(`/payments/student/${resolvedStudentId}`);
                setMyPayments(payRes.data);
            }
        } catch (e) { 
            console.error('Error fetching finance data. Response:', e.response?.data, e); 
        }
    };

    const handleOnlineSubmit = async (e) => {
        e.preventDefault();
        
        // Basic Validation
        if (onlineForm.cardNo.replace(/\D/g, '').length !== 16) {
             setPaymentResult({ success: false, message: 'Card number must be 16 digits.' });
             return;
        }
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(onlineForm.expiry)) {
             setPaymentResult({ success: false, message: 'Expiry must be in MM/YY format.' });
             return;
        }
        if (onlineForm.cvv.replace(/\D/g, '').length < 3) {
             setPaymentResult({ success: false, message: 'Please enter a valid CVV.' });
             return;
        }

        try {
            const resolvedStudentId = user?.entityId || user?.userId || 1;
            const payload = {
                student: { id: resolvedStudentId },
                tuitionClass: { id: parseInt(onlineForm.classId) },
                amount: parseFloat(onlineForm.amount)
            };
            await api.post('/payments/online', payload);
            
            setPaymentResult({ success: true, message: 'Payment completed successfully!' });
            fetchData();
            
            setTimeout(() => {
                setOnlineModalOpen(false);
                setOnlineForm({ classId: '', firstName: '', lastName: '', amount: '', cardNo: '', expiry: '', cvv: '', cardholder: '' });
                setPaymentResult(null);
            }, 2500);
            
        } catch(e) { 
            console.error(e); 
            setPaymentResult({ success: false, message: 'Online payment failed! Please try again.' });
        }
    };

    const handleOfflineSubmit = async (e) => {
        e.preventDefault();
        try {
            let slipUrl = null;
            if (offlineForm.file) {
                const formData = new FormData();
                formData.append('file', offlineForm.file);
                const uploadRes = await api.post('/payments/upload-slip', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                slipUrl = uploadRes.data.url;
            }
            const resolvedStudentId = user?.entityId || user?.userId || 1;
            const payload = {
                student: { id: resolvedStudentId },
                tuitionClass: { id: parseInt(offlineForm.classId) },
                amount: parseFloat(offlineForm.amount),
                slipUrl: slipUrl,
                adminNotes: `Bank: ${offlineForm.bankName}, Date: ${offlineForm.depositDate}`
            };
            await api.post('/payments/offline', payload);
            setOfflineModalOpen(false);
            setOfflineForm({ classId: '', bankName: '', depositDate: '', amount: '', file: null });
            fetchData();
            alert('Offline payment submitted for approval!');
        } catch(e) { console.error(e); alert('Offline payment failed!'); }
    };

    const handleApprove = async (id) => {
        if (!window.confirm('Approve this payment?')) return;
        try {
            await api.put(`/payments/approve/${id}`);
            fetchData();
        } catch(e) { console.error(e); }
    };

    const handleReject = async (id) => {
        const reason = window.prompt('Reason for rejection:');
        if (!reason) return;
        try {
            await api.put(`/payments/reject/${id}`, { reason });
            fetchData();
        } catch(e) { console.error(e); }
    };

    // Manage dynamic list locally for now
    const [feeStructures, setFeeStructures] = useState(INITIAL_FEE_STRUCTURES);
    const [newStructure, setNewStructure] = useState({
        name: '', type: 'Monthly', classes: '', total: ''
    });

    const handleCreateStructure = () => {
        if (!newStructure.name || !newStructure.classes || !newStructure.total) return;

        const nextId = feeStructures.length > 0 ? Math.max(...feeStructures.map(f => f.id)) + 1 : 1;
        setFeeStructures([
            ...feeStructures,
            { id: nextId, ...newStructure, total: parseFloat(newStructure.total), status: 'Active' }
        ]);

        setIsNewModalOpen(false);
        setNewStructure({ name: '', type: 'Monthly', classes: '', total: '' });
    };

    const generateReceiptDoc = (receipt) => {
        const doc = new jsPDF();

        // --- INSTITUTION HEADER ---
        doc.setFontSize(26);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(79, 70, 229); // Indigo-600
        doc.text("EDUMANAGE PRO INSTITUTE", 105, 25, null, null, "center");
        
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 116, 139); // Slate-500
        doc.text("123 Education Lane, Knowledge City, SL 10100", 105, 32, null, null, "center");
        doc.text("Tel: +94 11 234 5678  |  Email: hello@edumanage.pro", 105, 37, null, null, "center");
        
        // --- DIVIDER LINE ---
        doc.setDrawColor(226, 232, 240); // Slate-200
        doc.setLineWidth(0.5);
        doc.line(14, 45, 196, 45);

        // --- RECEIPT TITLE & META ---
        doc.setFontSize(18);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(30, 41, 59); // Slate-800
        doc.text("OFFICIAL PAYMENT RECEIPT", 105, 58, null, null, "center");

        doc.setFontSize(11);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(71, 85, 105); // Slate-600
        
        doc.text(`Receipt No:`, 14, 75);
        doc.setFont("helvetica", "bold");
        doc.text(`${receipt.id || 'N/A'}`, 38, 75);
        
        doc.setFont("helvetica", "normal");
        doc.text(`Transaction Date:`, 140, 75);
        doc.setFont("helvetica", "bold");
        doc.text(`${receipt.date}`, 173, 75);

        // --- Content Table ---
        autoTable(doc, {
            startY: 85,
            head: [['Description', 'Details']],
            body: [
                ['Student Name', receipt.student || 'Unknown'],
                ['Payment Type', 'Tuition Fee Enrollment'],
                ['Amount Paid', `LKR ${Number(receipt.amount || 0).toFixed(2)}`],
                ['Remaining Balance', `LKR ${Number(receipt.balance || 0).toFixed(2)}`]
            ],
            theme: 'grid',
            headStyles: { fillColor: [79, 70, 229], textColor: 255, halign: 'center' },
            bodyStyles: { textColor: [30, 41, 59] },
            styles: { fontSize: 11, cellPadding: 8 },
            columnStyles: {
                0: { fontStyle: 'bold', cellWidth: 80 },
                1: { fontStyle: 'normal', halign: 'right' }
            }
        });

        // --- Footer & Signatures ---
        const finalY = doc.lastAutoTable.finalY || 85;
        
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(148, 163, 184); // Slate-400
        
        // Fake signature line
        doc.setDrawColor(203, 213, 225);
        doc.line(145, finalY + 30, 190, finalY + 30);
        doc.text("Authorized Signature", 168, finalY + 35, null, null, "center");

        doc.setTextColor(100, 116, 139); // Slate-500
        doc.text("Thank you for your payment!", 105, finalY + 50, null, null, "center");
        doc.text("If you have any questions, please contact the administration.", 105, finalY + 55, null, null, "center");

        return doc;
    };

    const handleDownloadReceipt = (receipt) => {
        const doc = generateReceiptDoc(receipt);
        doc.save(`${receipt.id || 'receipt'}.pdf`);
    };

    const handlePrintReceipt = (receipt) => {
        const doc = generateReceiptDoc(receipt);
        doc.autoPrint();
        window.open(doc.output('bloburl'), '_blank');
    };

    const handleEmailReceipt = (receipt) => {
        alert(`Receipt ${receipt.id} successfully queued to be emailed to the registered parent address!`);
    };

    const containerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
    };

    return (
        <div className="max-w-7xl mx-auto pb-12">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Finance & Billing</h1>
                    <p className="text-slate-500 mt-1">Manage fee structures, payments, and financial analytics.</p>
                </div>
                {!isStudent && (
                    <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-700 bg-white rounded-xl hover:bg-slate-50 transition-colors shadow-sm font-medium">
                            <Download size={18} />
                            Export Monthly Report
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl hover:opacity-90 transition-opacity shadow-md shadow-indigo-500/20 font-medium">
                            <Plus size={18} />
                            Record Payment
                        </button>
                    </div>
                )}
            </div>

            {/* Navigation Tabs */}
            <div className="flex overflow-x-auto pb-4 mb-6 hide-scrollbar">
                <div className="flex gap-2 p-1 bg-white border border-slate-200 rounded-2xl shadow-sm">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all whitespace-nowrap ${activeTab === tab.id
                                ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                        >
                            <tab.icon size={18} className={activeTab === tab.id ? 'text-indigo-600' : 'text-slate-400'} />
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                >
                    {/* TAB 1: OVERVIEW DASHBOARD */}
                    {activeTab === 'overview' && (
                        <div className="space-y-6">
                            {isStudent ? (
                            <div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
                                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                            <AlertCircle size={64} className="text-amber-600" />
                                        </div>
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
                                                <Banknote size={24} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-slate-500">Total Outstanding</p>
                                                <p className="text-xs text-slate-400">Current Balance</p>
                                            </div>
                                        </div>
                                        <h3 className="text-3xl font-bold text-slate-900">{formatLkr(summary?.outstandingAmount || 0)}</h3>
                                    </div>
                                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
                                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                            <CheckCircle2 size={64} className="text-emerald-600" />
                                        </div>
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                                                <Wallet size={24} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-slate-500">Last Payment</p>
                                                <p className="text-xs text-slate-400">Most recent transaction</p>
                                            </div>
                                        </div>
                                        <h3 className="text-3xl font-bold text-slate-900">{myPayments?.length > 0 ? formatLkr(myPayments[myPayments.length-1]?.amount) : '---'}</h3>
                                    </div>
                                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
                                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                            <Calendar size={64} className="text-indigo-600" />
                                        </div>
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                                                <Calendar size={24} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-slate-500">Next Due Date</p>
                                                <p className="text-xs text-slate-400">Upcoming term</p>
                                            </div>
                                        </div>
                                        <h3 className="text-3xl font-bold text-slate-900">{myClasses?.length > 0 ? 'Monthly' : 'None'}</h3>
                                    </div>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-4 mt-8">
                                    <button onClick={() => setOnlineModalOpen(true)} className="flex items-center justify-center gap-3 flex-1 py-4 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-indigo-500/30 scale-100 hover:scale-[1.02] active:scale-95 text-lg font-bold tracking-wide">
                                        <CreditCard size={24} />
                                        Pay Online
                                    </button>
                                    <button onClick={() => setOfflineModalOpen(true)} className="flex items-center justify-center gap-3 flex-1 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl hover:bg-slate-50 transition-all shadow-sm scale-100 hover:scale-[1.02] active:scale-95 text-lg font-bold tracking-wide">
                                        <Banknote size={24} />
                                        Pay Offline
                                    </button>
                                </div>
                            </div>
                            ) : (
                                <>
                                    {/* Summary Cards */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
                                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                        <TrendingUp size={64} className="text-emerald-600" />
                                    </div>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                                            <Wallet size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-slate-500">Total Revenue</p>
                                            <p className="text-xs text-slate-400">This Month</p>
                                        </div>
                                    </div>
                                    <h3 className="text-3xl font-bold text-slate-900">{formatLkr(124500)}</h3>
                                    <div className="flex items-center gap-1 mt-2 text-sm text-emerald-600 font-medium">
                                        <ArrowUpRight size={16} />
                                        <span>+12.5% vs last month</span>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
                                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                        <AlertCircle size={64} className="text-rose-600" />
                                    </div>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-rose-600">
                                            <Banknote size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-slate-500">Outstanding</p>
                                            <p className="text-xs text-slate-400">Total Due</p>
                                        </div>
                                    </div>
                                    <h3 className="text-3xl font-bold text-slate-900">{formatLkr(38200)}</h3>
                                    <div className="flex items-center gap-1 mt-2 text-sm text-rose-600 font-medium">
                                        <ArrowDownRight size={16} />
                                        <span>-4.2% vs last month</span>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
                                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                        <CheckCircle2 size={64} className="text-indigo-600" />
                                    </div>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                                            <Users size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-slate-500">Paid Students</p>
                                            <p className="text-xs text-slate-400">Current Term</p>
                                        </div>
                                    </div>
                                    <h3 className="text-3xl font-bold text-slate-900">845</h3>
                                    <div className="flex items-center gap-1 mt-2 text-sm text-indigo-600 font-medium">
                                        <span className="text-slate-500">Out of 1,200 total</span>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-shadow">
                                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                        <Calendar size={64} className="text-amber-600" />
                                    </div>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
                                            <Calendar size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-slate-500">Overdue Accounts</p>
                                            <p className="text-xs text-slate-400">Action Required</p>
                                        </div>
                                    </div>
                                    <h3 className="text-3xl font-bold text-slate-900">142</h3>
                                    <div className="flex items-center gap-1 mt-2 text-sm text-amber-600 font-medium">
                                        <ArrowUpRight size={16} />
                                        <span>+12 from last week</span>
                                    </div>
                                </div>
                            </div>

                            {/* Charts Section */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 lg:col-span-2">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="font-bold text-slate-800 text-lg">Revenue Trend (Monthly)</h3>
                                        <select className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 focus:outline-none focus:border-indigo-500">
                                            <option>2023 - 2024</option>
                                            <option>2022 - 2023</option>
                                        </select>
                                    </div>
                                    <div className="h-[300px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={MONTHLY_REVENUE} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 13 }} dy={10} />
                                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 13 }} tickFormatter={(val) => `LKR ${val / 1000}k`} />
                                                <Tooltip
                                                    cursor={{ fill: '#F8FAFC' }}
                                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                                                />
                                                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                                                <Bar dataKey="revenue" name="Actual Revenue" fill="#4F46E5" radius={[4, 4, 0, 0]} barSize={32} />
                                                <Bar dataKey="expected" name="Expected Revenue" fill="#E2E8F0" radius={[4, 4, 0, 0]} barSize={32} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                                    <h3 className="font-bold text-slate-800 text-lg mb-6">Collection Status</h3>
                                    <div className="h-[240px] w-full flex justify-center">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={PAYMENT_STATUS}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={80}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                >
                                                    {PAYMENT_STATUS.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                                    ))}
                                                </Pie>
                                                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 mt-2">
                                        {PAYMENT_STATUS.map(stat => (
                                            <div key={stat.name} className="flex flex-col items-center">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stat.color }}></div>
                                                    <span className="text-xs font-medium text-slate-500">{stat.name}</span>
                                                </div>
                                                <span className="font-bold text-slate-800">{stat.value}%</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                                </>
                            )}
                        </div>
                    )}

                    {/* TAB 2: FEE STRUCTURES */}
                    {activeTab === 'fees' && (
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg">{isStudent ? 'My Plan' : 'Fee Structures'}</h3>
                                    <p className="text-sm text-slate-500">{isStudent ? 'View your current fee structures and plans.' : 'Manage term, monthly, and one-time fee plans by class or branch.'}</p>
                                </div>
                                {user?.role !== 'STUDENT' && (
                                    <button
                                        onClick={() => setIsNewModalOpen(true)}
                                        className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors font-medium text-sm"
                                    >
                                        <Plus size={16} />
                                        New Structure
                                    </button>
                                )}
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                                            <th className="p-4 pl-6">Plan Name</th>
                                            <th className="p-4">Billing Type</th>
                                            <th className="p-4">Applicable To</th>
                                            <th className="p-4">Total Amount</th>
                                            <th className="p-4">Status</th>
                                            <th className="p-4 pr-6 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {feeStructures.map((fee) => (
                                            <tr key={fee.id} className="hover:bg-slate-50/50 transition-colors group">
                                                <td className="p-4 pl-6">
                                                    <p className="font-semibold text-slate-800">{fee.name}</p>
                                                    <div className="flex gap-2 mt-1">
                                                        <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">Registration</span>
                                                        <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">Tuition</span>
                                                    </div>
                                                </td>
                                                <td className="p-4 text-sm text-slate-600 font-medium">{fee.type}</td>
                                                <td className="p-4 text-sm text-slate-600">{fee.classes}</td>
                                                <td className="p-4 text-sm font-bold text-slate-800">{formatLkr(fee.total)}</td>
                                                <td className="p-4 text-sm">
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                                                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                                                        {fee.status}
                                                    </span>
                                                </td>
                                                <td className="p-4 pr-6 text-right space-x-2">
                                                    {isStudent ? (
                                                        <div className="flex justify-end gap-4 items-center">
                                                            <button onClick={() => { setSelectedPlanDetail(fee); setViewDetailModalOpen(true); }} className="text-slate-500 hover:text-slate-800 text-sm font-medium transition-colors">View Detail</button>
                                                            <button onClick={() => setOnlineModalOpen(true)} className="px-4 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg text-sm font-medium shadow-sm transition-colors">Pay</button>
                                                        </div>
                                                    ) : (
                                                        <button className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">Edit</button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* TAB 3: PAYMENT TRACKING */}
                    {activeTab === 'payments' && (
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                            <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-50/50">
                                {!isStudent && (
                                    <>
                                        <div className="flex items-center gap-3 w-full md:w-auto">
                                            <div className="relative flex-1 md:w-64">
                                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                                <input type="text" placeholder="Search reference, student..." className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white" />
                                            </div>
                                            <button className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 text-sm font-medium bg-white">
                                                <Filter size={16} /> Filter
                                            </button>
                                        </div>
                                        <div className="flex gap-2 w-full md:w-auto">
                                            <button className="flex-1 md:flex-none px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 text-sm font-medium">Manual Entry</button>
                                            <button className="flex-1 md:flex-none px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 text-sm font-medium">Online Gateway Logs</button>
                                        </div>
                                    </>
                                )}
                                {isStudent && (
                                    <h3 className="font-bold text-slate-800 text-lg">My Payment History</h3>
                                )}
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                                            <th className="p-4 pl-6">Transaction Ref</th>
                                            <th className="p-4">Student & Class</th>
                                            <th className="p-4">Amount</th>
                                            <th className="p-4">Method & Date</th>
                                            <th className="p-4">Status</th>
                                            <th className="p-4 pr-6 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {(isStudent ? myPayments : pendingPayments).length === 0 && (
                                            <tr>
                                                <td colSpan="6" className="p-8 text-center text-slate-500">
                                                    <CreditCard size={32} className="mx-auto text-slate-300 mb-3" />
                                                    <span className="font-medium text-slate-600">No payment records found.</span>
                                                </td>
                                            </tr>
                                        )}
                                        {(isStudent ? myPayments : pendingPayments).map((payment) => (
                                            <tr key={payment.id} className="hover:bg-slate-50/50 transition-colors group">
                                                <td className="p-4 pl-6">
                                                    <span className="font-mono text-sm font-medium text-indigo-600">
                                                        {payment.receiptNumber || `PAY-${payment.id}`}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    <p className="font-semibold text-slate-800 text-sm">
                                                        {payment.student?.firstName || user?.firstName || 'Student'} {payment.student?.lastName || user?.lastName || ''}
                                                    </p>
                                                    <p className="text-xs text-slate-500">{payment.tuitionClass?.className || 'Class'}</p>
                                                </td>
                                                <td className="p-4 text-sm font-bold text-slate-800">{formatLkr(payment.amount)}</td>
                                                <td className="p-4">
                                                    <p className="text-sm text-slate-700 font-medium">{payment.paymentMethod || 'UNKNOWN'}</p>
                                                    <p className="text-xs text-slate-500">{payment.paymentDate}</p>
                                                </td>
                                                <td className="p-4 text-sm">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
                               ${payment.status === 'PAID' ? 'bg-emerald-100 text-emerald-700' :
                                                            payment.status === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                                                                'bg-rose-100 text-rose-700'}`}
                                                    >
                                                        {payment.status}
                                                    </span>
                                                </td>
                                                <td className="p-4 pr-6 text-right space-x-2 flex justify-end">
                                                    {payment.status === 'PENDING' && !isStudent ? (
                                                        <>
                                                            {payment.slipUrl && <a href={`http://localhost:8080${payment.slipUrl}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-sm font-medium px-2 py-1.5">View Slip</a>}
                                                            <button onClick={() => handleApprove(payment.id)} className="text-emerald-700 hover:text-emerald-900 text-sm font-medium bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">Approve</button>
                                                            <button onClick={() => handleReject(payment.id)} className="text-rose-700 hover:text-rose-900 text-sm font-medium bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-200">Reject</button>
                                                        </>
                                                    ) : (
                                                        <button className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100"><MoreVertical size={16} /></button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* TAB 4: AUTOMATED RECEIPTS */}
                    {activeTab === 'receipts' && (
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg">{isStudent ? 'My Receipts' : 'Auto-Generated Receipts'}</h3>
                                    <p className="text-sm text-slate-500">{isStudent ? 'View or download your past payment receipts.' : 'View, download, or email payment receipts to parents.'}</p>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                                            <th className="p-4 pl-6">Receipt No.</th>
                                            <th className="p-4">Student</th>
                                            <th className="p-4">Amount Paid</th>
                                            <th className="p-4">Balance Remaining</th>
                                            <th className="p-4">Date</th>
                                            <th className="p-4 pr-6 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {(isStudent ? myPayments : pendingPayments).map((p, idx) => (
                                            <tr key={p.id || idx} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="p-4 pl-6 font-mono text-sm font-medium text-slate-600">{p.receiptNumber || `PAY-${p.id}`}</td>
                                                <td className="p-4 text-sm font-semibold text-slate-800">{`${p.student?.firstName || user?.firstName || 'Student'} ${p.student?.lastName || user?.lastName || ''}`.trim()}</td>
                                                <td className="p-4 text-sm font-bold text-slate-800">{formatLkr(p.amount)}</td>
                                                <td className="p-4 text-sm font-medium text-rose-600">{formatLkr(0)}</td>
                                                <td className="p-4 text-sm text-slate-600">{p.paymentDate}</td>
                                                <td className="p-4 pr-6 flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => handleDownloadReceipt(p)}
                                                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                        title="Download PDF"
                                                    >
                                                        <Download size={18} />
                                                    </button>
                                                    <button onClick={() => handlePrintReceipt(p)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Print"><Printer size={18} /></button>
                                                    <button onClick={() => handleEmailReceipt(p)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Email to Parent"><Mail size={18} /></button>
                                                </td>
                                        </tr>
                                        ))}
                                        {(isStudent ? myPayments : pendingPayments).length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="p-8 text-center text-slate-500">No receipts found.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* TAB 5: OUTSTANDING BALANCE */}
                    {activeTab === 'outstanding' && !isStudent && (
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg">Outstanding & Overdue</h3>
                                    <p className="text-sm text-slate-500">Auto-detected unpaid students and calculated late fines.</p>
                                </div>
                                <button className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors font-medium text-sm">
                                    <Mail size={16} />
                                    Send Auto-Reminders
                                </button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                                            <th className="p-4 pl-6">Student</th>
                                            <th className="p-4">Class</th>
                                            <th className="p-4">Balance Pending</th>
                                            <th className="p-4">Status / Days Late</th>
                                            <th className="p-4">Auto-Fine Alert</th>
                                            <th className="p-4 pr-6 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {OUTSTANDING_STUDENTS.map(student => (
                                            <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="p-4 pl-6">
                                                    <p className="font-semibold text-slate-800 text-sm">{student.name}</p>
                                                    <p className="text-xs text-slate-500 font-mono">{student.id}</p>
                                                </td>
                                                <td className="p-4 text-sm text-slate-600">{student.class}</td>
                                                <td className="p-4 text-sm font-bold text-slate-800">{formatLkr(student.balance)}</td>
                                                <td className="p-4">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
                                 ${student.daysLate > 30 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}
                                                    >
                                                        <AlertCircle size={12} />
                                                        {student.daysLate} days late
                                                    </span>
                                                </td>
                                                <td className="p-4 text-sm">
                                                    {student.fine > 0 ? (
                                                        <span className="text-rose-600 font-medium">+{formatLkr(student.fine)}</span>
                                                    ) : (
                                                        <span className="text-slate-400">-</span>
                                                    )}
                                                </td>
                                                <td className="p-4 pr-6 text-right space-x-2">
                                                    <button className="text-sm font-medium px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg">Notify</button>
                                                    <button className="text-sm font-medium px-3 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg">Pay Now</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>

            {/* CREATE NEW STRUCTURE MODAL */}
            <AnimatePresence>
                {isNewModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden"
                        >
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                                <h3 className="font-bold text-slate-800 text-lg">Create New Fee Structure</h3>
                                <button
                                    onClick={() => setIsNewModalOpen(false)}
                                    className="text-slate-400 hover:text-slate-600 transition-colors p-2 hover:bg-slate-100 rounded-full"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Plan Name</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Grade 10 Tuition - Annual"
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        value={newStructure.name}
                                        onChange={(e) => setNewStructure({ ...newStructure, name: e.target.value })}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Billing Type</label>
                                        <select
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                                            value={newStructure.type}
                                            onChange={(e) => setNewStructure({ ...newStructure, type: e.target.value })}
                                        >
                                            <option>Monthly</option>
                                            <option>Term-Based</option>
                                            <option>Annual</option>
                                            <option>One-Time</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Applicable To</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Grade 10"
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                            value={newStructure.classes}
                                            onChange={(e) => setNewStructure({ ...newStructure, classes: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Total Amount (LKR)</label>
                                    <input
                                        type="number"
                                        placeholder="0.00"
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        value={newStructure.total}
                                        onChange={(e) => setNewStructure({ ...newStructure, total: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="p-6 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3">
                                <button
                                    onClick={() => setIsNewModalOpen(false)}
                                    className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-xl transition-colors text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCreateStructure}
                                    className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors text-sm shadow-sm"
                                >
                                    Create Structure
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ONLINE PAYMENT MODAL */}
            <AnimatePresence>
                {onlineModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden"
                        >
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                                <h3 className="font-bold text-slate-800 text-lg">Pay Online</h3>
                                <button onClick={() => { setOnlineModalOpen(false); setPaymentResult(null); }} className="text-slate-400 hover:text-slate-600 transition-colors p-2 hover:bg-slate-100 rounded-full">
                                    <X size={20} />
                                </button>
                            </div>
                            <form onSubmit={handleOnlineSubmit}>
                                <AnimatePresence>
                                    {paymentResult && (
                                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="px-6 pt-4">
                                            <div className={`p-4 rounded-xl border text-sm font-medium flex items-center gap-3 ${paymentResult.success ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
                                                {paymentResult.success ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                                                {paymentResult.message}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                                <div className="p-6 space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Select Class</label>
                                        <select
                                            required
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                            value={onlineForm.classId}
                                            onChange={(e) => {
                                                const id = e.target.value;
                                                // Dynamic fee calculation demonstration. In production, matching a FeeStructure from DB.
                                                const feeAmount = id ? (Number(id) * 350 + 1500) : 0;
                                                setOnlineForm({ ...onlineForm, classId: id, amount: feeAmount });
                                            }}
                                        >
                                            <option value="">Select a class...</option>
                                            {myClasses.map(c => <option key={c.id} value={c.id}>{c.className || c.name || `Class ${c.id}`}</option>)}
                                        </select>
                                    </div>
                                    
                                    {onlineForm.amount > 0 && (
                                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-500">Class Fee:</span>
                                                <span className="font-medium text-slate-800">{formatLkr(onlineForm.amount)}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-500">Tax (0%):</span>
                                                <span className="font-medium text-slate-800">LKR 0</span>
                                            </div>
                                            <div className="pt-2 border-t border-slate-200 flex justify-between">
                                                <span className="font-bold text-slate-800">Total:</span>
                                                <span className="font-bold text-indigo-600">{formatLkr(onlineForm.amount)}</span>
                                            </div>
                                        </div>
                                    )}

                                    <div className="border-t border-slate-100 pt-4 mt-4">
                                        <h4 className="text-sm font-semibold text-slate-700 mb-4">Billing Information</h4>
                                        <div className="grid grid-cols-2 gap-4 mb-6">
                                            <input
                                                type="text" required placeholder="First Name"
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none"
                                                value={onlineForm.firstName || ''}
                                                onChange={(e) => setOnlineForm({ ...onlineForm, firstName: e.target.value })}
                                            />
                                            <input
                                                type="text" required placeholder="Last Name"
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none"
                                                value={onlineForm.lastName || ''}
                                                onChange={(e) => setOnlineForm({ ...onlineForm, lastName: e.target.value })}
                                            />
                                        </div>
                                        <h4 className="text-sm font-semibold text-slate-700 mb-4">Card Details</h4>
                                        <div className="space-y-4">
                                            <div>
                                                <input
                                                    type="text" required placeholder="Card Number"
                                                    maxLength={16}
                                                    pattern="\d{16}"
                                                    title="Please enter exactly 16 digits"
                                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none"
                                                    value={onlineForm.cardNo}
                                                    onChange={(e) => setOnlineForm({ ...onlineForm, cardNo: e.target.value.replace(/\D/g, '').slice(0, 16) })}
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <input
                                                    type="text" required placeholder="MM/YY"
                                                    maxLength={5}
                                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none"
                                                    value={onlineForm.expiry}
                                                    onChange={(e) => {
                                                        let val = e.target.value.replace(/\D/g, '');
                                                        if (val.length > 2) val = val.slice(0, 2) + '/' + val.slice(2, 4);
                                                        setOnlineForm({ ...onlineForm, expiry: val.slice(0, 5) });
                                                    }}
                                                />
                                                <input
                                                    type="text" required placeholder="CVV"
                                                    maxLength={4}
                                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none"
                                                    value={onlineForm.cvv}
                                                    onChange={(e) => setOnlineForm({ ...onlineForm, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                                                />
                                            </div>
                                            <div>
                                                <input
                                                    type="text" required placeholder="Cardholder Name"
                                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none"
                                                    value={onlineForm.cardholder}
                                                    onChange={(e) => setOnlineForm({ ...onlineForm, cardholder: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                                    <button type="button" onClick={() => { setOnlineModalOpen(false); setPaymentResult(null); }} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-xl text-sm">Cancel</button>
                                    <button type="submit" disabled={paymentResult?.success} className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 text-sm shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">Pay Now</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* OFFLINE PAYMENT MODAL */}
            <AnimatePresence>
                {offlineModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden"
                        >
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                                <h3 className="font-bold text-slate-800 text-lg">Pay Offline (Upload Slip)</h3>
                                <button onClick={() => setOfflineModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors p-2 hover:bg-slate-100 rounded-full">
                                    <X size={20} />
                                </button>
                            </div>
                            <form onSubmit={handleOfflineSubmit}>
                                <div className="p-6 space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Student ID (Auto-filled)</label>
                                        <input
                                            type="text" readOnly
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-500 cursor-not-allowed"
                                            value={`STU-${user?.entityId || user?.userId || 1}`}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Select Class</label>
                                        <select
                                            required
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none"
                                            value={offlineForm.classId}
                                            onChange={(e) => {
                                                const id = e.target.value;
                                                const feeAmount = id ? (Number(id) * 350 + 1500) : '';
                                                setOfflineForm({ ...offlineForm, classId: id, amount: feeAmount });
                                            }}
                                        >
                                            <option value="">Select a class...</option>
                                            {myClasses.map(c => <option key={c.id} value={c.id}>{c.className || c.name || `Class ${c.id}`}</option>)}
                                        </select>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1">Bank Name</label>
                                            <input
                                                type="text" required
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none"
                                                value={offlineForm.bankName}
                                                onChange={(e) => setOfflineForm({ ...offlineForm, bankName: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-1">Deposit Date</label>
                                            <input
                                                type="date" required
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none"
                                                value={offlineForm.depositDate}
                                                onChange={(e) => setOfflineForm({ ...offlineForm, depositDate: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Amount Deposted</label>
                                        <input
                                            type="number" required min="1"
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none"
                                            value={offlineForm.amount}
                                            onChange={(e) => setOfflineForm({ ...offlineForm, amount: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Upload Slip Image/PDF</label>
                                        <input
                                            type="file" required accept="image/*,.pdf"
                                            className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                            onChange={(e) => setOfflineForm({ ...offlineForm, file: e.target.files[0] })}
                                        />
                                    </div>
                                </div>
                                <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                                    <button type="button" onClick={() => setOfflineModalOpen(false)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-xl text-sm">Cancel</button>
                                    <button type="submit" className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 text-sm shadow-sm">Submit Slip</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* VIEW DETAIL MODAL */}
            <AnimatePresence>
                {viewDetailModalOpen && selectedPlanDetail && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden"
                        >
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg">Plan Details</h3>
                                    <p className="text-xs text-slate-500 mt-1">Fee breakdown and terms</p>
                                </div>
                                <button onClick={() => setViewDetailModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors p-2 hover:bg-slate-100 rounded-full">
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <h4 className="text-sm font-semibold text-slate-500 mb-1">Plan Name</h4>
                                    <p className="text-slate-800 font-medium text-lg">{selectedPlanDetail.name || selectedPlanDetail.tuitionClass?.className}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-4 pt-2">
                                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                        <p className="text-xs text-slate-500 mb-1">Billing Type</p>
                                        <p className="text-sm font-semibold text-slate-700">{selectedPlanDetail.type || selectedPlanDetail.feeType || 'Monthly'}</p>
                                    </div>
                                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                                        <p className="text-xs text-slate-500 mb-1">Total Fee Amount</p>
                                        <p className="text-sm font-bold text-indigo-600">{formatLkr(selectedPlanDetail.total || selectedPlanDetail.amount)}</p>
                                    </div>
                                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 col-span-2">
                                        <p className="text-xs text-slate-500 mb-1">Target Class</p>
                                        <p className="text-sm font-semibold text-slate-700">{selectedPlanDetail.classes || 'All matching grades'}</p>
                                    </div>
                                </div>
                                <div className="pt-2">
                                    <div className="flex items-center gap-2 p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl">
                                        <AlertCircle size={16} className="text-indigo-600" />
                                        <p className="text-xs text-indigo-800">Fees must be paid on or before the first week of every term.</p>
                                    </div>
                                </div>
                            </div>
                            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
                                <button onClick={() => setViewDetailModalOpen(false)} className="px-5 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-xl text-sm transition-colors">Close</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
