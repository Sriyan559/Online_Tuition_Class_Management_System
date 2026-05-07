/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from 'react';
import { Plus, Search, Trash2, Edit } from 'lucide-react';
import api from '../services/api';

const Students = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        grade: '',
        status: 'Active',
        email: '',
        password: 'password123' // Default password for now
    });

    const fetchStudents = async () => {
        try {
            const response = await api.get('/students');
            setStudents(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching students:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/students', formData);
            setShowModal(false);
            fetchStudents(); // Refresh list
            setFormData({ firstName: '', lastName: '', grade: '', status: 'Active', email: '', password: 'password123' });
        } catch (error) {
            console.error('Error creating student:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this student?')) {
            try {
                await api.delete(`/students/${id}`);
                fetchStudents();
            } catch (error) {
                console.error('Error deleting student:', error);
            }
        }
    };

    const handleEdit = (student) => {
        setFormData(student);
        setShowModal(true);
    };

    const handleEnroll = async (studentId) => {
        const classId = window.prompt("Enter Class ID to enroll:");
        if (classId) {
            try {
                await api.post('/enrollments', { studentId, classId: parseInt(classId, 10) });
                alert('Student enrolled successfully!');
            } catch (error) {
                console.error('Enrollment failed:', error);
                alert('Enrollment failed. Check ID.');
            }
        }
    };

    const handleVerify = async (id) => {
        try {
            await api.patch(`/students/${id}/verify`);
            fetchStudents();
        } catch (error) {
            console.error('Verify failed:', error);
        }
    };

    const [academicHistory, setAcademicHistory] = useState(null);
    const showAcademicHistory = async (id) => {
        try {
            const res = await api.get(`/students/${id}/academic-history`);
            setAcademicHistory({ studentId: id, list: res.data });
        } catch (error) {
            console.error(error);
            setAcademicHistory(null);
        }
    };

    return (
        <div>
            <div className="d-flex justify-between items-center" style={{ marginBottom: '2rem' }}>
                <h1 className="text-2xl font-bold" style={{ color: '#1e293b' }}>Student Management</h1>
                <button 
                    onClick={() => {
                        setFormData({ firstName: '', lastName: '', grade: '', status: 'Active', email: '', password: 'password123' });
                        setShowModal(true);
                    }}
                    style={{
                        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                        color: 'white',
                        padding: '0.75rem 1.75rem',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        boxShadow: '0 4px 15px rgba(79, 70, 229, 0.3)',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '1rem',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        letterSpacing: '0.3px'
                    }}
                    onMouseEnter={(e) => { 
                        e.currentTarget.style.transform = 'translateY(-2px)'; 
                        e.currentTarget.style.boxShadow = '0 8px 25px rgba(79, 70, 229, 0.4)'; 
                    }}
                    onMouseLeave={(e) => { 
                        e.currentTarget.style.transform = 'translateY(0)'; 
                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(79, 70, 229, 0.3)'; 
                    }}
                >
                    <Plus size={20} />
                    <span>Add Student</span>
                </button>
            </div>

            {/* Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(15, 23, 42, 0.6)', 
                    backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
                    animation: 'fadeIn 0.3s ease'
                }}>
                    <div style={{ 
                        width: '550px', 
                        maxHeight: '90vh', 
                        overflowY: 'auto',
                        background: 'white',
                        borderRadius: '20px',
                        padding: '2rem',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.3)',
                        border: '1px solid rgba(255, 255, 255, 0.2)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>Create Student Profile</h2>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', transition: 'color 0.2s', fontSize: '1.2rem' }} onMouseEnter={e => e.currentTarget.style.color = '#0f172a'} onMouseLeave={e => e.currentTarget.style.color = '#64748b'}>
                                ✕
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#475569', marginBottom: '0.5rem' }}>First Name</label>
                                    <input type="text" name="firstName" placeholder="First Name" style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#f8fafc', transition: 'all 0.2s', outline: 'none', color: '#1e293b' }} onFocus={e => {e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.background = 'white'; e.currentTarget.style.boxShadow = '0 0 0 4px rgba(99, 102, 241, 0.1)'}} onBlur={e => {e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.boxShadow = 'none'}} required value={formData.firstName} onChange={handleInputChange} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#475569', marginBottom: '0.5rem' }}>Last Name</label>
                                    <input type="text" name="lastName" placeholder="Last Name" style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#f8fafc', transition: 'all 0.2s', outline: 'none', color: '#1e293b' }} onFocus={e => {e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.background = 'white'; e.currentTarget.style.boxShadow = '0 0 0 4px rgba(99, 102, 241, 0.1)'}} onBlur={e => {e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.boxShadow = 'none'}} required value={formData.lastName} onChange={handleInputChange} />
                                </div>
                            </div>
                            
                            <div>
                                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#475569', marginBottom: '0.5rem' }}>Email Address</label>
                                <input type="email" name="email" placeholder="student@example.com" style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#f8fafc', transition: 'all 0.2s', outline: 'none', color: '#1e293b' }} onFocus={e => {e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.background = 'white'; e.currentTarget.style.boxShadow = '0 0 0 4px rgba(99, 102, 241, 0.1)'}} onBlur={e => {e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.boxShadow = 'none'}} required value={formData.email} onChange={handleInputChange} />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#475569', marginBottom: '0.5rem' }}>Grade Level</label>
                                    <input type="text" name="grade" placeholder="e.g. 10" style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#f8fafc', transition: 'all 0.2s', outline: 'none', color: '#1e293b' }} onFocus={e => {e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.background = 'white'; e.currentTarget.style.boxShadow = '0 0 0 4px rgba(99, 102, 241, 0.1)'}} onBlur={e => {e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.boxShadow = 'none'}} required value={formData.grade} onChange={handleInputChange} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#475569', marginBottom: '0.5rem' }}>Enrollment Status</label>
                                    <select name="status" style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#f8fafc', transition: 'all 0.2s', outline: 'none', cursor: 'pointer', appearance: 'auto', color: '#1e293b' }} onFocus={e => {e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.background = 'white'; e.currentTarget.style.boxShadow = '0 0 0 4px rgba(99, 102, 241, 0.1)'}} onBlur={e => {e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.boxShadow = 'none'}} value={formData.status} onChange={handleInputChange}>
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                        <option value="Suspended">Suspended</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #f1f5f9' }}>
                                <button type="button" style={{ flex: 1, background: '#f8fafc', color: '#475569', padding: '0.875rem', borderRadius: '10px', border: '1px solid #e2e8f0', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'} onMouseLeave={e => e.currentTarget.style.background = '#f8fafc'} onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" style={{ flex: 2, background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', color: 'white', padding: '0.875rem', borderRadius: '10px', border: 'none', fontWeight: '600', cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', boxShadow: '0 4px 15px rgba(79, 70, 229, 0.3)' }} onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 20px rgba(79, 70, 229, 0.4)'; e.currentTarget.style.transform = 'translateY(-1px)'; }} onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 4px 15px rgba(79, 70, 229, 0.3)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                                    Save Student Profile
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="card">
                <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        <input type="text" className="input" placeholder="Search students..." style={{ paddingLeft: '2.5rem' }} />
                    </div>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                            <th className="p-4 text-sm text-muted">ID</th>
                            <th className="p-4 text-sm text-muted">Name</th>
                            <th className="p-4 text-sm text-muted">Email</th>
                            <th className="p-4 text-sm text-muted">Grade</th>
                            <th className="p-4 text-sm text-muted">Status</th>
                            <th className="p-4 text-sm text-muted">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="6" className="p-4 text-center">Loading...</td></tr>
                        ) : students.length === 0 ? (
                            <tr><td colSpan="6" className="p-4 text-center">No students found.</td></tr>
                        ) : (
                            students.map(student => (
                                <tr key={student.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td className="p-4">#{student.id}</td>
                                    <td className="p-4" style={{ fontWeight: 500 }}>{student.firstName} {student.lastName}</td>
                                    <td className="p-4">{student.email}</td>
                                    <td className="p-4">{student.grade || 'N/A'}</td>
                                    <td className="p-4">
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '9999px',
                                            fontSize: '0.75rem',
                                            background: student.status === 'Active' ? '#dcfce7' : '#fee2e2',
                                            color: student.status === 'Active' ? '#166534' : '#991b1b'
                                        }}>
                                            {student.status || 'Active'}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <button className="text-sm text-muted" style={{ marginRight: '0.5rem' }} onClick={() => handleEdit(student)} title="Edit"><Edit size={16} /></button>
                                        <button className="text-sm" style={{ marginRight: '0.5rem', color: 'var(--primary-color)' }} onClick={() => handleEnroll(student.id)}>Enroll</button>
                                        {student.verified ? <span className="text-sm text-muted">Verified</span> : <button className="text-sm" style={{ marginRight: '0.5rem', color: '#059669' }} onClick={() => handleVerify(student.id)}>Verify</button>}
                                        <button className="text-sm" style={{ marginRight: '0.5rem', color: 'var(--primary-color)' }} onClick={() => showAcademicHistory(student.id)}>History</button>
                                        <button className="text-sm text-red-600" onClick={() => handleDelete(student.id)}><Trash2 size={16} /></button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {academicHistory && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setAcademicHistory(null)}>
                    <div className="card" style={{ width: '480px', maxHeight: '80vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                        <h2 className="text-xl" style={{ marginBottom: '1rem' }}>Academic history (Student #{academicHistory.studentId})</h2>
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            {(academicHistory.list || []).map(e => (
                                <li key={e.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
                                    Class #{e.tuitionClass?.id} — {e.status} — {e.enrollmentDate}
                                </li>
                            ))}
                            {(!academicHistory.list || academicHistory.list.length === 0) && <li className="text-muted">No history.</li>}
                        </ul>
                        <button type="button" className="btn" style={{ marginTop: '1rem', background: 'var(--border-color)' }} onClick={() => setAcademicHistory(null)}>Close</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Students;
