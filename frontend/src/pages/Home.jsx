import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Phone, Rocket, Play, ShieldCheck, Users, Trophy, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import './Home.css';

const Home = () => {
    const [imageError, setImageError] = useState(false);
    const promoCards = [
        {
            icon: ShieldCheck,
            title: 'Trusted Learning Platform',
            text: 'Secure student records, role-based access, and reliable digital classrooms.'
        },
        {
            icon: Users,
            title: 'Expert Tutors & Mentors',
            text: 'Qualified instructors deliver practical lessons with personalized feedback.'
        },
        {
            icon: Trophy,
            title: 'Proven Academic Results',
            text: 'Track performance trends and improve outcomes with smart analytics.'
        }
    ];

    return (
        <div className="home-container">
            {/* Header - EDUS style */}
            <header className="home-header">
                <Link to="/" className="header-logo">
                    <span className="logo-icon"><GraduationCap size={28} strokeWidth={2.5} /></span>
                    <div className="logo-text">
                        <span className="logo-name">EduManagePro</span>
                        <span className="logo-tagline">learning made simple</span>
                    </div>
                </Link>

                <nav className="header-nav">
                    <Link to="/" className="nav-item nav-active">
                        <span className="nav-num">01</span> Home
                    </Link>
                    <Link to="/classes-public" className="nav-item">
                        <span className="nav-num">02</span> Classes
                    </Link>
                    <Link to="/learning-suite" className="nav-item">
                        <span className="nav-num">03</span> Learning Suite
                    </Link>
                    <Link to="/blogs" className="nav-item">
                        <span className="nav-num">04</span> Blogs
                    </Link>
                    <Link to="/contact" className="nav-item">
                        <span className="nav-num">05</span> Contact
                    </Link>
                    <Link to="/register" className="nav-item">
                        <span className="nav-num">06</span> Register
                    </Link>
                    <Link to="/login" className="nav-item">
                        <span className="nav-num">07</span> Login
                    </Link>
                </nav>

                <div className="header-inquiries">
                    <span className="inquiries-label">Inquiries</span>
                    <a href="tel:+94742577460" className="inquiries-phone">
                        <Phone size={16} />
                        +94 742577460
                    </a>
                </div>
            </header>

            {/* Hero Section - two column with image + content blob */}
            <section className="hero-section">
                {/* Background patterns */}
                <div className="hero-bg-pattern hero-dots"></div>
                <div className="hero-bg-pattern hero-waves"></div>
                <div className="hero-bg-glow hero-glow-1"></div>
                <div className="hero-bg-glow hero-glow-2"></div>
                <div className="hero-bg-glow hero-glow-3"></div>
                <div className="hero-grid-overlay"></div>

                {/* Left: Student/visual area */}
                <motion.div
                    className="hero-visual"
                    initial={{ opacity: 0, x: -40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                >
                    <div className="hero-image-wrap">
                        {!imageError ? (
                            <img
                                src="https://assets-v2.lottiefiles.com/a/06190798-1177-11ee-ac24-3f57ec236ddb/wyiqMP8Cgi.gif"
                                alt="Student learning"
                                className="hero-image"
                                onError={() => setImageError(true)}
                            />
                        ) : (
                            <div className="hero-image-fallback">
                                <GraduationCap size={64} />
                            </div>
                        )}
                        <div className="hero-image-blob"></div>
                        <motion.div
                            className="hero-floating-card floating-card-top"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6, duration: 0.5 }}
                        >
                            <Sparkles size={16} />
                            Live classes every day
                        </motion.div>
                        <motion.div
                            className="hero-floating-card floating-card-bottom"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8, duration: 0.5 }}
                        >
                            <Users size={16} />
                            1,200+ active learners
                        </motion.div>
                    </div>
                </motion.div>

                {/* Right: Content on gradient blob */}
                <motion.div
                    className="hero-content-wrap"
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7, ease: 'easeOut', delay: 0.15 }}
                >
                    <div className="hero-blob shimmer-card">
                        <p className="hero-label">• EduManage Pro Online Tuition •</p>
                        <h1 className="hero-title">
                            Experience The Future Of Quality Online Learning!
                        </h1>
                        <p className="hero-desc">
                            Top-notch online tutoring from qualified tutors at the comfort of your home!
                        </p>
                        <Link to="/register" className="hero-cta">
                            <span>Join Now</span>
                            <Rocket size={18} />
                        </Link>
                        <button type="button" className="hero-play" aria-label="Watch video">
                            <Play size={24} fill="currentColor" />
                        </button>
                    </div>
                </motion.div>
            </section>

            <section className="promo-section">
                <div className="promo-inner">
                    {promoCards.map((card, idx) => (
                        <motion.article
                            key={card.title}
                            className="promo-card"
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.25 + idx * 0.15, duration: 0.5 }}
                        >
                            <span className="promo-icon">
                                <card.icon size={20} />
                            </span>
                            <h3>{card.title}</h3>
                            <p>{card.text}</p>
                        </motion.article>
                    ))}
                </div>
            </section>

            <section className="showcase-banner">
                <div className="showcase-overlay"></div>
                <div className="showcase-content">
                    <p className="showcase-kicker">Creative Learning Experience</p>
                    <h2>Learn Smarter With Visual Lessons, Live Guidance, and Daily Progress</h2>
                    <p>
                        A modern online learning space built for focused students, supportive parents, and inspiring teachers.
                    </p>
                    <div className="showcase-actions">
                        <Link to="/register" className="showcase-btn-primary">Start Learning</Link>
                        <Link to="/login" className="showcase-btn-ghost">Open Dashboard</Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
