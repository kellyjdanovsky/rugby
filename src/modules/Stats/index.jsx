import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import storage from '../../services/storage';
import StatsExport from './StatsExport';

const Stats = () => {
    const [matches, setMatches] = useState([]);
    const [globalStats, setGlobalStats] = useState({
        totalMatches: 0,
        matchesPlayed: 0,
        totalTries: 0,
        totalPoints: 0,
        avgPointsPerMatch: 0
    });
    const [topScorers, setTopScorers] = useState([]);
    const [viewingExport, setViewingExport] = useState(false);
    const [selectedMatchDay, setSelectedMatchDay] = useState('Global');
    const [availableMatchDays, setAvailableMatchDays] = useState([]);

    useEffect(() => {
        const loadRawData = () => {
            const loadedMatches = storage.getMatches() || [];
            setMatches(loadedMatches);
            const dates = [...new Set(loadedMatches.map(m => m.date))].sort();
            setAvailableMatchDays(dates);
        };

        loadRawData();
        const unsubscribe = storage.subscribe(loadRawData);
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        const filteredMatches = selectedMatchDay === 'Global'
            ? matches
            : matches.filter(m => m.date === selectedMatchDay);

        let tries = 0;
        let points = 0;
        let finishedCount = 0;
        const playersMap = {};

        filteredMatches.forEach(m => {
            if (m.status === 'finished') {
                finishedCount++;
                points += (m.scoreA + m.scoreB);
                if (m.events) {
                    tries += m.events.filter(e => e.type === 'Try').length;
                }

                const teamsData = [
                    { name: m.teamA.name, squad: m.squadA || m.squads?.A || [] },
                    { name: m.teamB.name, squad: m.squadB || m.squads?.B || [] }
                ];

                teamsData.forEach(tData => {
                    tData.squad.forEach(pEntry => {
                        let pName = '';
                        if (typeof pEntry === 'string') {
                            const parts = pEntry.split(' - ');
                            pName = parts[1] || pEntry;
                        } else {
                            pName = pEntry.name;
                        }
                        pName = pName.trim();
                        const key = `${tData.name}-${pName}`;

                        if (!playersMap[key]) {
                            playersMap[key] = { name: pName, team: tData.name, matches: 0, points: 0, tries: 0, motm: [] };
                        }
                        playersMap[key].matches += 1;
                    });
                });

                if (m.events) {
                    m.events.forEach(e => {
                        if (e.points > 0 && e.playerName && e.playerName !== 'Inconnu / Collectif') {
                            const pName = e.playerName.trim();
                            const key = `${e.team}-${pName}`;
                            if (!playersMap[key]) {
                                playersMap[key] = { name: pName, team: e.team, matches: 1, points: 0, tries: 0, motm: [] };
                            }
                            playersMap[key].points += e.points;
                            if (e.type === 'Try') playersMap[key].tries += 1;
                        }
                    });
                }

                if (m.manOfTheMatch) {
                    const motmName = m.manOfTheMatch.name.trim();
                    const motmTeam = m.manOfTheMatch.team;
                    const key = `${motmTeam}-${motmName}`;
                    if (playersMap[key]) {
                        if (!playersMap[key].motm) playersMap[key].motm = [];
                        playersMap[key].motm.push(m.date);
                    }
                }
            }
        });

        const sortedScorers = Object.values(playersMap)
            .filter(p => p.points > 0)
            .sort((a, b) => b.points - a.points);

        setTopScorers(sortedScorers);
        setGlobalStats({
            totalMatches: filteredMatches.length,
            matchesPlayed: finishedCount,
            totalTries: tries,
            totalPoints: points,
            avgPointsPerMatch: finishedCount > 0 ? (points / finishedCount).toFixed(1) : 0
        });
    }, [matches, selectedMatchDay]);

    const StatCard = ({ icon, label, value, subValue, color, delay = 0 }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            className="hover-lift"
            style={{
                background: 'var(--color-bg-card)',
                borderRadius: 'var(--radius-xl)',
                padding: '1.5rem',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden',
                border: '1px solid rgba(0,0,0,0.05)',
                boxShadow: 'var(--shadow-sm)',
            }}
        >
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '4px',
                background: color || 'var(--gradient-primary)',
            }} />
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{icon}</div>
            <div style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--color-text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                fontWeight: 600,
                marginBottom: '0.5rem',
            }}>
                {label}
            </div>
            <div style={{
                fontSize: 'var(--text-3xl)',
                fontWeight: 800,
                fontFamily: 'var(--font-heading)',
                color: 'var(--color-text-main)',
            }}>
                {value}
                {subValue && (
                    <span style={{ fontSize: 'var(--text-lg)', color: 'var(--color-text-muted)', marginLeft: '0.25rem' }}>
                        {subValue}
                    </span>
                )}
            </div>
        </motion.div>
    );

    const getRankBadge = (index) => {
        if (index === 0) return { icon: '🥇', bg: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)', color: '#78350f' };
        if (index === 1) return { icon: '🥈', bg: 'linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%)', color: '#475569' };
        if (index === 2) return { icon: '🥉', bg: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', color: '#fff' };
        return null;
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}
        >
            {viewingExport && (
                <StatsExport data={topScorers} onClose={() => setViewingExport(false)} />
            )}

            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 'var(--spacing-md)',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
                    <div style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: 'var(--radius-xl)',
                        background: 'var(--gradient-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.75rem',
                        boxShadow: 'var(--shadow-secondary)',
                    }}>
                        📈
                    </div>
                    <div>
                        <h1 style={{
                            fontSize: 'var(--text-2xl)',
                            fontWeight: 800,
                            margin: 0,
                            fontFamily: 'var(--font-heading)',
                        }}>
                            Statistiques du Tournoi
                        </h1>
                        <p style={{
                            fontSize: 'var(--text-sm)',
                            color: 'var(--color-text-muted)',
                            margin: 0,
                        }}>
                            Performances et classements des joueurs
                        </p>
                    </div>
                </div>

                <motion.select
                    whileHover={{ scale: 1.02 }}
                    value={selectedMatchDay}
                    onChange={(e) => setSelectedMatchDay(e.target.value)}
                    style={{
                        padding: '0.75rem 1.25rem',
                        borderRadius: 'var(--radius-lg)',
                        border: '2px solid var(--color-border)',
                        fontSize: 'var(--text-sm)',
                        fontWeight: 600,
                        background: 'var(--color-bg-card)',
                        cursor: 'pointer',
                        minWidth: '200px',
                    }}
                >
                    <option value="Global">📊 Statistiques Globales</option>
                    {availableMatchDays.map((date, idx) => (
                        <option key={date} value={date}>
                            📅 Journée {idx + 1} ({new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })})
                        </option>
                    ))}
                </motion.select>
            </div>

            {/* Stats Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 'var(--spacing-lg)',
            }}>
                <StatCard
                    icon="🏉"
                    label="Matchs Joués"
                    value={globalStats.matchesPlayed}
                    subValue={`/ ${globalStats.totalMatches}`}
                    color="var(--gradient-primary)"
                    delay={0}
                />
                <StatCard
                    icon="🎯"
                    label="Total Points"
                    value={globalStats.totalPoints}
                    color="linear-gradient(135deg, #0F2A44 0%, #1a3f5c 100%)"
                    delay={0.05}
                />
                <StatCard
                    icon="🏆"
                    label="Total Essais"
                    value={globalStats.totalTries}
                    color="var(--gradient-secondary)"
                    delay={0.1}
                />
                <StatCard
                    icon="📊"
                    label="Moy. Points/Match"
                    value={globalStats.avgPointsPerMatch}
                    color="linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)"
                    delay={0.15}
                />
            </div>

            {/* Top Scorers */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                style={{
                    background: 'var(--color-bg-card)',
                    borderRadius: 'var(--radius-xl)',
                    overflow: 'hidden',
                    border: '1px solid rgba(0,0,0,0.05)',
                    boxShadow: 'var(--shadow-md)',
                }}
            >
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '1.25rem 1.5rem',
                    borderBottom: '1px solid rgba(0,0,0,0.05)',
                    background: 'linear-gradient(135deg, rgba(15, 42, 68, 0.03) 0%, transparent 100%)',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <span style={{ fontSize: '1.5rem' }}>🏆</span>
                        <h3 style={{
                            margin: 0,
                            fontSize: 'var(--text-lg)',
                            fontWeight: 700,
                            fontFamily: 'var(--font-heading)',
                        }}>
                            Meilleurs Buteurs
                        </h3>
                        <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: 'var(--radius-full)',
                            background: 'rgba(31, 138, 112, 0.1)',
                            color: 'var(--color-secondary)',
                            fontSize: 'var(--text-xs)',
                            fontWeight: 700,
                        }}>
                            Top 20
                        </span>
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="btn btn-gradient"
                        onClick={() => setViewingExport(true)}
                    >
                        📷 Exporter
                    </motion.button>
                </div>

                {topScorers.length === 0 ? (
                    <div style={{
                        padding: '3rem',
                        textAlign: 'center',
                        color: 'var(--color-text-muted)',
                    }}>
                        <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>🏉</span>
                        <p style={{ margin: 0 }}>Aucun point marqué pour le moment.</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{
                                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                    textTransform: 'uppercase',
                                    fontSize: 'var(--text-xs)',
                                    letterSpacing: '0.05em',
                                    color: 'var(--color-text-muted)',
                                }}>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', width: '60px' }}>#</th>
                                    <th style={{ padding: '1rem', textAlign: 'left' }}>Joueur</th>
                                    <th style={{ padding: '1rem', textAlign: 'left' }}>Club</th>
                                    <th style={{ padding: '1rem', textAlign: 'center', width: '80px' }}>Matchs</th>
                                    <th style={{ padding: '1rem', textAlign: 'center', width: '80px' }}>Essais</th>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'right', width: '100px' }}>Points</th>
                                </tr>
                            </thead>
                            <tbody>
                                <AnimatePresence>
                                    {topScorers.slice(0, 20).map((player, index) => {
                                        const rankBadge = getRankBadge(index);
                                        return (
                                            <motion.tr
                                                key={`${player.team}-${player.name}`}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.03 }}
                                                style={{
                                                    borderBottom: '1px solid rgba(0,0,0,0.05)',
                                                    background: index < 3
                                                        ? `linear-gradient(90deg, ${index === 0 ? 'rgba(251, 191, 36, 0.08)' : index === 1 ? 'rgba(148, 163, 184, 0.08)' : 'rgba(245, 158, 11, 0.08)'} 0%, transparent 100%)`
                                                        : 'transparent',
                                                }}
                                            >
                                                <td style={{ padding: '1rem 1.5rem' }}>
                                                    {rankBadge ? (
                                                        <div style={{
                                                            width: '32px',
                                                            height: '32px',
                                                            borderRadius: 'var(--radius-full)',
                                                            background: rankBadge.bg,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            fontSize: '1rem',
                                                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                                        }}>
                                                            {rankBadge.icon}
                                                        </div>
                                                    ) : (
                                                        <span style={{
                                                            fontWeight: 600,
                                                            color: 'var(--color-text-muted)',
                                                            marginLeft: '0.5rem',
                                                        }}>
                                                            {index + 1}
                                                        </span>
                                                    )}
                                                </td>
                                                <td style={{ padding: '1rem' }}>
                                                    <span style={{
                                                        fontWeight: 700,
                                                        fontSize: 'var(--text-base)',
                                                        color: 'var(--color-text-main)',
                                                    }}>
                                                        {player.name}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '1rem' }}>
                                                    <span style={{
                                                        fontSize: 'var(--text-sm)',
                                                        color: 'var(--color-text-secondary)',
                                                    }}>
                                                        {player.team}
                                                    </span>
                                                </td>
                                                <td style={{
                                                    padding: '1rem',
                                                    textAlign: 'center',
                                                    fontWeight: 500,
                                                    color: 'var(--color-text-secondary)',
                                                }}>
                                                    {player.matches}
                                                </td>
                                                <td style={{
                                                    padding: '1rem',
                                                    textAlign: 'center',
                                                }}>
                                                    {player.tries > 0 ? (
                                                        <span style={{
                                                            padding: '0.25rem 0.75rem',
                                                            borderRadius: 'var(--radius-full)',
                                                            background: 'rgba(31, 138, 112, 0.1)',
                                                            color: 'var(--color-secondary)',
                                                            fontWeight: 700,
                                                            fontSize: 'var(--text-sm)',
                                                        }}>
                                                            {player.tries}
                                                        </span>
                                                    ) : (
                                                        <span style={{ color: 'var(--color-text-muted)' }}>-</span>
                                                    )}
                                                </td>
                                                <td style={{
                                                    padding: '1rem 1.5rem',
                                                    textAlign: 'right',
                                                }}>
                                                    <span style={{
                                                        fontWeight: 800,
                                                        fontSize: 'var(--text-xl)',
                                                        fontFamily: 'var(--font-heading)',
                                                        background: index < 3 ? 'var(--gradient-primary)' : 'none',
                                                        WebkitBackgroundClip: index < 3 ? 'text' : 'unset',
                                                        backgroundClip: index < 3 ? 'text' : 'unset',
                                                        color: index < 3 ? 'transparent' : 'var(--color-primary)',
                                                    }}>
                                                        {player.points}
                                                    </span>
                                                </td>
                                            </motion.tr>
                                        );
                                    })}
                                </AnimatePresence>
                            </tbody>
                        </table>
                    </div>
                )}
            </motion.div>

            {/* Recent Results */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                style={{
                    background: 'var(--color-bg-card)',
                    borderRadius: 'var(--radius-xl)',
                    padding: '1.5rem',
                    border: '1px solid rgba(0,0,0,0.05)',
                    boxShadow: 'var(--shadow-sm)',
                }}
            >
                <h3 style={{
                    margin: 0,
                    marginBottom: '1rem',
                    fontSize: 'var(--text-lg)',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                }}>
                    <span>📋</span> Résultats Récents
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {matches.filter(m => m.status === 'finished').length === 0 && (
                        <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '1rem' }}>
                            Aucun match terminé pour le moment.
                        </p>
                    )}
                    {matches.filter(m => m.status === 'finished').slice(-5).reverse().map((match, idx) => (
                        <motion.div
                            key={match.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '0.875rem 1rem',
                                background: 'linear-gradient(135deg, rgba(0,0,0,0.02) 0%, transparent 100%)',
                                borderRadius: 'var(--radius-lg)',
                                border: '1px solid rgba(0,0,0,0.04)',
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                                <span style={{ fontWeight: 600, flex: 1, textAlign: 'right' }}>
                                    {match.teamA.abbreviation || match.teamA.name}
                                </span>
                                <span style={{
                                    padding: '0.375rem 0.875rem',
                                    background: 'var(--gradient-primary)',
                                    color: 'white',
                                    borderRadius: 'var(--radius-md)',
                                    fontWeight: 800,
                                    fontSize: 'var(--text-sm)',
                                    minWidth: '70px',
                                    textAlign: 'center',
                                }}>
                                    {match.scoreA} - {match.scoreB}
                                </span>
                                <span style={{ fontWeight: 600, flex: 1 }}>
                                    {match.teamB.abbreviation || match.teamB.name}
                                </span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </motion.div>
    );
};

export default Stats;
