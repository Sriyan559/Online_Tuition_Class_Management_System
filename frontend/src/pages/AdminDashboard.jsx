import { useState, useEffect } from 'react';
import { Users, DollarSign, GraduationCap, Activity } from 'lucide-react';
import api from '../services/api';

const AdminDashboard = () => {
    const [stats, setStats] = useState({ students: 0, classes: 0, revenue: 0, payments: 0 });
    const [financialSummary, setFinancialSummary] = useState(null);

    useEffect(() => {
        Promise.all([
            api.get('/students').catch(() => ({ data: [] })),
            api.get('/classes').catch(() => ({ data: [] })),
            api.get('/payments/financial-summary').catch(() => ({ data: {} }))
        ]).then(([s, c, f]) => {
            setStats({
                students: (s.data || []).length,
                classes: (c.data || []).length,
                revenue: (f.data?.totalIncome) ?? 0,
                payments: (f.data?.paidCount) ?? 0
            });
            setFinancialSummary(f.data);
        });
    }, []);

    return (
        <div>
            <div className="d-flex justify-between items-center" style={{ marginBottom: '2rem' }}>
                <h1 className="text-xl">Admin dashboard</h1>
            </div>

            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                <div className="card" style={{ padding: '1.5rem' }}>
                    <div className="d-flex items-center" style={{ gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <Users size={24} style={{ color: 'var(--primary-color)' }} />
                        <span className="text-sm text-muted">Total students</span>
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{stats.students}</div>
                </div>
                <div className="card" style={{ padding: '1.5rem' }}>
                    <div className="d-flex items-center" style={{ gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <DollarSign size={24} style={{ color: 'var(--primary-color)' }} />
                        <span className="text-sm text-muted">Revenue</span>
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>${Number(stats.revenue).toFixed(2)}</div>
                </div>
                <div className="card" style={{ padding: '1.5rem' }}>
                    <div className="d-flex items-center" style={{ gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <GraduationCap size={24} style={{ color: 'var(--primary-color)' }} />
                        <span className="text-sm text-muted">Active classes</span>
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{stats.classes}</div>
                </div>
                <div className="card" style={{ padding: '1.5rem' }}>
                    <div className="d-flex items-center" style={{ gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <Activity size={24} style={{ color: 'var(--primary-color)' }} />
                        <span className="text-sm text-muted">Paid transactions</span>
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{stats.payments}</div>
                </div>
            </div>

            <div className="card">
                <h3 className="text-xl" style={{ marginBottom: '1rem' }}>Financial summary</h3>
                {financialSummary ? (
                    <div className="grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                        <div style={{ padding: '1rem', background: 'var(--bg-color)', borderRadius: 'var(--radius)' }}>
                            <div className="text-sm text-muted">Total income</div>
                            <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>${Number(financialSummary.totalIncome || 0).toFixed(2)}</div>
                        </div>
                        <div style={{ padding: '1rem', background: 'var(--bg-color)', borderRadius: 'var(--radius)' }}>
                            <div className="text-sm text-muted">Paid count</div>
                            <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>{financialSummary.paidCount ?? 0}</div>
                        </div>
                        <div style={{ padding: '1rem', background: 'var(--bg-color)', borderRadius: 'var(--radius)' }}>
                            <div className="text-sm text-muted">Pending count</div>
                            <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>{financialSummary.pendingCount ?? 0}</div>
                        </div>
                    </div>
                ) : (
                    <p className="text-muted">Loading...</p>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
