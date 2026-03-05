import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SyncManager from '../common/SyncManager';
import storage from '../../services/storage';

const Navbar = ({ activeTab, onNavigate }) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const [showSyncManager, setShowSyncManager] = useState(false);
    const [syncStatus, setSyncStatus] = useState(null);
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth <= 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Also auto-collapse on mobile, expand on desktop
    useEffect(() => {
        if (isMobile) {
            setIsExpanded(false);
        } else {
            setIsExpanded(true);
        }
    }, [isMobile]);

    useEffect(() => {
        const checkSyncStatus = () => {
            setSyncStatus(storage.getSyncStatus());
        };
        checkSyncStatus();
        const interval = setInterval(checkSyncStatus, 5000);
        return () => clearInterval(interval);
    }, []);

    const tabs = [
        { id: 'dashboard', label: 'Tableau de Bord', icon: '📊', color: '#6366f1' },
        { id: 'teams', label: 'Équipes', icon: '👕', color: '#10b981' },
        { id: 'pools', label: 'Poules', icon: '🔢', color: '#3b82f6' },
        { id: 'schedule', label: 'Planning', icon: '📅', color: '#f59e0b' },
        { id: 'match', label: 'Match', icon: '🏉', color: '#ef4444' },
        { id: 'standings', label: 'Classement', icon: '🏆', color: '#f59e0b' },
        { id: 'phases-finales', label: 'Phases', icon: '🥇', color: '#8b5cf6' },
        { id: 'stats', label: 'Stats', icon: '📈', color: '#14b8a6' },
        { id: 'finance', label: 'Finances', icon: '💰', color: '#1F8A70' },
        { id: 'tickets', label: 'Billets', icon: '🎟️', color: '#f43f5e' },
        { id: 'settings', label: 'Paramètres', icon: '⚙️', color: '#64748b' },
    ];

    const sidebarVariants = {
        expanded: { width: '280px', transition: { duration: 0.4, ease: [0.25, 1, 0.5, 1] } },
        collapsed: { width: '80px', transition: { duration: 0.4, ease: [0.25, 1, 0.5, 1] } }
    };

    const handleNavigate = (id) => {
        onNavigate(id);
        if (isMobile) {
            setIsExpanded(false);
        }
    };

    return (
        <>
            {/* Mobile Overlay */}
            {isMobile && isExpanded && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsExpanded(false)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        zIndex: 1040,
                        backdropFilter: 'blur(4px)',
                    }}
                />
            )}

            <motion.aside
                initial="expanded"
                animate={isExpanded ? 'expanded' : 'collapsed'}
                variants={sidebarVariants}
                style={{
                    position: isMobile ? 'fixed' : 'relative',
                    height: '100vh',
                    background: 'linear-gradient(180deg, #0F2A44 0%, #1a3f5c 100%)',
                    borderRight: '1px solid rgba(255,255,255,0.08)',
                    boxShadow: '4px 0 24px rgba(0, 0, 0, 0.1)',
                    display: 'flex',
                    flexDirection: 'column',
                    zIndex: 1050,
                    overflow: 'hidden',
                }}
            >
                {/* Brand Section */}
                <div
                    style={{
                        padding: '1.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: isExpanded ? 'space-between' : 'center',
                        borderBottom: '1px solid rgba(255,255,255,0.06)',
                    }}
                >
                    <motion.div
                        className="navbar-brand"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1rem',
                            cursor: 'pointer',
                        }}
                        onClick={() => handleNavigate('dashboard')}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <div
                            style={{
                                width: '42px',
                                height: '42px',
                                borderRadius: '14px',
                                background: 'linear-gradient(135deg, #1F8A70 0%, #2bb58a 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.4rem',
                                boxShadow: '0 4px 15px rgba(31, 138, 112, 0.3)',
                                flexShrink: 0,
                            }}
                        >
                            🏉
                        </div>

                        <AnimatePresence>
                            {isExpanded && (
                                <motion.div
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    style={{ display: 'flex', flexDirection: 'column', whiteSpace: 'nowrap' }}
                                >
                                    <h1
                                        style={{
                                            fontFamily: 'var(--font-heading)',
                                            fontSize: '1.1rem',
                                            fontWeight: 800,
                                            color: '#fff',
                                            letterSpacing: '-0.02em',
                                            margin: 0,
                                            lineHeight: 1.2,
                                        }}
                                    >
                                        Rugby Tournoi
                                    </h1>
                                    <span
                                        style={{
                                            fontSize: '0.65rem',
                                            fontWeight: 600,
                                            color: 'rgba(255,255,255,0.5)',
                                            letterSpacing: '0.1em',
                                            textTransform: 'uppercase',
                                        }}
                                    >
                                        Manager Pro
                                    </span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                </div>

                {/* Navigation Links */}
                <nav
                    style={{
                        flex: 1,
                        padding: '1.5rem 1rem',
                        overflowY: 'auto',
                        overflowX: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.5rem',
                        scrollbarWidth: 'none',
                    }}
                >
                    {tabs.map((tab, index) => {
                        const isActive = activeTab === tab.id;
                        return (
                            <motion.button
                                key={tab.id}
                                onClick={() => handleNavigate(tab.id)}
                                type="button"
                                whileHover={{ scale: 1.02, x: 4 }}
                                whileTap={{ scale: 0.98 }}
                                style={{
                                    position: 'relative',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: isExpanded ? 'flex-start' : 'center',
                                    gap: '1rem',
                                    padding: '0.75rem',
                                    borderRadius: '12px',
                                    border: '1px solid transparent',
                                    background: isActive
                                        ? 'rgba(255,255,255,0.08)'
                                        : 'transparent',
                                    color: isActive ? '#fff' : 'rgba(255,255,255,0.6)',
                                    fontSize: '0.9rem',
                                    fontWeight: isActive ? 600 : 500,
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    fontFamily: 'inherit',
                                }}
                            >
                                {isActive && (
                                    <motion.div
                                        layoutId="activeTabIndicator"
                                        style={{
                                            position: 'absolute',
                                            left: 0,
                                            top: '10%',
                                            height: '80%',
                                            width: '4px',
                                            background: '#1F8A70',
                                            borderRadius: '0 4px 4px 0',
                                        }}
                                    />
                                )}
                                <span
                                    style={{
                                        fontSize: '1.25rem',
                                        position: 'relative',
                                        zIndex: 1,
                                        filter: isActive ? `drop-shadow(0 0 8px ${tab.color}40)` : 'none',
                                    }}
                                >
                                    {tab.icon}
                                </span>
                                <AnimatePresence>
                                    {isExpanded && (
                                        <motion.span
                                            initial={{ opacity: 0, width: 0 }}
                                            animate={{ opacity: 1, width: 'auto' }}
                                            exit={{ opacity: 0, width: 0 }}
                                            style={{
                                                position: 'relative',
                                                zIndex: 1,
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {tab.label}
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </motion.button>
                        );
                    })}
                </nav>

                {/* Footer Section (Sync, Collapse) */}
                <div
                    style={{
                        padding: '1.5rem',
                        borderTop: '1px solid rgba(255,255,255,0.06)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1rem',
                        alignItems: isExpanded ? 'stretch' : 'center',
                    }}
                >
                    {/* Sync Button */}
                    <motion.button
                        onClick={() => setShowSyncManager(true)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        style={{
                            position: 'relative',
                            padding: '0.75rem',
                            background: syncStatus?.websocket
                                ? 'rgba(16, 185, 129, 0.15)'
                                : 'rgba(255,255,255,0.05)',
                            borderRadius: '12px',
                            border: syncStatus?.websocket
                                ? '1px solid rgba(16, 185, 129, 0.3)'
                                : '1px solid rgba(255,255,255,0.1)',
                            color: syncStatus?.websocket ? '#10b981' : 'rgba(255,255,255,0.7)',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: isExpanded ? 'flex-start' : 'center',
                            gap: '0.75rem',
                            cursor: 'pointer',
                        }}
                    >
                        <span style={{ fontSize: '1.1rem' }}>🔄</span>
                        <AnimatePresence>
                            {isExpanded && (
                                <motion.span
                                    initial={{ opacity: 0, width: 0 }}
                                    animate={{ opacity: 1, width: 'auto' }}
                                    exit={{ opacity: 0, width: 0 }}
                                    style={{ whiteSpace: 'nowrap' }}
                                >
                                    Synchronisation
                                </motion.span>
                            )}
                        </AnimatePresence>
                        {/* Status indicator dot */}
                        <span
                            style={{
                                position: 'absolute',
                                top: '8px',
                                right: '8px',
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: syncStatus?.broadcastChannel
                                    ? (syncStatus?.websocket ? '#10b981' : '#f59e0b')
                                    : '#ef4444',
                                boxShadow: syncStatus?.broadcastChannel
                                    ? '0 0 8px rgba(16, 185, 129, 0.6)'
                                    : '0 0 8px rgba(239, 68, 68, 0.6)',
                            }}
                        />
                    </motion.button>

                    {/* Collapse Sidebar Button (Desktop only) */}
                    {!isMobile && (
                        <button
                            onClick={() => setIsExpanded(!isExpanded)}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'rgba(255,255,255,0.5)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: '0.5rem',
                                cursor: 'pointer',
                                borderRadius: '8px',
                                transition: 'all 0.2s ease',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.color = '#fff';
                                e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.color = 'rgba(255,255,255,0.5)';
                                e.currentTarget.style.background = 'transparent';
                            }}
                        >
                            {isExpanded ? '◀️ Réduire' : '▶️'}
                        </button>
                    )}
                </div>
            </motion.aside>

            {/* Mobile Expand Button */}
            {isMobile && !isExpanded && (
                <button
                    onClick={() => setIsExpanded(true)}
                    style={{
                        position: 'fixed',
                        bottom: '20px',
                        left: '20px',
                        zIndex: 1045,
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #1F8A70 0%, #2bb58a 100%)',
                        color: 'white',
                        border: 'none',
                        boxShadow: '0 8px 24px rgba(31, 138, 112, 0.4)',
                        fontSize: '1.5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                    }}
                >
                    🏉
                </button>
            )}

            {/* Sync Manager Modal */}
            <SyncManager
                isOpen={showSyncManager}
                onClose={() => setShowSyncManager(false)}
            />
        </>
    );
};

export default Navbar;
