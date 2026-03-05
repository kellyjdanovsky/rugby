import React, { useState, useEffect, useRef } from 'react';
import tournamentLogo from '../../assets/logo_tournoi.jpg';
import malagasyLogo from '../../assets/malagasy_rugby.png';
import { colors, fonts, shadows } from '../../services/exportDesign';
import './PoolsAnimation.css';

const PoolsAnimation = ({ pools, onClose }) => {
    const [phase, setPhase] = useState('intro'); // 'intro', 'drawing', 'reveal', 'done'
    const [currentTeamIndex, setCurrentTeamIndex] = useState(0);
    const [revealedTeams, setRevealedTeams] = useState({});
    const [animatingTeam, setAnimatingTeam] = useState(null);
    const audioRef = useRef(null);

    // Flatten teams with their pool assignment
    const allTeams = [];
    Object.entries(pools).forEach(([poolName, poolTeams]) => {
        poolTeams.forEach((team, index) => {
            allTeams.push({ ...team, pool: poolName, orderInPool: index });
        });
    });

    // Pool colors
    const poolColors = {
        'A': { primary: '#3b82f6', secondary: '#60a5fa' },
        'B': { primary: '#10b981', secondary: '#34d399' },
        'C': { primary: '#f59e0b', secondary: '#fbbf24' },
        'D': { primary: '#ef4444', secondary: '#f87171' },
        'E': { primary: '#8b5cf6', secondary: '#a78bfa' },
        'F': { primary: '#ec4899', secondary: '#f472b6' },
    };

    // Start the animation
    const startDraw = () => {
        setPhase('drawing');
        setCurrentTeamIndex(0);
        setRevealedTeams({});
    };

    // Effect to handle team reveal animation
    useEffect(() => {
        if (phase !== 'drawing') return;

        if (currentTeamIndex >= allTeams.length) {
            setTimeout(() => setPhase('done'), 500);
            return;
        }

        const team = allTeams[currentTeamIndex];

        // Animate the team
        setAnimatingTeam(team);

        // After animation, reveal the team in the pool
        const timer = setTimeout(() => {
            setRevealedTeams(prev => ({
                ...prev,
                [team.pool]: [...(prev[team.pool] || []), team]
            }));
            setAnimatingTeam(null);
            setCurrentTeamIndex(prev => prev + 1);
        }, 1500);

        return () => clearTimeout(timer);
    }, [phase, currentTeamIndex, allTeams.length]);

    return (
        <div className="pools-animation-overlay">
            {/* Background */}
            <div className="pools-animation-bg">
                <div className="bg-gradient" />
                <div className="bg-particles">
                    {[...Array(30)].map((_, i) => (
                        <div key={i} className="particle" style={{
                            left: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 5}s`,
                            animationDuration: `${5 + Math.random() * 5}s`,
                        }} />
                    ))}
                </div>
            </div>

            {/* Header */}
            <div className="animation-header">
                <img src={malagasyLogo} alt="" className="header-logo" />
                <div className="header-text">
                    <h3>25ème Anniversaire - ARC</h3>
                    <h1>Tirage au Sort</h1>
                </div>
                <img src={tournamentLogo} alt="" className="header-logo" style={{ borderRadius: '12px' }} />
            </div>

            {/* Close Button */}
            <button className="close-btn" onClick={onClose}>✕</button>

            {/* INTRO PHASE */}
            {phase === 'intro' && (
                <div className="intro-phase">
                    <div className="trophy-container">
                        <div className="trophy-glow" />
                        <img src={tournamentLogo} alt="" className="trophy-logo" />
                    </div>
                    <h2 className="intro-title">Phase de Poules</h2>
                    <p className="intro-subtitle">{allTeams.length} équipes • {Object.keys(pools).length} poules</p>
                    <button className="start-btn" onClick={startDraw}>
                        <span>🎲</span> Lancer le Tirage
                    </button>
                </div>
            )}

            {/* DRAWING PHASE */}
            {(phase === 'drawing' || phase === 'done') && (
                <div className="drawing-phase">
                    {/* Pools Grid */}
                    <div className="pools-grid" style={{
                        gridTemplateColumns: `repeat(${Math.min(Object.keys(pools).length, 3)}, 1fr)`
                    }}>
                        {Object.entries(pools).map(([poolName, poolTeams]) => {
                            const color = poolColors[poolName] || poolColors['A'];
                            const revealed = revealedTeams[poolName] || [];

                            return (
                                <div key={poolName} className="pool-card" style={{
                                    '--pool-color': color.primary,
                                    '--pool-secondary': color.secondary,
                                }}>
                                    <div className="pool-header">
                                        <div className="pool-badge">{poolName}</div>
                                        <span>{Object.keys(pools).length > 1 ? `Poule ${poolName}` : 'Équipes'}</span>
                                    </div>

                                    <div className="pool-teams">
                                        {poolTeams.map((team, index) => {
                                            const isRevealed = revealed.some(t => t.id === team.id);
                                            const isAnimating = animatingTeam?.id === team.id;

                                            return (
                                                <div
                                                    key={team.id}
                                                    className={`team-slot ${isRevealed ? 'revealed' : ''} ${isAnimating ? 'animating' : ''}`}
                                                >
                                                    {isRevealed ? (
                                                        <>
                                                            <div className="team-logo-container">
                                                                {team.logo ? (
                                                                    <img src={team.logo} alt="" className="team-logo" />
                                                                ) : (
                                                                    <div className="team-logo-placeholder" style={{
                                                                        background: `linear-gradient(135deg, ${team.colorPrimary || '#64748b'} 50%, ${team.colorSecondary || '#94a3b8'} 50%)`
                                                                    }} />
                                                                )}
                                                            </div>
                                                            <span className="team-name">{team.name}</span>
                                                        </>
                                                    ) : (
                                                        <div className="slot-placeholder">
                                                            <span>?</span>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Animating Team Overlay */}
                    {animatingTeam && (
                        <div className="team-reveal-overlay">
                            <div className="reveal-card">
                                <div className="reveal-glow" style={{ background: animatingTeam.colorPrimary || '#3b82f6' }} />
                                <div className="reveal-logo-container">
                                    {animatingTeam.logo ? (
                                        <img src={animatingTeam.logo} alt="" className="reveal-logo" />
                                    ) : (
                                        <div className="reveal-logo-placeholder" style={{
                                            background: `linear-gradient(135deg, ${animatingTeam.colorPrimary || '#64748b'} 50%, ${animatingTeam.colorSecondary || '#94a3b8'} 50%)`
                                        }} />
                                    )}
                                </div>
                                <h3 className="reveal-name">{animatingTeam.name}</h3>
                                <div className="reveal-pool" style={{
                                    background: `linear-gradient(135deg, ${poolColors[animatingTeam.pool]?.primary || '#3b82f6'}, ${poolColors[animatingTeam.pool]?.secondary || '#60a5fa'})`
                                }}>
                                    {Object.keys(pools).length > 1 ? `Poule ${animatingTeam.pool}` : 'Équipe assignée'}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Progress */}
                    {phase === 'drawing' && (
                        <div className="progress-bar">
                            <div className="progress-fill" style={{
                                width: `${(currentTeamIndex / allTeams.length) * 100}%`
                            }} />
                            <span className="progress-text">{currentTeamIndex} / {allTeams.length}</span>
                        </div>
                    )}

                    {/* Done State */}
                    {phase === 'done' && (
                        <div className="done-overlay">
                            <div className="done-content">
                                <div className="done-icon">✓</div>
                                <h2>Tirage Terminé !</h2>
                                <p>{allTeams.length} équipes réparties dans {Object.keys(pools).length} poules</p>
                                <button className="close-animation-btn" onClick={onClose}>
                                    Fermer
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default PoolsAnimation;
