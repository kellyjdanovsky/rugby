import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import storage from '../../services/storage';
import tournamentLogo from '../../assets/logo_tournoi.jpg';

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.1
        }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

const Dashboard = ({ onNavigate }) => {
    const [stats, setStats] = useState({
        teams: 0,
        pools: 0,
        matches: 0,
        matchesPlayed: 0
    });
    const [nextMatch, setNextMatch] = useState(null);
    const [recentMatches, setRecentMatches] = useState([]);

    useEffect(() => {
        const teams = storage.getTeams() || [];
        const pools = storage.getPools() || {};
        const matches = storage.getMatches() || [];

        const played = matches.filter(m => m.status === 'finished').length;
        const upcoming = matches.filter(m => m.status !== 'finished');
        const recent = matches.filter(m => m.status === 'finished').slice(-3).reverse();

        setStats({
            teams: teams.length,
            pools: Object.keys(pools).length,
            matches: matches.length,
            matchesPlayed: played
        });

        if (upcoming.length > 0) {
            setNextMatch(upcoming[0]);
        }
        setRecentMatches(recent);
    }, []);

    const progressPercent = stats.matches > 0 ? Math.round((stats.matchesPlayed / stats.matches) * 100) : 0;

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '2rem'
            }}
        >
            {/* Hero Banner - Ultra Premium Design */}
            <motion.div
                variants={itemVariants}
                style={{
                    padding: '3.5rem 2.5rem',
                    borderRadius: '24px',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    position: 'relative',
                    overflow: 'hidden',
                    background: 'linear-gradient(135deg, #0F2A44 0%, #1a3f5c 100%)',
                    boxShadow: '0 20px 40px rgba(15, 42, 68, 0.25)',
                    border: '1px solid rgba(255,255,255,0.08)'
                }}
            >
                {/* Decorative Elements */}
                <div style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0,
                    height: '4px',
                    background: 'linear-gradient(90deg, #1F8A70, #ffd700, #1F8A70)',
                }} />

                {/* Abstract light burst overlay */}
                <div style={{
                    position: 'absolute',
                    top: '-50%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '100%',
                    height: '200%',
                    background: 'radial-gradient(circle at center, rgba(31, 138, 112, 0.15) 0%, transparent 60%)',
                    pointerEvents: 'none',
                }} />

                <motion.div
                    whileHover={{ scale: 1.05, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 400, damping: 10 }}
                    style={{
                        marginBottom: '1.5rem',
                        padding: '6px',
                        background: 'linear-gradient(135deg, rgba(255,215,0,0.8), rgba(255,215,0,0.2))',
                        borderRadius: '50%',
                        boxShadow: '0 10px 30px rgba(255,215,0,0.2)'
                    }}
                >
                    <img
                        src={tournamentLogo}
                        style={{
                            width: '90px',
                            height: '90px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            background: '#fff',
                        }}
                        alt="Logo"
                    />
                </motion.div>

                <h1 style={{
                    fontSize: 'clamp(2rem, 5vw, 3rem)',
                    marginBottom: '0.5rem',
                    fontFamily: 'Outfit, var(--font-heading)',
                    fontWeight: 900,
                    letterSpacing: '-0.02em',
                    background: 'linear-gradient(to right, #ffffff, #ffd700)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    textTransform: 'uppercase',
                    position: 'relative',
                    zIndex: 1
                }}>
                    25ème Anniversaire
                </h1>

                <p style={{
                    fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)',
                    color: '#fff',
                    fontWeight: 700,
                    letterSpacing: '0.15em',
                    marginBottom: '0.75rem',
                    position: 'relative',
                    zIndex: 1
                }}>
                    ANTSIRABE RUGBY CLUB
                </p>

                <div style={{
                    padding: '0.5rem 1.5rem',
                    background: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '50px',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    position: 'relative',
                    zIndex: 1
                }}>
                    <p style={{
                        fontSize: '0.85rem',
                        color: '#ffd700',
                        fontWeight: 600,
                        letterSpacing: '0.25em',
                        textTransform: 'uppercase',
                        margin: 0
                    }}>
                        Loyauté • Amour • Respect • Discipline
                    </p>
                </div>

                {/* Tournament Progress */}
                <div style={{ width: '100%', maxWidth: '450px', marginTop: '2.5rem', position: 'relative', zIndex: 1 }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '0.75rem',
                        fontSize: '0.9rem',
                        color: 'rgba(255,255,255,0.8)',
                        fontWeight: 600,
                    }}>
                        <span>Progression du Tournoi</span>
                        <span style={{ color: '#ffd700', fontWeight: 800 }}>{progressPercent}%</span>
                    </div>
                    <div style={{
                        background: 'rgba(0,0,0,0.3)',
                        height: '10px',
                        borderRadius: '50px',
                        overflow: 'hidden',
                        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.5)'
                    }}>
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
                            style={{
                                height: '100%',
                                background: 'linear-gradient(90deg, #1F8A70, #ffd700)',
                                borderRadius: '50px',
                                boxShadow: '0 0 10px rgba(255, 215, 0, 0.5)'
                            }}
                        />
                    </div>
                </div>
            </motion.div>

            {/* Stats Cards - Bento Grid */}
            <motion.div
                variants={itemVariants}
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                    gap: '1.5rem',
                }}
            >
                {/* Teams Card */}
                <motion.div
                    whileHover={{ y: -5, boxShadow: '0 15px 30px rgba(16, 185, 129, 0.15)' }}
                    onClick={() => onNavigate('teams')}
                    style={{
                        cursor: 'pointer',
                        background: '#ffffff',
                        padding: '1.75rem',
                        borderRadius: '20px',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.04)',
                        border: '1px solid rgba(0,0,0,0.03)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        height: '160px',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                >
                    <div style={{ position: 'absolute', right: '-20px', top: '-20px', fontSize: '10rem', opacity: 0.03, zIndex: 0 }}>👕</div>
                    <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ padding: '12px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '16px', color: '#10b981', fontSize: '1.5rem', display: 'flex' }}>
                            👕
                        </div>
                        <span style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>Actives</span>
                    </div>
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#1e293b', lineHeight: 1.2 }}>{stats.teams}</div>
                        <div style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 500 }}>Équipes inscrites</div>
                    </div>
                </motion.div>

                {/* Matches Card */}
                <motion.div
                    whileHover={{ y: -5, boxShadow: '0 15px 30px rgba(59, 130, 246, 0.15)' }}
                    onClick={() => onNavigate('match')}
                    style={{
                        cursor: 'pointer',
                        background: '#ffffff',
                        padding: '1.75rem',
                        borderRadius: '20px',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.04)',
                        border: '1px solid rgba(0,0,0,0.03)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        height: '160px',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                >
                    <div style={{ position: 'absolute', right: '-20px', top: '-10px', fontSize: '10rem', opacity: 0.03, zIndex: 0 }}>🏉</div>
                    <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ padding: '12px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '16px', color: '#3b82f6', fontSize: '1.5rem', display: 'flex' }}>
                            🏉
                        </div>
                        <span style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>{stats.matchesPlayed}/{stats.matches} Joués</span>
                    </div>
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#1e293b', lineHeight: 1.2 }}>{stats.matches}</div>
                        <div style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 500 }}>Matchs programmés</div>
                    </div>
                </motion.div>

                {/* Pools Card */}
                <motion.div
                    whileHover={{ y: -5, boxShadow: '0 15px 30px rgba(245, 158, 11, 0.15)' }}
                    onClick={() => onNavigate('pools')}
                    style={{
                        cursor: 'pointer',
                        background: '#ffffff',
                        padding: '1.75rem',
                        borderRadius: '20px',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.04)',
                        border: '1px solid rgba(0,0,0,0.03)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        height: '160px',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                >
                    <div style={{ position: 'absolute', right: '-10px', top: '10px', fontSize: '10rem', opacity: 0.03, zIndex: 0 }}>🔢</div>
                    <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ padding: '12px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '16px', color: '#f59e0b', fontSize: '1.5rem', display: 'flex' }}>
                            🔢
                        </div>
                        <span style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700 }}>Groupes</span>
                    </div>
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#1e293b', lineHeight: 1.2 }}>{stats.pools}</div>
                        <div style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 500 }}>Poules créées</div>
                    </div>
                </motion.div>
            </motion.div>

            {/* Actions & Next Match - Dynamic Grid Layout */}
            <motion.div
                variants={itemVariants}
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
                    gap: '1.5rem',
                }}
            >
                {/* Next Match Highlight Card */}
                <motion.div
                    whileHover={{ y: -4 }}
                    style={{
                        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                        borderRadius: '24px',
                        padding: '2rem',
                        color: 'white',
                        position: 'relative',
                        overflow: 'hidden',
                        boxShadow: '0 20px 40px rgba(15, 23, 42, 0.2)',
                    }}
                >
                    {/* Glowing orb effect */}
                    <div style={{
                        position: 'absolute',
                        top: '-50px',
                        right: '-50px',
                        width: '200px',
                        height: '200px',
                        background: 'radial-gradient(circle, rgba(99, 102, 241, 0.4) 0%, transparent 70%)',
                        borderRadius: '50%',
                        pointerEvents: 'none'
                    }} />

                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '2rem',
                        position: 'relative',
                        zIndex: 1
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '14px',
                                background: 'rgba(255,255,255,0.1)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.4rem',
                                boxShadow: 'inset 0 2px 10px rgba(255,255,255,0.1)'
                            }}>🔥</div>
                            <div>
                                <h3 style={{ margin: 0, color: 'white', fontSize: '1.25rem', fontWeight: 700 }}>Prochain Match</h3>
                                {nextMatch?.date && (
                                    <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 500 }}>
                                        {new Date(nextMatch.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {nextMatch ? (
                        <div style={{ position: 'relative', zIndex: 1 }}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '1rem',
                                marginBottom: '2rem',
                                padding: '1.5rem',
                                background: 'rgba(255,255,255,0.03)',
                                borderRadius: '20px',
                                border: '1px solid rgba(255,255,255,0.08)',
                                backdropFilter: 'blur(10px)',
                            }}>
                                <div style={{ textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                    <div style={{
                                        width: '70px', height: '70px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', padding: '5px', marginBottom: '1rem'
                                    }}>
                                        {nextMatch.teamA.logo ? (
                                            <img src={nextMatch.teamA.logo} style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '50%' }} alt="" />
                                        ) : (
                                            <div style={{ width: '100%', height: '100%', background: '#334155', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>A</div>
                                        )}
                                    </div>
                                    <div style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '0.05em' }}>
                                        {nextMatch.teamA.abbreviation || nextMatch.teamA.name?.substring(0, 4)}
                                    </div>
                                </div>

                                <div style={{
                                    padding: '0.75rem 1.25rem',
                                    background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
                                    borderRadius: '16px',
                                    fontWeight: 900,
                                    color: '#ffd700',
                                    fontSize: '1.2rem',
                                    border: '1px solid rgba(255,215,0,0.3)',
                                    boxShadow: '0 4px 15px rgba(255,215,0,0.15)'
                                }}>
                                    VS
                                </div>

                                <div style={{ textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                    <div style={{
                                        width: '70px', height: '70px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', padding: '5px', marginBottom: '1rem'
                                    }}>
                                        {nextMatch.teamB.logo ? (
                                            <img src={nextMatch.teamB.logo} style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '50%' }} alt="" />
                                        ) : (
                                            <div style={{ width: '100%', height: '100%', background: '#334155', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>B</div>
                                        )}
                                    </div>
                                    <div style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '0.05em' }}>
                                        {nextMatch.teamB.abbreviation || nextMatch.teamB.name?.substring(0, 4)}
                                    </div>
                                </div>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.02, boxShadow: '0 8px 25px rgba(255,215,0,0.4)' }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => onNavigate('match')}
                                style={{
                                    width: '100%',
                                    padding: '1.2rem',
                                    background: 'linear-gradient(135deg, #ffd700 0%, #d4af37 100%)',
                                    color: '#0F2A44',
                                    border: 'none',
                                    borderRadius: '16px',
                                    fontWeight: 800,
                                    fontSize: '1.1rem',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.5rem',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.05em'
                                }}
                            >
                                🎯 Démarrer le Match
                            </motion.button>
                        </div>
                    ) : (
                        <div style={{
                            textAlign: 'center',
                            padding: '3rem 1rem',
                            color: 'rgba(255,255,255,0.5)',
                            background: 'rgba(0,0,0,0.2)',
                            borderRadius: '20px',
                            border: '1px dashed rgba(255,255,255,0.1)'
                        }}>
                            <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem', opacity: 0.5 }}>📋</span>
                            <p style={{ margin: '0 0 1.5rem', fontSize: '1.1rem', fontWeight: 500 }}>Aucun match à l'horizon</p>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => onNavigate('schedule')}
                                style={{
                                    padding: '0.8rem 1.5rem',
                                    background: 'rgba(255,255,255,0.1)',
                                    color: 'white',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    borderRadius: '12px',
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                + Créer un Planning
                            </motion.button>
                        </div>
                    )}
                </motion.div>

                {/* Vertical Stack: Quick Actions & Recent Results */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                    {/* Quick Access Card */}
                    <motion.div
                        whileHover={{ y: -4 }}
                        style={{
                            background: '#ffffff',
                            borderRadius: '24px',
                            padding: '2rem',
                            boxShadow: '0 12px 30px rgba(0,0,0,0.04)',
                            border: '1px solid rgba(0,0,0,0.03)',
                            flex: 1
                        }}
                    >
                        <h3 style={{
                            margin: '0 0 1.5rem',
                            fontSize: '1.25rem',
                            fontWeight: 800,
                            color: '#1e293b',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem'
                        }}>
                            <span style={{
                                width: '36px', height: '36px',
                                background: '#f1f5f9', borderRadius: '10px',
                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>⚡</span>
                            Accès Rapide
                        </h3>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            {[
                                { id: 'teams', icon: '👕', label: 'Équipes', color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)' },
                                { id: 'schedule', icon: '📅', label: 'Planning', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' },
                                { id: 'standings', icon: '🏆', label: 'Classement', color: '#6366f1', bg: 'rgba(99, 102, 241, 0.1)' },
                                { id: 'finance', icon: '💰', label: 'Finances', color: '#0ea5e9', bg: 'rgba(14, 165, 233, 0.1)' },
                            ].map((action) => (
                                <motion.button
                                    key={action.id}
                                    whileHover={{ scale: 1.03, y: -2 }}
                                    whileTap={{ scale: 0.97 }}
                                    onClick={() => onNavigate(action.id)}
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'flex-start',
                                        padding: '1.25rem',
                                        background: action.bg,
                                        border: 'none',
                                        borderRadius: '16px',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                    }}
                                >
                                    <span style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: action.color }}>{action.icon}</span>
                                    <span style={{ fontWeight: 700, color: '#334155', fontSize: '0.9rem' }}>{action.label}</span>
                                </motion.button>
                            ))}
                        </div>
                    </motion.div>

                    {/* Recent Matches */}
                    {recentMatches.length > 0 && (
                        <motion.div
                            whileHover={{ y: -4 }}
                            style={{
                                background: '#ffffff',
                                borderRadius: '24px',
                                padding: '1.75rem 2rem',
                                boxShadow: '0 12px 30px rgba(0,0,0,0.04)',
                                border: '1px solid rgba(0,0,0,0.03)',
                            }}
                        >
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginBottom: '1.25rem',
                            }}>
                                <h3 style={{
                                    margin: 0,
                                    fontSize: '1.1rem',
                                    fontWeight: 700,
                                    color: '#1e293b',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem'
                                }}>
                                    <span style={{ color: '#64748b' }}>📊</span> Récents
                                </h3>
                                <button
                                    onClick={() => onNavigate('standings')}
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        color: '#6366f1',
                                        fontWeight: 600,
                                        fontSize: '0.85rem',
                                        cursor: 'pointer',
                                        padding: 0
                                    }}
                                >
                                    Voir tout →
                                </button>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                {recentMatches.map((m, idx) => (
                                    <div
                                        key={idx}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            padding: '0.75rem',
                                            background: '#f8fafc',
                                            borderRadius: '12px',
                                            border: '1px solid #f1f5f9',
                                        }}
                                    >
                                        <div style={{ flex: 1, textAlign: 'right', fontWeight: 700, color: '#334155', fontSize: '0.9rem' }}>
                                            {m.teamA.abbreviation || m.teamA.name?.substring(0, 4)}
                                        </div>
                                        <div style={{
                                            margin: '0 1rem',
                                            padding: '0.3rem 0.75rem',
                                            background: '#e2e8f0',
                                            color: '#1e293b',
                                            borderRadius: '8px',
                                            fontWeight: 800,
                                            fontSize: '0.95rem',
                                            minWidth: '60px',
                                            textAlign: 'center',
                                            boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.05)'
                                        }}>
                                            {m.scoreA ?? 0} - {m.scoreB ?? 0}
                                        </div>
                                        <div style={{ flex: 1, textAlign: 'left', fontWeight: 700, color: '#334155', fontSize: '0.9rem' }}>
                                            {m.teamB.abbreviation || m.teamB.name?.substring(0, 4)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
};

export default Dashboard;
