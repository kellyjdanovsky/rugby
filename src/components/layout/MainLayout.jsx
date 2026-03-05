import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './Navbar';

const MainLayout = ({ children, activeTab, onNavigate }) => {
    return (
        <div
            className="main-layout"
            style={{
                height: '100vh',
                display: 'flex',
                flexDirection: 'row',
                background: '#F8FAFC',
                backgroundImage: 'radial-gradient(ellipse at 30% 0%, rgba(99, 102, 241, 0.04) 0%, transparent 50%), radial-gradient(ellipse at 70% 100%, rgba(31, 138, 112, 0.03) 0%, transparent 50%)',
                overflow: 'hidden', // Prevent body scroll
            }}
        >
            <Navbar activeTab={activeTab} onNavigate={onNavigate} />

            {/* Main Content Area */}
            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                height: '100vh',
                overflowY: 'auto',
                position: 'relative',
            }}>
                {/* Header/Greeting Bar */}
                <header style={{
                    padding: '1.5rem 3rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    background: 'rgba(255, 255, 255, 0.6)',
                    backdropFilter: 'blur(12px)',
                    borderBottom: '1px solid rgba(0,0,0,0.05)',
                    position: 'sticky',
                    top: 0,
                    zIndex: 10,
                }}>
                    <div
                        style={{
                            padding: '0.6rem 1.25rem',
                            background: '#fff',
                            borderRadius: '12px',
                            color: '#1e293b',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                            border: '1px solid rgba(0,0,0,0.05)',
                        }}
                    >
                        <span style={{ fontSize: '1.1rem' }}>📆</span>
                        {new Date().toLocaleDateString('fr-FR', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                        }).replace(/^\w/, (c) => c.toUpperCase())}
                    </div>
                </header>

                <AnimatePresence mode="wait">
                    <motion.main
                        key={activeTab}
                        className="main-content"
                        initial={{ opacity: 0, y: 15, scale: 0.99 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -15, scale: 0.99 }}
                        transition={{ duration: 0.3, ease: 'easeOut' }}
                        style={{
                            flex: 1,
                            padding: '2rem 3rem',
                            maxWidth: '1600px',
                            margin: '0 auto',
                            width: '100%',
                        }}
                    >
                        {children}
                    </motion.main>
                </AnimatePresence>

                {/* Premium Footer */}
                <footer
                    style={{
                        background: '#ffffff',
                        borderTop: '1px solid rgba(0,0,0,0.06)',
                        padding: '1.5rem 3rem',
                        marginTop: 'auto',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            maxWidth: '1600px',
                            margin: '0 auto',
                            flexWrap: 'wrap',
                            gap: '1rem',
                        }}
                    >
                        {/* Left - Copyright */}
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1rem',
                            }}
                        >
                            <span
                                style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '10px',
                                    background: 'rgba(31, 138, 112, 0.1)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.1rem',
                                    color: '#1F8A70',
                                }}
                            >
                                🏉
                            </span>
                            <span
                                style={{
                                    color: '#64748b',
                                    fontSize: '0.85rem',
                                    fontWeight: 500,
                                }}
                            >
                                © {new Date().getFullYear()} ARC Tournament Manager
                            </span>
                        </div>

                        {/* Center - Quick Links */}
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '2rem',
                            }}
                        >
                            {['Documentation', 'Support'].map((link) => (
                                <button
                                    key={link}
                                    type="button"
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        color: '#64748b',
                                        fontSize: '0.8.5rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        transition: 'color 0.2s ease',
                                        fontFamily: 'inherit',
                                    }}
                                    onMouseEnter={(e) => e.target.style.color = '#1e293b'}
                                    onMouseLeave={(e) => e.target.style.color = '#64748b'}
                                >
                                    {link}
                                </button>
                            ))}
                        </div>

                        {/* Right - Version & Status */}
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1.25rem',
                            }}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    padding: '0.5rem 1rem',
                                    background: 'rgba(16, 185, 129, 0.1)',
                                    borderRadius: '8px',
                                    border: '1px solid rgba(16, 185, 129, 0.2)',
                                }}
                            >
                                <span
                                    style={{
                                        width: '8px',
                                        height: '8px',
                                        borderRadius: '50%',
                                        background: '#10b981',
                                        boxShadow: '0 0 10px #10b981',
                                        animation: 'pulse 2s infinite',
                                    }}
                                />
                                <span
                                    style={{
                                        color: '#059669',
                                        fontSize: '0.75rem',
                                        fontWeight: 700,
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em',
                                    }}
                                >
                                    En ligne
                                </span>
                            </div>
                            <span
                                style={{
                                    color: '#94a3b8',
                                    fontSize: '0.75rem',
                                    fontWeight: 600,
                                }}
                            >
                                v2.1.0
                            </span>
                        </div>
                    </div>
                </footer>
            </div>

            {/* Pulse animation keyframes */}
            <style>{`
                @keyframes pulse {
                    0%, 100% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.7; transform: scale(1.1); }
                }
            `}</style>
        </div>
    );
};

export default MainLayout;
