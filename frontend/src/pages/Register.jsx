import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { UserPlus, GraduationCap, ArrowLeft, User, Mail, Lock, Users } from 'lucide-react';
import './Register.css';

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        role: 'STUDENT',
        firstName: '',
        lastName: '',
        parentStudentName: '',
        parentStudentId: ''
    });
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await api.post('/auth/register', formData);
            navigate('/login', { state: { registered: true } });
        } catch (err) {
            if (err.response && err.response.data && err.response.data.error) {
                setError(err.response.data.error);
            } else {
                setError('Registration failed. Please try again.');
            }
            console.error(err);
        }
    };

    return (
        <div className="register-page">
            <div className="register-grid" aria-hidden="true" />
            <Link to="/" className="register-back">
                <ArrowLeft size={18} />
                Back to Home
            </Link>

            <div className="register-wrapper">
                <section className="register-form-section">
                    <div className="register-card">
                        <div className="register-brand">
                            <p className="register-url">www.edumanagepro.com</p>
                            <div className="register-logo-wrap">
                                <GraduationCap size={28} strokeWidth={2.5} />
                                <span className="register-brand-name">EduManagePro</span>
                            </div>
                            <p className="register-tagline">Learning made simple</p>
                        </div>

                        <h2 className="register-title">Create your account</h2>

                        {error && (
                            <div className="register-alert">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="register-form">
                            <div className="register-row">
                                <div className="register-field">
                                    <User size={20} className="register-field-icon" />
                                    <input
                                        id="firstName"
                                        type="text"
                                        name="firstName"
                                        required
                                        className="register-input"
                                        placeholder="First name"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="register-field">
                                    <User size={20} className="register-field-icon" />
                                    <input
                                        id="lastName"
                                        type="text"
                                        name="lastName"
                                        required
                                        className="register-input"
                                        placeholder="Last name"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="register-field">
                                <Mail size={20} className="register-field-icon" />
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    className="register-input"
                                    placeholder="Enter your email address"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="register-field">
                                <Lock size={20} className="register-field-icon" />
                                <input
                                    id="password"
                                    type="password"
                                    name="password"
                                    required
                                    className="register-input"
                                    placeholder="Create a password"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="register-field">
                                <Users size={20} className="register-field-icon" />
                                <select
                                    id="role"
                                    name="role"
                                    value={formData.role}
                                    onChange={handleChange}
                                    className="register-select"
                                >
                                    <option value="STUDENT">Student</option>
                                    <option value="TEACHER">Teacher</option>
                                    <option value="PARENT">Parent</option>
                                    <option value="ADMIN">Admin</option>
                                </select>
                            </div>

                            {formData.role === 'PARENT' && (
                                <>
                                    <div className="register-row">
                                        <div className="register-field">
                                            <User size={20} className="register-field-icon" />
                                            <input
                                                type="text"
                                                name="parentStudentName"
                                                required
                                                className="register-input"
                                                placeholder="Student name"
                                                value={formData.parentStudentName}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div className="register-field">
                                            <Users size={20} className="register-field-icon" />
                                            <input
                                                type="number"
                                                name="parentStudentId"
                                                required
                                                className="register-input"
                                                placeholder="Student ID"
                                                value={formData.parentStudentId}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                </>
                            )}

                            <button type="submit" className="register-submit">
                                <UserPlus size={18} />
                                Create account
                            </button>
                        </form>

                        <p className="register-footer">
                            Already have an account?{' '}
                            <Link to="/login">Sign in</Link>
                        </p>
                    </div>
                </section>

                <section className="register-illustration">
                    <div className="register-img-wrap">
                        <img
                            src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&q=80"
                            alt="Students learning together"
                        />
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Register;
