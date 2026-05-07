import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { LogIn, GraduationCap, ArrowLeft, Mail, Lock } from 'lucide-react';
import './Login.css';

const Login = () => {

    const location = useLocation();
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        rememberMe: false
    });
    const [error, setError] = useState('');

    const successMessage = location.state?.registered
        ? 'Account created. Please sign in to access your dashboard.'
        : '';

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({
            ...formData,
            [e.target.name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const response = await api.post('/auth/authenticate', {
                email: formData.email,
                password: formData.password
            });
            if (response.data.token) {
                if (formData.rememberMe) {
                    localStorage.setItem('rememberMe', 'true');
                }

                // Use the auth context login function to ensure state is updated
                // and navigation is handled consistently
                login(response.data);
            }
        } catch (err) {
            setError('Invalid credentials. Please try again.');
            console.error(err);
        }
    };

    return (
        <div className="login-page">
            <div className="login-grid" aria-hidden="true" />
            <Link to="/" className="login-back">
                <ArrowLeft size={18} />
                Back to Home
            </Link>

            {/* Centered login form card */}
            <div className="login-form-center">
                <div className="login-card">
                    <div className="login-brand">
                        <p className="login-url">www.edumanagepro.com</p>
                        <div className="login-logo-wrap">
                            <GraduationCap size={28} strokeWidth={2.5} />
                            <span className="login-brand-name">EduManagePro</span>
                        </div>
                        <p className="login-tagline">Learning made simple</p>
                    </div>

                    <h2 className="login-title">Welcome back</h2>

                    {successMessage && (
                        <div className="login-alert login-alert-success">
                            {successMessage}
                        </div>
                    )}

                    {error && (
                        <div className="login-alert login-alert-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="login-field">
                            <Mail size={20} className="login-field-icon" />
                            <input
                                id="email"
                                type="email"
                                name="email"
                                required
                                className="login-input"
                                placeholder="Enter your email address"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="login-field">
                            <Lock size={20} className="login-field-icon" />
                            <input
                                id="password"
                                type="password"
                                name="password"
                                required
                                className="login-input"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="login-options">
                            <label className="login-remember">
                                <input
                                    type="checkbox"
                                    name="rememberMe"
                                    checked={formData.rememberMe}
                                    onChange={handleChange}
                                />
                                Remember me
                            </label>
                            <Link to="#" className="login-forgot">Forgot password?</Link>
                        </div>

                        <button type="submit" className="login-submit">
                            <LogIn size={18} />
                            Sign in
                        </button>
                    </form>

                    <p className="login-footer">
                        Don&apos;t have an account?{' '}
                        <Link to="/register">Create one</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
