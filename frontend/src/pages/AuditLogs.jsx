import { useState, useEffect } from 'react';
import { FileText } from 'lucide-react';
import api from '../services/api';

const AuditLogs = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const res = await api.get('/audit-logs?limit=100');
                setLogs(res.data);
            } catch (e) {
                console.error(e);
            }
            setLoading(false);
        };

        fetchLogs();
    }, []);

    return (
        <div>
            <div className="d-flex justify-between items-center" style={{ marginBottom: '2rem' }}>
                <h1 className="text-xl">Audit logs & system governance</h1>
            </div>

            <div className="card">
                <p className="text-muted" style={{ marginBottom: '1rem' }}>Activity logs for security and traceability.</p>
                {loading ? <p className="text-muted">Loading...</p> : (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                                <th className="p-4 text-sm text-muted">Time</th>
                                <th className="p-4 text-sm text-muted">User</th>
                                <th className="p-4 text-sm text-muted">Action</th>
                                <th className="p-4 text-sm text-muted">Entity</th>
                                <th className="p-4 text-sm text-muted">Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map(l => (
                                <tr key={l.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td className="p-4 text-sm">{l.createdAt ? new Date(l.createdAt).toLocaleString() : '—'}</td>
                                    <td className="p-4">{l.user?.email ?? l.user?.id ?? '—'}</td>
                                    <td className="p-4">{l.action}</td>
                                    <td className="p-4">{l.entityType} {l.entityId ? `#${l.entityId}` : ''}</td>
                                    <td className="p-4 text-sm text-muted" style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.details || '—'}</td>
                                </tr>
                            ))}
                            {logs.length === 0 && <tr><td colSpan={5} className="p-4 text-muted">No audit logs yet.</td></tr>}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default AuditLogs;
