import { useState, useEffect } from 'react';
import { CreditCard, FileText, TrendingUp, Plus, Download } from 'lucide-react';
import api from '../services/api';

const Payments = () => {
    const [feeStructures, setFeeStructures] = useState([]);
    const [payments, setPayments] = useState([]);
    const [financialSummary, setFinancialSummary] = useState(null);
    const [selectedStudent, setSelectedStudent] = useState('');
    const [outstanding, setOutstanding] = useState(null);
    const [classes, setClasses] = useState([]);
    const [students, setStudents] = useState([]);
    const [showFeeModal, setShowFeeModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [feeForm, setFeeForm] = useState({ tuitionClass: null, termLabel: '', feeType: 'MONTHLY', amount: '', dueDate: '' });
    const [paymentForm, setPaymentForm] = useState({ student: null, tuitionClass: null, amount: '', paymentDate: new Date().toISOString().slice(0, 10), paymentMethod: 'ONLINE', billingMonth: '' });

    useEffect(() => {
        api.get('/payments/fee-structures').then(r => setFeeStructures(r.data || [])).catch(console.error);
        api.get('/payments/financial-summary').then(r => setFinancialSummary(r.data)).catch(console.error);
        api.get('/classes').then(r => setClasses(r.data)).catch(console.error);
        api.get('/students').then(r => setStudents(r.data || [])).catch(console.error);
    }, []);

    useEffect(() => {
        if (selectedStudent) {
            api.get(`/payments/outstanding/student/${selectedStudent}`).then(r => setOutstanding(r.data)).catch(console.error);
            api.get(`/payments/student/${selectedStudent}`).then(r => setPayments(r.data || [])).catch(console.error);
        } else {
            queueMicrotask(() => {
                setOutstanding(null);
                setPayments([]);
            });
        }
    }, [selectedStudent]);

    const handleCreateFeeStructure = async (e) => {
        e.preventDefault();
        try {
            await api.post('/payments/fee-structures', {
                tuitionClass: feeForm.tuitionClass ? { id: feeForm.tuitionClass } : null,
                termLabel: feeForm.termLabel,
                feeType: feeForm.feeType,
                amount: +feeForm.amount,
                dueDate: feeForm.dueDate || null
            });
            setShowFeeModal(false);
            setFeeForm({ tuitionClass: null, termLabel: '', feeType: 'MONTHLY', amount: '', dueDate: '' });
            api.get('/payments/fee-structures').then(r => setFeeStructures(r.data || []));
        } catch (err) { console.error(err); }
    };

    const handleProcessPayment = async (e) => {
        e.preventDefault();
        try {
            await api.post('/payments', {
                student: paymentForm.student ? { id: paymentForm.student } : null,
                tuitionClass: paymentForm.tuitionClass ? { id: paymentForm.tuitionClass } : null,
                amount: +paymentForm.amount,
                paymentDate: paymentForm.paymentDate,
                paymentMethod: paymentForm.paymentMethod,
                billingMonth: paymentForm.billingMonth,
                status: 'PAID'
            });
            setShowPaymentModal(false);
            setPaymentForm({ student: null, tuitionClass: null, amount: '', paymentDate: new Date().toISOString().slice(0, 10), paymentMethod: 'ONLINE', billingMonth: '' });
            if (selectedStudent) api.get(`/payments/outstanding/student/${selectedStudent}`).then(r => setOutstanding(r.data));
            api.get('/payments/financial-summary').then(r => setFinancialSummary(r.data));
        } catch (err) { console.error(err); }
    };

    const handleExportMonthlyReport = () => {
        if (!financialSummary) {
            alert("No financial data to export");
            return;
        }

        // Basic CSV Export
        const csvContent = "data:text/csv;charset=utf-8,"
            + "Total Income,Paid Count,Pending Count\n"
            + `${financialSummary.totalIncome || 0},${financialSummary.paidCount ?? 0},${financialSummary.pendingCount ?? 0}`;

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `monthly_report_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link); // Required for FF
        link.click();
        document.body.removeChild(link);
    };

    const getStudentName = (s) => s ? `${s.firstName || ''} ${s.lastName || ''}`.trim() || `#${s.id}` : '—';

    return (
        <div>
            <div className="d-flex justify-between items-center" style={{ marginBottom: '2rem' }}>
                <h1 className="text-xl">Fee, billing & financial control</h1>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn" style={{ background: 'white', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center' }} onClick={handleExportMonthlyReport}>
                        <Download size={18} style={{ marginRight: '0.5rem' }} /> Export Monthly Report
                    </button>
                    <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center' }} onClick={() => setShowPaymentModal(true)}>
                        <Plus size={18} style={{ marginRight: '0.5rem' }} /> Record Payment
                    </button>
                    <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center' }} onClick={() => setShowFeeModal(true)}>
                        <Plus size={18} style={{ marginRight: '0.5rem' }} /> Fee structure
                    </button>
                </div>
            </div>

            {financialSummary && (
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <h3 className="text-xl" style={{ marginBottom: '1rem' }}>Financial summary</h3>
                    <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                        <div style={{ padding: '1rem', background: 'var(--bg-color)', borderRadius: 'var(--radius)' }}>
                            <div className="text-sm text-muted">Total income</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 600 }}>${Number(financialSummary.totalIncome || 0).toFixed(2)}</div>
                        </div>
                        <div style={{ padding: '1rem', background: 'var(--bg-color)', borderRadius: 'var(--radius)' }}>
                            <div className="text-sm text-muted">Paid count</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 600 }}>{financialSummary.paidCount ?? 0}</div>
                        </div>
                        <div style={{ padding: '1rem', background: 'var(--bg-color)', borderRadius: 'var(--radius)' }}>
                            <div className="text-sm text-muted">Pending count</div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 600 }}>{financialSummary.pendingCount ?? 0}</div>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="card">
                    <h3 className="text-xl" style={{ marginBottom: '1rem' }}>Fee structures</h3>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {feeStructures.map(f => (
                            <li key={f.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
                                {f.tuitionClass?.className || 'Global'} — {f.termLabel} — {f.feeType} — ${Number(f.amount || 0).toFixed(2)}
                            </li>
                        ))}
                        {feeStructures.length === 0 && <li className="text-muted">No fee structures.</li>}
                    </ul>
                </div>
                <div className="card">
                    <h3 className="text-xl" style={{ marginBottom: '1rem' }}>Student outstanding & payments</h3>
                    <select className="input" value={selectedStudent} onChange={e => setSelectedStudent(e.target.value)} style={{ marginBottom: '1rem' }}>
                        <option value="">— Select student —</option>
                        {students.map(s => <option key={s.id} value={s.id}>{getStudentName(s)}</option>)}
                    </select>
                    {outstanding && (
                        <div style={{ marginBottom: '1rem', padding: '1rem', background: '#fef2f2', borderRadius: 'var(--radius)' }}>
                            <strong>Outstanding:</strong> ${Number(outstanding.outstandingAmount || 0).toFixed(2)}
                        </div>
                    )}
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                        {payments.slice(0, 10).map(p => (
                            <li key={p.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
                                ${Number(p.amount || 0).toFixed(2)} — {p.status} — {p.receiptNumber || '—'} — {p.paymentDate}
                            </li>
                        ))}
                        {payments.length === 0 && selectedStudent && <li className="text-muted">No payments.</li>}
                    </ul>
                </div>
            </div>

            {showFeeModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card" style={{ width: '420px' }}>
                        <h2 className="text-xl" style={{ marginBottom: '1rem' }}>Add fee structure</h2>
                        <form onSubmit={handleCreateFeeStructure} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <select className="input" value={feeForm.tuitionClass || ''} onChange={e => setFeeForm({ ...feeForm, tuitionClass: e.target.value ? +e.target.value : null })}>
                                <option value="">All classes</option>
                                {classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
                            </select>
                            <input type="text" className="input" placeholder="Term label (e.g. Jan 2026)" value={feeForm.termLabel} onChange={e => setFeeForm({ ...feeForm, termLabel: e.target.value })} required />
                            <select className="input" value={feeForm.feeType} onChange={e => setFeeForm({ ...feeForm, feeType: e.target.value })}>
                                <option value="MONTHLY">Monthly</option>
                                <option value="TERM">Term</option>
                            </select>
                            <input type="number" className="input" placeholder="Amount" step="0.01" value={feeForm.amount} onChange={e => setFeeForm({ ...feeForm, amount: e.target.value })} required />
                            <input type="date" className="input" value={feeForm.dueDate} onChange={e => setFeeForm({ ...feeForm, dueDate: e.target.value })} />
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save</button>
                                <button type="button" className="btn" style={{ flex: 1, background: 'var(--border-color)' }} onClick={() => setShowFeeModal(false)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showPaymentModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card" style={{ width: '420px' }}>
                        <h2 className="text-xl" style={{ marginBottom: '1rem' }}>Record payment</h2>
                        <form onSubmit={handleProcessPayment} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <select className="input" value={paymentForm.student || ''} onChange={e => setPaymentForm({ ...paymentForm, student: e.target.value ? +e.target.value : null })} required>
                                <option value="">Select student</option>
                                {students.map(s => <option key={s.id} value={s.id}>{getStudentName(s)}</option>)}
                            </select>
                            <select className="input" value={paymentForm.tuitionClass || ''} onChange={e => setPaymentForm({ ...paymentForm, tuitionClass: e.target.value ? +e.target.value : null })}>
                                <option value="">Select class</option>
                                {classes.map(c => <option key={c.id} value={c.id}>{c.className}</option>)}
                            </select>
                            <input type="number" className="input" placeholder="Amount" step="0.01" value={paymentForm.amount} onChange={e => setPaymentForm({ ...paymentForm, amount: e.target.value })} required />
                            <input type="date" className="input" value={paymentForm.paymentDate} onChange={e => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })} />
                            <input type="text" className="input" placeholder="Billing month (e.g. Jan 2026)" value={paymentForm.billingMonth} onChange={e => setPaymentForm({ ...paymentForm, billingMonth: e.target.value })} />
                            <select className="input" value={paymentForm.paymentMethod} onChange={e => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}>
                                <option value="ONLINE">Online</option>
                                <option value="OFFLINE">Offline</option>
                                <option value="CASH">Cash</option>
                                <option value="CARD">Card</option>
                            </select>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Record</button>
                                <button type="button" className="btn" style={{ flex: 1, background: 'var(--border-color)' }} onClick={() => setShowPaymentModal(false)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Payments;
