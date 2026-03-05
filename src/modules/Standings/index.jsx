import React, { useState, useEffect } from 'react';
import storage from '../../services/storage';
import { exportToCSV } from '../../services/export';

import StandingsExport from './StandingsExport';

const Standings = () => {
    const [standings, setStandings] = useState({});
    const [pools, setPools] = useState({});
    const [viewingExport, setViewingExport] = useState(null); // { poolName: 'A', teams: [] }

    const [currentMatchDay, setCurrentMatchDay] = useState(null);

    useEffect(() => {
        const loadData = () => {
            const matches = storage.getMatches() || [];
            const savedPools = storage.getPools() || {};

            // Get Match Day Info
            const matchDayInfo = storage.getCurrentMatchDay();
            setCurrentMatchDay(matchDayInfo);

            setPools(savedPools);
            calculateStandings(matches, savedPools);
        };

        loadData();
        const unsubscribe = storage.subscribe(loadData);
        return () => unsubscribe();
    }, []);

    const calculateStandings = (matches, currentPools) => {
        // Structure: { "A": [ { teamId, name, played, won, lost, draw, pointsDiff, bonus, points, tries } ] }
        const stats = {};

        // Initialize stats for all teams in pools
        Object.entries(currentPools).forEach(([poolName, teams]) => {
            stats[poolName] = teams.map(team => ({
                ...team,
                played: 0,
                won: 0,
                lost: 0,
                draw: 0,
                pointsFor: 0,
                pointsAgainst: 0,
                pointsAgainst: 0,
                tries: 0,
                bonus: 0,
                bonusOffensive: 0,
                bonusDefensive: 0,
                points: 0
            }));
        });

        // Process matches
        matches.forEach(match => {
            if (match.status !== 'finished' && !match.scoreA && !match.scoreB) return;

            const poolStats = stats[match.pool];
            if (!poolStats) return;

            const teamAStats = poolStats.find(t => t.id === match.teamA.id);
            const teamBStats = poolStats.find(t => t.id === match.teamB.id);

            if (teamAStats && teamBStats) {
                teamAStats.played += 1;
                teamBStats.played += 1;

                const scoreA = Number(match.scoreA) || 0;
                const scoreB = Number(match.scoreB) || 0;

                teamAStats.pointsFor += scoreA;
                teamAStats.pointsAgainst += scoreB;

                teamBStats.pointsFor += scoreB;
                teamBStats.pointsAgainst += scoreA;

                // Result Points
                if (scoreA > scoreB) {
                    teamAStats.won += 1;
                    teamAStats.points += 4;
                    teamBStats.lost += 1;
                    // Defensive Bonus (Lost by <= 7)
                    if (scoreA - scoreB <= 7) {
                        teamBStats.bonus += 1;
                        teamBStats.bonusDefensive += 1;
                        teamBStats.points += 1;
                    }
                } else if (scoreB > scoreA) {
                    teamBStats.won += 1;
                    teamBStats.points += 4;
                    teamAStats.lost += 1;
                    // Defensive Bonus
                    if (scoreB - scoreA <= 7) {
                        teamAStats.bonus += 1;
                        teamAStats.bonusDefensive += 1;
                        teamAStats.points += 1;
                    }
                } else {
                    // Les matchs nuls ne sont plus autorisés (le match doit continuer jusqu'à une victoire). 
                    // Mais au cas où, on l'annule ou on ne donne aucun point de nul s'il y a un bug temporel.
                    teamAStats.points += 0;
                    teamBStats.points += 0;
                }

                // Offensive Bonus (4+ tries)
                let triesA = 0;
                let triesB = 0;

                if (match.events) {
                    triesA = match.events.filter(e => e.type === 'Try' && e.team === match.teamA.name).length;
                    triesB = match.events.filter(e => e.type === 'Try' && e.team === match.teamB.name).length;

                    teamAStats.tries += triesA;
                    teamBStats.tries += triesB;
                }

                // Offensive Bonus (4+ tries)
                if (triesA >= 4) {
                    teamAStats.bonus += 1;
                    teamAStats.bonusOffensive += 1;
                    teamAStats.points += 1;
                }
                if (triesB >= 4) {
                    teamBStats.bonus += 1;
                    teamBStats.bonusOffensive += 1;
                    teamBStats.points += 1;
                }
            }
        });

        // Sort by points
        Object.keys(stats).forEach(pool => {
            stats[pool].sort((a, b) => {
                if (b.points !== a.points) return b.points - a.points;
                return (b.pointsFor - b.pointsAgainst) - (a.pointsFor - a.pointsAgainst);
            });
        });

        setStandings(stats);
    };

    const handleExportCSV = () => {
        const flatData = [];
        Object.entries(standings).forEach(([poolName, teams]) => {
            teams.forEach((t, i) => {
                flatData.push({
                    Pool: poolName,
                    Rank: i + 1,
                    Team: t.name,
                    Played: t.played,
                    Won: t.won,
                    Lost: t.lost,
                    Draw: t.draw,
                    PointsFor: t.pointsFor,
                    PointsAgainst: t.pointsAgainst,
                    Diff: t.pointsFor - t.pointsAgainst,
                    Bonus: t.bonus,
                    Tries: t.tries,
                    Points: t.points
                });
            });
        });
        exportToCSV(flatData, `standings_${new Date().toISOString().split('T')[0]}`);
    };

    return (
        <div className="flex flex-col gap-6 animate-fade-in">

            {viewingExport && (
                <StandingsExport
                    poolName={viewingExport.poolName}
                    teams={viewingExport.teams}
                    onClose={() => setViewingExport(null)}
                />
            )}

            {/* Header */}
            <div className="section-header">
                <div className="section-title">
                    <span className="section-title-icon">🏆</span>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span>Classement</span>
                        {currentMatchDay && (
                            <span style={{ fontSize: '0.9rem', color: 'var(--color-primary)', fontWeight: 600 }}>
                                {currentMatchDay.label} {currentMatchDay.status === 'active' ? '(En cours)' : ''}
                            </span>
                        )}
                    </div>
                </div>
                {Object.keys(standings).length > 0 && (
                    <button onClick={handleExportCSV} className="btn btn-secondary">
                        📥 Exporter Tout (CSV)
                    </button>
                )}
            </div>

            {Object.keys(standings).length === 0 && (
                <div className="card empty-state">
                    <span className="empty-state-icon">📊</span>
                    <span className="empty-state-title">Aucun classement disponible</span>
                    <span className="empty-state-description">
                        Générez les poules et jouez des matchs pour voir le classement
                    </span>
                </div>
            )}

            {Object.entries(standings).map(([poolName, teams]) => (
                <div key={poolName} className="card stagger-item" style={{ padding: 0, overflow: 'hidden' }}>
                    {/* Pool Header */}
                    <div className="flex justify-between items-center" style={{
                        padding: '1rem 1.25rem',
                        borderBottom: '1px solid #e2e8f0',
                        backgroundColor: '#f8fafc'
                    }}>
                        <h3 className="font-bold" style={{ margin: 0, fontSize: '1.125rem', textTransform: 'uppercase' }}>
                            {Object.keys(standings).length > 1 ? `Classement Poule ${poolName}` : 'Classement'}
                        </h3>
                        <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setViewingExport({ poolName, teams, isSinglePool: Object.keys(standings).length === 1 })}
                        >
                            📸 Image
                        </button>
                    </div>

                    {/* Table */}
                    <div className="table-wrapper">
                        <table className="table" style={{ minWidth: '700px' }}>
                            <thead>
                                <tr>
                                    <th style={{ width: '60px', paddingLeft: '1rem', textAlign: 'left' }}>#</th>
                                    <th style={{ width: '40px', textAlign: 'center' }}>+/-</th>
                                    <th style={{ textAlign: 'left' }}>Équipe</th>
                                    <th style={{ width: '60px', textAlign: 'center' }}>MJ</th>
                                    <th style={{ width: '60px', textAlign: 'center' }}>V</th>
                                    <th style={{ width: '60px', textAlign: 'center' }}>D</th>
                                    <th style={{ width: '60px', textAlign: 'center' }} title="Matchs Nuls">N</th>
                                    <th style={{ width: '70px', textAlign: 'center' }}>PM</th>
                                    <th style={{ width: '70px', textAlign: 'center' }}>PE</th>
                                    <th style={{ width: '70px', textAlign: 'center' }}>Diff</th>
                                    <th style={{ width: '50px', textAlign: 'center' }} title="Bonus">B</th>
                                    <th style={{ width: '70px', textAlign: 'center' }}>Pts</th>
                                </tr>
                            </thead>
                            <tbody>
                                {teams.map((team, index) => {
                                    const isSinglePool = Object.keys(standings).length === 1;
                                    const qualifiedCount = isSinglePool ? 8 : 4;
                                    const isQualified = index < qualifiedCount;

                                    return (
                                        <tr
                                            key={team.id}
                                            style={{
                                                background: isQualified ? 'linear-gradient(90deg, rgba(16, 185, 129, 0.15) 0%, rgba(16, 185, 129, 0.02) 100%)' : 'transparent',
                                                borderLeft: isQualified ? '5px solid var(--color-success)' : '5px solid transparent',
                                                borderBottom: index === qualifiedCount - 1 ? '2px dashed var(--color-success)' : '1px solid var(--border-color)',
                                                opacity: isQualified ? 1 : 0.85,
                                                transform: isQualified ? 'scale(1)' : 'scale(0.995)',
                                                transition: 'all 0.3s ease',
                                            }}
                                            className="hover-bg-light"
                                        >
                                            <td style={{ fontWeight: 700, paddingLeft: '1rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    {index === 0 && <span style={{ fontSize: '1.2rem' }}>🥇</span>}
                                                    {index === 1 && <span style={{ fontSize: '1.2rem' }}>🥈</span>}
                                                    {index === 2 && <span style={{ fontSize: '1.2rem' }}>🥉</span>}
                                                    {index === 3 && <span style={{
                                                        background: 'var(--color-success)',
                                                        color: 'white',
                                                        width: '20px',
                                                        height: '20px',
                                                        borderRadius: '50%',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontSize: '0.75rem'
                                                    }}>4</span>}
                                                    {index > 3 && <span style={{ color: 'var(--color-text-muted)', marginLeft: '0.25rem' }}>{index + 1}</span>}

                                                    {/* Badge moved to team column */}
                                                </div>
                                            </td>
                                            <td style={{ textAlign: 'center', fontSize: '1.2rem' }}>
                                                {/* Placeholder for trend arrow: ⬆️, ⬇️, ➖ */}
                                                <span style={{ color: 'var(--color-text-muted)' }}>➖</span>
                                            </td>
                                            <td>
                                                <div className="flex items-center gap-3">
                                                    {team.logo ? (
                                                        <img
                                                            src={team.logo}
                                                            alt={team.name}
                                                            className="avatar-xs"
                                                            style={{ objectFit: 'contain', width: '32px', height: '32px' }}
                                                        />
                                                    ) : (
                                                        <div
                                                            className="avatar-xs"
                                                            style={{ background: team.colorPrimary, width: '32px', height: '32px' }}
                                                        />
                                                    )}
                                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                        <span className="font-bold" style={{ fontSize: '1.25rem', lineHeight: '1.2' }}>
                                                            {team.abbreviation || (typeof team.name === 'object' ? team.name.name : team.name)?.substring(0, 3).toUpperCase() || ''}
                                                        </span>
                                                        <span style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', lineHeight: '1', textTransform: 'uppercase' }}>
                                                            {typeof team.name === 'object' ? team.name.name : team.name}
                                                        </span>
                                                    </div>
                                                    {isQualified && (
                                                        <span style={{
                                                            fontSize: '0.65rem',
                                                            textTransform: 'uppercase',
                                                            fontWeight: 800,
                                                            color: 'var(--color-success)',
                                                            background: 'rgba(5, 150, 105, 0.1)',
                                                            padding: '2px 8px',
                                                            borderRadius: '12px',
                                                            marginLeft: 'auto',
                                                            marginRight: '1rem',
                                                            letterSpacing: '0.5px'
                                                        }}>
                                                            Qualifié
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td style={{ textAlign: 'center', fontWeight: 800 }}>{team.played}</td>
                                            <td style={{ textAlign: 'center', color: 'var(--color-success)', fontWeight: 800 }}>{team.won}</td>
                                            <td style={{ textAlign: 'center', color: 'var(--color-error)', fontWeight: 800 }}>{team.lost}</td>
                                            <td style={{ textAlign: 'center', color: 'var(--color-warning)', fontWeight: 800 }}>{team.draw}</td>
                                            <td style={{ textAlign: 'center', fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>{team.pointsFor}</td>
                                            <td style={{ textAlign: 'center', fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>{team.pointsAgainst}</td>
                                            <td style={{
                                                textAlign: 'center',
                                                fontWeight: 700,
                                                color: (team.pointsFor - team.pointsAgainst) > 0 ? 'var(--color-success)' :
                                                    (team.pointsFor - team.pointsAgainst) < 0 ? 'var(--color-error)' : 'var(--color-text-muted)'
                                            }}>
                                                {team.pointsFor - team.pointsAgainst > 0 ? '+' : ''}{team.pointsFor - team.pointsAgainst}
                                            </td>
                                            <td style={{ textAlign: 'center', fontWeight: 600, color: 'var(--color-primary)' }}>{team.bonus}</td>
                                            <td style={{
                                                textAlign: 'center',
                                                fontWeight: 900,
                                                fontSize: '1.1rem',
                                                color: isQualified ? 'var(--color-success)' : 'var(--color-primary)'
                                            }}>
                                                {team.points}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Standings;
