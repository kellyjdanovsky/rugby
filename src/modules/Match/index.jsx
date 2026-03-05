import React, { useState, useEffect, useRef } from 'react';
import storage from '../../services/storage';
import MatchSquadSelector from './MatchSquadSelector';
import MatchExport from './MatchExport';
import MatchSquadExport from './MatchSquadExport';
import ManOfTheMatchExport from './ManOfTheMatchExport';
import MatchSetup from './MatchSetup';
import ScheduleExport from '../Schedule/ScheduleExport';
import MatchPosterExport from './MatchPosterExport';

const MatchTimer = ({ isActive, onTick }) => {
    const [time, setTime] = useState(0); // seconds

    useEffect(() => {
        let interval;
        if (isActive) {
            interval = setInterval(() => {
                setTime(t => {
                    const next = t + 1;
                    onTick(next);
                    return next;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isActive, onTick]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div style={{
            fontSize: '4rem',
            fontFamily: 'monospace',
            fontWeight: 700,
            textAlign: 'center',
            padding: '1rem',
            backgroundColor: '#000',
            color: '#f00',
            borderRadius: 'var(--radius-md)',
            border: '4px solid #333'
        }}>
            {formatTime(time)}
        </div>
    );
};

const MatchControl = ({ currentMatch, onSave, onExit, onExport, onExportSquad, onExportMotM }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [matchTime, setMatchTime] = useState(0);
    const [homeScore, setHomeScore] = useState(currentMatch.scoreA || 0);
    const [awayScore, setAwayScore] = useState(currentMatch.scoreB || 0);
    const [events, setEvents] = useState(currentMatch.events || []);
    const [isFinished, setIsFinished] = useState(currentMatch.status === 'finished');

    // Selection Modal State
    const [selectingPlayerFor, setSelectingPlayerFor] = useState(null); // { team: 'A'|'B', type: 'Try', points: 5 }
    const [editingSquadFor, setEditingSquadFor] = useState(null); // 'A' or 'B'

    // Man of the Match State
    const [manOfTheMatch, setManOfTheMatch] = useState(currentMatch.manOfTheMatch || null); // { id: 'str', name: 'Name', team: 'TeamA' }
    const [showMotMSelection, setShowMotMSelection] = useState(false);

    const triggerEventSelection = (team, type, points) => {
        if (isFinished) return;
        setSelectingPlayerFor({ team, type, points });
    };

    const confirmEvent = (player) => {
        const { team, type, points } = selectingPlayerFor;

        // Manual minute override logic from modal state would go here if cleaner
        // For now relying on the modal's internal handling or defaults
    };

    // Helper to get event icon
    const getEventIcon = (type) => {
        if (type === 'Try') return '🏉';
        if (type === 'Conv') return '🎯';
        if (type === 'Pen') return '🥅';
        if (type === 'Drop') return '💧';
        if (type.includes('Yellow')) return '🟨';
        if (type.includes('Red')) return '🟥';
        if (type === 'Sub') return '🔄';
        return '•';
    };

    const handleFinish = () => {
        if (homeScore === awayScore) {
            alert("⚠️ Match Nul non autorisé ! Le score est à égalité. Veuillez jouer les prolongations/tirs au but jusqu'à avoir un vainqueur.");
            return;
        }
        setShowMotMSelection(true);
    };

    const confirmFinish = () => {
        setIsFinished(true);
        setIsPlaying(false);
        onSave({
            ...currentMatch,
            scoreA: homeScore,
            scoreB: awayScore,
            events: events,
            manOfTheMatch: manOfTheMatch,
            status: 'finished'
        });
        setShowMotMSelection(false);
    };

    const handleSquadUpdate = (newSquad) => {
        const updatedMatch = { ...currentMatch };
        if (editingSquadFor === 'A') updatedMatch.squadA = newSquad;
        else updatedMatch.squadB = newSquad;

        // Also Update scores if needed? No, squad change doesn't change score.
        // It persists events? Yes.
        onSave(updatedMatch);
        setEditingSquadFor(null);
    };

    // Players for Modal
    const activeSquad = selectingPlayerFor
        ? (selectingPlayerFor.team === 'A' ? currentMatch.squadA : currentMatch.squadB)
        : [];

    const parsedSquad = (activeSquad || []).map(pStr => {
        if (typeof pStr === 'object') return pStr;
        const parts = pStr.split(' - ');
        return { original: pStr, num: parts[0], name: parts[1] || pStr };
    });

    const [pitchViewTeam, setPitchViewTeam] = useState('A');
    const [manualMinute, setManualMinute] = useState('');

    useEffect(() => {
        if (selectingPlayerFor) {
            setManualMinute(Math.floor(matchTime / 60).toString());
        }
    }, [selectingPlayerFor, matchTime]);

    return (
        <div className="container" style={{ paddingBottom: '4rem', position: 'relative', maxWidth: '1200px', margin: '0 auto' }}>

            {/* --- SQUAD EDITING MODAL --- */}
            {editingSquadFor && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 1200, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)' }}>
                    <div style={{ width: '90%', maxHeight: '95vh', overflow: 'hidden', display: 'flex' }}>
                        <MatchSquadSelector
                            team={editingSquadFor === 'A' ? currentMatch.teamA : currentMatch.teamB}
                            initialSquad={editingSquadFor === 'A' ? currentMatch.squadA : currentMatch.squadB}
                            onSave={handleSquadUpdate}
                            onCancel={() => setEditingSquadFor(null)}
                        />
                    </div>
                </div>
            )}

            {/* --- MODAL FOR EVENT ENTRY --- */}
            {selectingPlayerFor && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)' }}>
                    <div style={{ background: '#fff', width: '500px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}>
                        <div style={{ padding: '1.5rem', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, color: '#1e293b' }}>
                                {getEventIcon(selectingPlayerFor.type)} Nouvel Événement: {selectingPlayerFor.type}
                            </h3>
                            <button onClick={() => setSelectingPlayerFor(null)} style={{ border: 'none', background: 'transparent', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                        </div>

                        <div style={{ padding: '1.5rem' }}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b' }}>Minute du fait de jeu</label>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <input
                                        type="number"
                                        value={manualMinute}
                                        onChange={(e) => setManualMinute(e.target.value)}
                                        style={{ flex: 1, padding: '0.8rem', fontSize: '1.2rem', fontWeight: 'bold', border: '2px solid #cbd5e1', borderRadius: '8px' }}
                                    />
                                    <div style={{ display: 'flex', alignItems: 'center', background: '#e2e8f0', padding: '0 1rem', borderRadius: '8px', fontWeight: 600 }}>min</div>
                                </div>
                            </div>

                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#64748b' }}>Sélectionner le Joueur Concerné</label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.8rem' }}>
                                {parsedSquad.map((p, i) => (
                                    <button key={i} onClick={() => {
                                        const { team, type, points } = selectingPlayerFor;
                                        const customTime = parseInt(manualMinute) * 60;
                                        const finalTime = isNaN(customTime) ? matchTime : customTime;

                                        const newEvent = {
                                            id: Date.now(),
                                            type,
                                            team: team === 'A' ? currentMatch.teamA.name : currentMatch.teamB.name,
                                            points,
                                            time: finalTime,
                                            playerId: p.original,
                                            playerName: p.name,
                                            playerNum: p.num
                                        };
                                        const newEvents = [newEvent, ...events];
                                        setEvents(newEvents);

                                        // Update scores based on events
                                        const newHomeScore = newEvents.filter(e => e.team === currentMatch.teamA.name).reduce((sum, e) => sum + e.points, 0);
                                        const newAwayScore = newEvents.filter(e => e.team === currentMatch.teamB.name).reduce((sum, e) => sum + e.points, 0);

                                        setHomeScore(newHomeScore);
                                        setAwayScore(newAwayScore);
                                        setSelectingPlayerFor(null);
                                    }} style={{
                                        padding: '0.8rem',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        background: '#fff',
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', gap: '8px',
                                        transition: 'all 0.2s'
                                    }}>
                                        <span style={{ fontWeight: 900, color: '#3b82f6', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px' }}>{p.num}</span>
                                        <span style={{ fontSize: '0.9rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name.split(' ').pop()}</span>
                                    </button>
                                ))}
                            </div>

                            <button
                                style={{ width: '100%', marginTop: '1rem', padding: '1rem', border: '2px dashed #cbd5e1', borderRadius: '8px', background: 'transparent', color: '#64748b', fontWeight: 600, cursor: 'pointer' }}
                                onClick={() => {
                                    const { team, type, points } = selectingPlayerFor;
                                    const customTime = parseInt(manualMinute) * 60;
                                    const finalTime = isNaN(customTime) ? matchTime : customTime;

                                    const newEvent = { id: Date.now(), type, team: team === 'A' ? currentMatch.teamA.name : currentMatch.teamB.name, points, time: finalTime, playerId: null, playerName: 'Inconnu / Collectif' };
                                    setEvents([newEvent, ...events]);
                                    if (team === 'A') setHomeScore(s => s + points);
                                    else setAwayScore(s => s + points);
                                    setSelectingPlayerFor(null);
                                }}
                            >
                                Inconnu / Action Collective
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- MODAL FOR MAN OF THE MATCH --- */}
            {showMotMSelection && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)' }}>
                    <div style={{ background: '#fff', width: '900px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column' }}>

                        <div style={{ padding: '1.5rem', background: 'linear-gradient(to right, #1e293b, #0f172a)', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h2 style={{ margin: 0, fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    🏆 Élection Homme du Match
                                </h2>
                                <p style={{ margin: '0.5rem 0 0 0', opacity: 0.8, fontSize: '0.9rem' }}>Sélectionnez le meilleur joueur de la rencontre</p>
                            </div>
                            <button onClick={() => setShowMotMSelection(false)} style={{ border: 'none', background: 'rgba(255,255,255,0.1)', color: '#fff', width: '40px', height: '40px', borderRadius: '50%', fontSize: '1.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>&times;</button>
                        </div>

                        <div style={{ flex: 1, overflowY: 'auto', padding: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                            {/* Team A */}
                            <div>
                                <h3 style={{ borderBottom: `4px solid ${currentMatch.teamA.colorPrimary}`, paddingBottom: '0.5rem', marginTop: 0 }}>
                                    {currentMatch.teamA.name}
                                </h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.8rem' }}>
                                    {(currentMatch.squadA || []).map((pStr, i) => {
                                        const parts = typeof pStr === 'string' ? pStr.split(' - ') : { num: '', name: pStr };
                                        const num = typeof pStr === 'string' ? parts[0] : '';
                                        const name = typeof pStr === 'string' ? (parts[1] || pStr) : pStr.name;
                                        const isSelected = manOfTheMatch && manOfTheMatch.name === name;

                                        return (
                                            <button key={i} onClick={() => setManOfTheMatch({ name, team: currentMatch.teamA.name, num })}
                                                style={{
                                                    padding: '0.8rem',
                                                    border: isSelected ? `2px solid ${currentMatch.teamA.colorPrimary}` : '1px solid #e2e8f0',
                                                    borderRadius: '8px',
                                                    background: isSelected ? `${currentMatch.teamA.colorPrimary}20` : '#fff',
                                                    textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
                                                    transition: 'all 0.2s',
                                                    transform: isSelected ? 'scale(1.05)' : 'none',
                                                    boxShadow: isSelected ? '0 4px 6px rgba(0,0,0,0.1)' : 'none'
                                                }}>
                                                <span style={{ fontWeight: 900, color: '#64748b', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>{num}</span>
                                                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{name.split(' ').pop()}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Team B */}
                            <div>
                                <h3 style={{ borderBottom: `4px solid ${currentMatch.teamB.colorPrimary}`, paddingBottom: '0.5rem', marginTop: 0 }}>
                                    {currentMatch.teamB.name}
                                </h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.8rem' }}>
                                    {(currentMatch.squadB || []).map((pStr, i) => {
                                        const parts = typeof pStr === 'string' ? pStr.split(' - ') : { num: '', name: pStr };
                                        const num = typeof pStr === 'string' ? parts[0] : '';
                                        const name = typeof pStr === 'string' ? (parts[1] || pStr) : pStr.name;
                                        const isSelected = manOfTheMatch && manOfTheMatch.name === name;

                                        return (
                                            <button key={i} onClick={() => setManOfTheMatch({ name, team: currentMatch.teamB.name, num })}
                                                style={{
                                                    padding: '0.8rem',
                                                    border: isSelected ? `2px solid ${currentMatch.teamB.colorPrimary}` : '1px solid #e2e8f0',
                                                    borderRadius: '8px',
                                                    background: isSelected ? `${currentMatch.teamB.colorPrimary}20` : '#fff',
                                                    textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
                                                    transition: 'all 0.2s',
                                                    transform: isSelected ? 'scale(1.05)' : 'none',
                                                    boxShadow: isSelected ? '0 4px 6px rgba(0,0,0,0.1)' : 'none'
                                                }}>
                                                <span style={{ fontWeight: 900, color: '#64748b', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>{num}</span>
                                                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{name.split(' ').pop()}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div style={{ padding: '1.5rem', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                            <button onClick={() => setShowMotMSelection(false)} style={{ padding: '0.8rem 1.5rem', border: '1px solid #cbd5e1', background: '#fff', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Annuler</button>
                            <button
                                onClick={confirmFinish}
                                disabled={!manOfTheMatch}
                                style={{
                                    padding: '0.8rem 2rem',
                                    background: manOfTheMatch ? '#10b981' : '#94a3b8',
                                    color: '#fff', border: 'none', borderRadius: '8px',
                                    cursor: manOfTheMatch ? 'pointer' : 'not-allowed',
                                    fontWeight: 700, fontSize: '1rem',
                                    display: 'flex', alignItems: 'center', gap: '0.5rem'
                                }}>
                                {manOfTheMatch ? (
                                    <><span>Valider {manOfTheMatch.name} & Terminer</span> 🏁</>
                                ) : (
                                    'Sélectionner un Joueur...'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- TOP BAR --- */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-secondary" onClick={onExit}>← Retour Liste</button>
                    <button className="btn btn-secondary" onClick={() => setEditingSquadFor('A')}>✏️ {currentMatch.teamA.abbreviation}</button>
                    <button className="btn btn-secondary" onClick={() => setEditingSquadFor('B')}>✏️ {currentMatch.teamB.abbreviation}</button>
                    <button className="btn btn-secondary" onClick={() => onExportSquad('A')}>📷 Compo {currentMatch.teamA.abbreviation}</button>
                    <button className="btn btn-secondary" onClick={() => onExportSquad('B')}>📷 Compo {currentMatch.teamB.abbreviation}</button>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        className="btn btn-secondary"
                        style={{ background: '#f59e0b', color: '#fff', border: 'none' }}
                        onClick={() => {
                            // Save current state before exporting to ensure data is up to date
                            onSave({
                                ...currentMatch,
                                scoreA: homeScore,
                                scoreB: awayScore,
                                events: events
                            });
                            onExport();
                        }}
                    >
                        📸 Exporter Résumé
                    </button>
                    {isFinished && currentMatch.manOfTheMatch && (
                        <button
                            className="btn btn-secondary"
                            style={{ background: '#facc15', color: '#000', border: 'none', fontWeight: 700 }}
                            onClick={onExportMotM}
                        >
                            ⭐ Joueur du Match
                        </button>
                    )}
                    <button className="btn btn-primary" onClick={handleFinish} disabled={isFinished} style={{ backgroundColor: isFinished ? '#94a3b8' : '' }}>
                        {isFinished ? 'Match Terminé (Validé)' : 'Terminer le Match 🏁'}
                    </button>
                </div>
            </div>

            {/* --- SCOREBOARD --- */}
            <div className="card" style={{ background: '#0f172a', color: '#fff', padding: '2rem', marginBottom: '2rem', borderRadius: '20px', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {/* Home Team */}
                    <div style={{ textAlign: 'center', flex: 1 }}>
                        {currentMatch.teamA.logo && <img src={currentMatch.teamA.logo} style={{ width: '80px', height: '80px', objectFit: 'contain', marginBottom: '1rem' }} />}
                        <h2 style={{ fontSize: '2rem', margin: 0, textTransform: 'uppercase', letterSpacing: '2px' }}>{currentMatch.teamA.name}</h2>
                    </div>

                    {/* Score Center */}
                    <div style={{ textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ fontSize: '1rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '3px' }}>
                            {isFinished ? 'SCORE FINAL' : (isPlaying ? 'EN COURS' : 'PAUSE')}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                            <span style={{ fontSize: '5rem', fontWeight: 900, lineHeight: 1 }}>{homeScore}</span>
                            <span style={{ fontSize: '3rem', color: '#64748b' }}>-</span>
                            <span style={{ fontSize: '5rem', fontWeight: 900, lineHeight: 1 }}>{awayScore}</span>
                        </div>
                        <MatchTimer isActive={isPlaying} onTick={setMatchTime} />
                        {!isFinished && (
                            <button
                                className="btn"
                                style={{
                                    background: isPlaying ? '#ef4444' : '#22c55e',
                                    color: '#fff',
                                    border: 'none',
                                    padding: '0.5rem 2rem',
                                    borderRadius: '50px',
                                    fontWeight: 700,
                                    boxShadow: '0 0 20px rgba(0,0,0,0.3)'
                                }}
                                onClick={() => setIsPlaying(!isPlaying)}
                            >
                                {isPlaying ? '⏸ PAUSE' : '▶ REPRENDRE'}
                            </button>
                        )}
                    </div>

                    {/* Away Team */}
                    <div style={{ textAlign: 'center', flex: 1 }}>
                        {currentMatch.teamB.logo && <img src={currentMatch.teamB.logo} style={{ width: '80px', height: '80px', objectFit: 'contain', marginBottom: '1rem' }} />}
                        <h2 style={{ fontSize: '2rem', margin: 0, textTransform: 'uppercase', letterSpacing: '2px' }}>{currentMatch.teamB.name}</h2>
                    </div>
                </div>
            </div>

            {/* --- CONTROLS & TIMELINE GRID --- */}
            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '2rem',
                alignItems: 'start',
                justifyContent: 'center'
            }}>

                {/* HOME ACTIONS */}
                <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '1rem', order: 1 }}>
                    <div className="card" style={{ borderTop: `6px solid ${currentMatch.teamA.colorPrimary}`, padding: '1.5rem' }}>
                        <h4 style={{ margin: '0 0 1rem 0', color: '#64748b', textTransform: 'uppercase', fontSize: '0.9rem' }}>Actions {currentMatch.teamA.abbreviation || 'DOM'}</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                            <button className="btn btn-primary" onClick={() => triggerEventSelection('A', 'Try', 5)} disabled={isFinished} style={{ gridColumn: 'span 2', padding: '1rem' }}>🏉 Essai (5)</button>
                            <button className="btn btn-secondary" onClick={() => triggerEventSelection('A', 'Conv', 2)} disabled={isFinished}>🎯 Transfo (2)</button>
                            <button className="btn btn-secondary" onClick={() => triggerEventSelection('A', 'Pen', 3)} disabled={isFinished}>🥅 Pénalité (3)</button>
                            <button className="btn btn-secondary" onClick={() => triggerEventSelection('A', 'Drop', 3)} disabled={isFinished} style={{ gridColumn: 'span 2' }}>💧 Drop (3)</button>
                            <div style={{ gridColumn: 'span 2', height: '1px', background: '#eee', margin: '0.5rem 0' }} />
                            <button className="btn btn-secondary" style={{ borderColor: '#eab308', color: '#b45309' }} onClick={() => triggerEventSelection('A', 'Yellow Card', 0)} disabled={isFinished}>🟨 Jaune</button>
                            <button className="btn btn-secondary" style={{ borderColor: '#ef4444', color: '#b91c1c' }} onClick={() => triggerEventSelection('A', 'Red Card', 0)} disabled={isFinished}>🟥 Rouge</button>
                            <button className="btn btn-secondary" onClick={() => triggerEventSelection('A', 'Sub', 0)} disabled={isFinished} style={{ gridColumn: 'span 2' }}>🔄 Remplacement</button>
                        </div>
                    </div>
                </div>

                {/* TIMELINE (Center) */}
                <div className="card" style={{ flex: '2 1 400px', minHeight: '500px', order: 2 }}>
                    <h3 style={{ borderBottom: '1px solid #eee', paddingBottom: '1rem', marginTop: 0 }}>Fil du Match</h3>
                    {events.length === 0 ? (
                        <div style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>En attente du coup d'envoi...</div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                            {events.map((event, idx) => {
                                const isHome = event.team === currentMatch.teamA.name;
                                return (
                                    <div key={event.id} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '1rem 0',
                                        borderBottom: '1px solid #f1f5f9',
                                        background: idx === 0 ? '#f8fafc' : 'transparent' // Highlight latest
                                    }}>
                                        {/* Home Side */}
                                        <div style={{ flex: 1, textAlign: 'right', opacity: isHome ? 1 : 0.3 }}>
                                            {isHome && (
                                                <>
                                                    <span style={{ fontWeight: 700 }}>{event.playerName}</span> <br />
                                                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{event.type} {event.points > 0 && `(+${event.points})`}</span>
                                                </>
                                            )}
                                        </div>

                                        {/* Timer/Icon Center */}
                                        <div style={{ width: '80px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <div style={{ fontSize: '1.5rem' }}>{getEventIcon(event.type)}</div>
                                            <div style={{ fontSize: '0.9rem', fontWeight: 900, color: '#3b82f6' }}>{Math.floor(event.time / 60)}'</div>
                                            {!isFinished && (
                                                <button
                                                    style={{ marginTop: '5px', background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.8rem' }}
                                                    onClick={() => {
                                                        if (confirm('Supprimer cet événement ?')) {
                                                            const newEvents = events.filter(e => e.id !== event.id);
                                                            setEvents(newEvents);
                                                            // Recalculate scores
                                                            const newHomeScore = newEvents.filter(e => e.team === currentMatch.teamA.name).reduce((sum, e) => sum + e.points, 0);
                                                            const newAwayScore = newEvents.filter(e => e.team === currentMatch.teamB.name).reduce((sum, e) => sum + e.points, 0);
                                                            setHomeScore(newHomeScore);
                                                            setAwayScore(newAwayScore);
                                                        }
                                                    }}
                                                >
                                                    🗑️
                                                </button>
                                            )}
                                        </div>

                                        {/* Away Side */}
                                        <div style={{ flex: 1, textAlign: 'left', opacity: !isHome ? 1 : 0.3 }}>
                                            {!isHome && (
                                                <>
                                                    <span style={{ fontWeight: 700 }}>{event.playerName}</span> <br />
                                                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{event.type} {event.points > 0 && `(+${event.points})`}</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* AWAY ACTIONS */}
                <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '1rem', order: 3 }}>
                    <div className="card" style={{ borderTop: `6px solid ${currentMatch.teamB.colorPrimary}`, padding: '1.5rem' }}>
                        <h4 style={{ margin: '0 0 1rem 0', color: '#64748b', textTransform: 'uppercase', fontSize: '0.9rem' }}>Actions {currentMatch.teamB.abbreviation || 'ADV'}</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                            <button className="btn btn-primary" onClick={() => triggerEventSelection('B', 'Try', 5)} disabled={isFinished} style={{ gridColumn: 'span 2', padding: '1rem' }}>🏉 Essai (5)</button>
                            <button className="btn btn-secondary" onClick={() => triggerEventSelection('B', 'Conv', 2)} disabled={isFinished}>🎯 Transfo (2)</button>
                            <button className="btn btn-secondary" onClick={() => triggerEventSelection('B', 'Pen', 3)} disabled={isFinished}>🥅 Pénalité (3)</button>
                            <button className="btn btn-secondary" onClick={() => triggerEventSelection('B', 'Drop', 3)} disabled={isFinished} style={{ gridColumn: 'span 2' }}>💧 Drop (3)</button>
                            <div style={{ gridColumn: 'span 2', height: '1px', background: '#eee', margin: '0.5rem 0' }} />
                            <button className="btn btn-secondary" style={{ borderColor: '#eab308', color: '#b45309' }} onClick={() => triggerEventSelection('B', 'Yellow Card', 0)} disabled={isFinished}>🟨 Jaune</button>
                            <button className="btn btn-secondary" style={{ borderColor: '#ef4444', color: '#b91c1c' }} onClick={() => triggerEventSelection('B', 'Red Card', 0)} disabled={isFinished}>🟥 Rouge</button>
                            <button className="btn btn-secondary" onClick={() => triggerEventSelection('B', 'Sub', 0)} disabled={isFinished} style={{ gridColumn: 'span 2' }}>🔄 Remplacement</button>
                        </div>
                    </div>
                </div>

            </div>

        </div>
    );
};

const Match = () => {
    const [currentMatch, setCurrentMatch] = useState(null);
    const [matches, setMatches] = useState([]);

    // Squad Selection State
    const [selectingSquadFor, setSelectingSquadFor] = useState(null); // 'A' or 'B'
    const [viewingExport, setViewingExport] = useState(false);
    const [viewingSquadExport, setViewingSquadExport] = useState(null); // 'A' or 'B'

    // Schedule Filter & Export
    const [currentMatchDayInfo, setCurrentMatchDayInfo] = useState(null);
    const [filterDate, setFilterDate] = useState('All');
    const [viewingScheduleExport, setViewingScheduleExport] = useState(false);
    const [viewingPosterExport, setViewingPosterExport] = useState(null); // match object if viewing, null otherwise
    const [viewingMotMExport, setViewingMotMExport] = useState(false);

    useEffect(() => {
        const loadMatches = () => {
            const savedMatches = storage.getMatches();
            const dayInfo = storage.getCurrentMatchDay();
            setCurrentMatchDayInfo(dayInfo);

            // Sort chronologically: Date then Time
            if (savedMatches) {
                savedMatches.sort((a, b) => {
                    const dateA = new Date(`${a.date}T${a.startTime}`);
                    const dateB = new Date(`${b.date}T${b.startTime}`);
                    return dateA - dateB;
                });
                setMatches(savedMatches);

                // Initialize filter to current match day if set to All initially
                if (filterDate === 'All' && dayInfo && dayInfo.date && dayInfo.status === 'active') {
                    setFilterDate(dayInfo.date);
                }

                // Update currentMatch if it is open
                if (currentMatch) {
                    const updatedCurrent = savedMatches.find(m => m.id === currentMatch.id);
                    if (updatedCurrent && JSON.stringify(updatedCurrent) !== JSON.stringify(currentMatch)) {
                        setCurrentMatch(updatedCurrent);
                    }
                }
            }
        };

        loadMatches();
        const unsubscribe = storage.subscribe(loadMatches);
        return () => unsubscribe();
    }, [filterDate]); // Updated dependency to re-evaluate if filterDate is default 'All'

    const handleUpdateMatch = (updatedMatch) => {
        const newMatches = matches.map(m => m.id === updatedMatch.id ? updatedMatch : m);
        // Keep sorted
        newMatches.sort((a, b) => {
            const dateA = new Date(`${a.date}T${a.startTime}`);
            const dateB = new Date(`${b.date}T${b.startTime}`);
            return dateA - dateB;
        });
        setMatches(newMatches);
        setCurrentMatch(updatedMatch); // Keep current match updated
        storage.saveMatches(newMatches);
    };

    const handleSquadSave = (squad) => {
        if (!currentMatch || !selectingSquadFor) return;

        const updatedMatch = { ...currentMatch };
        if (selectingSquadFor === 'A') updatedMatch.squadA = squad;
        else updatedMatch.squadB = squad;

        handleUpdateMatch(updatedMatch);
        setSelectingSquadFor(null);
    };

    if (currentMatch) {
        if (viewingExport) {
            return <MatchExport match={currentMatch} onClose={() => setViewingExport(false)} />;
        }

        if (viewingSquadExport) {
            const isA = viewingSquadExport === 'A';
            return (
                <MatchSquadExport
                    team={isA ? currentMatch.teamA : currentMatch.teamB}
                    squad={isA ? currentMatch.squadA : currentMatch.squadB}
                    opponentTeam={isA ? currentMatch.teamB : currentMatch.teamA}
                    matchDate={new Date(currentMatch.date)}
                    onClose={() => setViewingSquadExport(null)}
                />
            );
        }

        if (viewingMotMExport) {
            return <ManOfTheMatchExport match={currentMatch} onClose={() => setViewingMotMExport(false)} />;
        }

        // Pre-Match Setup (Squad Selection)
        if (!currentMatch.squadA || !currentMatch.squadB || currentMatch.status === 'scheduled') {
            return (
                <MatchSetup
                    match={currentMatch}
                    onUpdateMatch={handleUpdateMatch}
                    onStartMatch={() => {
                        handleUpdateMatch({ ...currentMatch, status: 'live' });
                    }}
                    onCancel={() => setCurrentMatch(null)}
                />
            );
        }

        // Step 2: Live Control
        return (
            <MatchControl
                currentMatch={currentMatch}
                onSave={handleUpdateMatch}
                onExit={() => setCurrentMatch(null)}
                onExport={() => setViewingExport(true)}
                onExportSquad={(team) => setViewingSquadExport(team)}
                onExportMotM={() => setViewingMotMExport(true)}
            />
        );
    }

    // Group matches by date for display
    const groupedMatches = matches.reduce((acc, match) => {
        const d = match.date || 'Date Inconnue';
        if (!acc[d]) acc[d] = [];
        acc[d].push(match);
        return acc;
    }, {});

    const availableDates = Object.keys(groupedMatches).sort((a, b) => new Date(a) - new Date(b));

    const displayedGroups = filterDate === 'All'
        ? groupedMatches
        : (groupedMatches[filterDate] ? { [filterDate]: groupedMatches[filterDate] } : {});

    // Build journée number map from sorted dates
    const journeeMap = {};
    availableDates.forEach((d, idx) => { journeeMap[d] = idx + 1; });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>

            {/* --- Schedule Export Modal --- */}
            {viewingScheduleExport && filterDate !== 'All' && groupedMatches[filterDate] && (
                <ScheduleExport
                    schedule={groupedMatches[filterDate]}
                    type="journee"
                    journeeDate={filterDate}
                    onClose={() => setViewingScheduleExport(false)}
                />
            )}

            {/* --- Individual Poster Export Modal --- */}
            {viewingPosterExport && (
                <MatchPosterExport
                    match={viewingPosterExport}
                    onClose={() => setViewingPosterExport(null)}
                />
            )}

            {/* --- HEADER --- */}
            <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: 'var(--color-bg-card)', padding: '1.25rem 1.5rem',
                borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                        width: '42px', height: '42px', borderRadius: '12px',
                        background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark, #1d4ed8))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.2rem', color: '#fff', boxShadow: '0 4px 12px rgba(59,130,246,0.3)'
                    }}>🏉</div>
                    <div>
                        <h2 style={{ fontSize: '1.35rem', margin: 0, fontWeight: 700, color: 'var(--color-text)' }}>
                            Jour de Match
                        </h2>
                        {currentMatchDayInfo && (
                            <span style={{
                                fontSize: '0.8rem', color: 'var(--color-text-muted)', fontWeight: 500
                            }}>
                                {currentMatchDayInfo.label} — {currentMatchDayInfo.status === 'active' ? '🟢 En cours' : '✅ Terminée'}
                            </span>
                        )}
                    </div>
                </div>

                {/* Filter & Export Controls */}
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <select
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                        style={{
                            padding: '0.6rem 1rem', borderRadius: '10px',
                            border: '1px solid var(--border-color)',
                            background: 'var(--color-bg-card)', color: 'var(--color-text)',
                            fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer'
                        }}
                    >
                        <option value="All">📅 Toutes les journées</option>
                        {availableDates.map(d => {
                            const jNum = journeeMap[d];
                            const dayMatchesForOpt = groupedMatches[d] || [];
                            const allDone = dayMatchesForOpt.length > 0 && dayMatchesForOpt.every(m => m.status === 'finished');
                            return (
                                <option key={d} value={d}>
                                    J{jNum} — {new Date(d).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })} {allDone ? '✅' : ''}
                                </option>
                            );
                        })}
                    </select>

                    <button
                        className="btn btn-primary"
                        onClick={() => setViewingPosterExport({
                            isAmical: true,
                            teamA: { name: 'DOMICILE', abbreviation: 'DOM', colorPrimary: '#3b82f6', colorSecondary: '#60a5fa' },
                            teamB: { name: 'EXTÉRIEUR', abbreviation: 'EXT', colorPrimary: '#ef4444', colorSecondary: '#f87171' },
                            date: new Date().toISOString().split('T')[0],
                            startTime: '15:00',
                            venue: 'Stade'
                        })}
                        title="Créer une affiche d'aspect premium pour un match amical"
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, background: 'linear-gradient(135deg, #f59e0b, #d97706)', border: 'none', color: '#fff', padding: '0.6rem 1rem', borderRadius: '10px' }}
                    >
                        🤝 Affiche Amicale
                    </button>

                    {filterDate !== 'All' && (
                        <button
                            className="btn btn-secondary"
                            onClick={() => setViewingScheduleExport(true)}
                            title="Exporter l'affiche de cette journée"
                            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}
                        >
                            📸 Affiche Journée
                        </button>
                    )}
                </div>
            </div>

            {matches.length === 0 && (
                <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏟️</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>Aucun match programmé</div>
                    <div style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>Créez un planning pour voir les matchs ici.</div>
                </div>
            )}

            {Object.entries(displayedGroups).map(([date, dayMatches]) => {
                const journeeNum = journeeMap[date] || '?';
                const allFinished = dayMatches.every(m => m.status === 'finished');
                const hasLive = dayMatches.some(m => m.status === 'live');
                const isActiveDay = currentMatchDayInfo && currentMatchDayInfo.date === date && currentMatchDayInfo.status === 'active';

                return (
                    <div key={date}>
                        {/* --- JOURNÉE HEADER --- */}
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: '1rem',
                            marginBottom: '1rem', padding: '0.75rem 1rem',
                            background: isActiveDay
                                ? 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(139,92,246,0.05))'
                                : 'var(--color-bg-card)',
                            borderRadius: '12px',
                            border: isActiveDay ? '1px solid rgba(59,130,246,0.2)' : '1px solid var(--border-light)',
                            boxShadow: isActiveDay ? '0 4px 16px rgba(59,130,246,0.1)' : 'none'
                        }}>
                            <div style={{
                                width: '48px', height: '48px', borderRadius: '12px',
                                background: allFinished
                                    ? 'linear-gradient(135deg, #10b981, #059669)'
                                    : hasLive
                                        ? 'linear-gradient(135deg, #ef4444, #dc2626)'
                                        : 'linear-gradient(135deg, #3b82f6, #6366f1)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: '#fff', fontWeight: 900, fontSize: '1.1rem',
                                boxShadow: `0 4px 12px ${allFinished ? 'rgba(16,185,129,0.3)' : hasLive ? 'rgba(239,68,68,0.3)' : 'rgba(59,130,246,0.3)'}`,
                                flexShrink: 0
                            }}>
                                J{journeeNum}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-text)', textTransform: 'capitalize' }}>
                                    {new Date(date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                                    {dayMatches.length} match{dayMatches.length > 1 ? 's' : ''} —{' '}
                                    {allFinished ? '✅ Terminée' : hasLive ? '🔴 En direct' : '⏳ À venir'}
                                </div>
                            </div>
                            {isActiveDay && (
                                <div style={{
                                    padding: '4px 12px', borderRadius: '20px',
                                    background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                                    color: '#fff', fontSize: '0.75rem', fontWeight: 700,
                                    letterSpacing: '0.5px', textTransform: 'uppercase'
                                }}>
                                    Journée active
                                </div>
                            )}
                        </div>

                        {/* --- MATCHES GRID --- */}
                        <div style={{ display: 'grid', gap: '0.75rem' }}>
                            {dayMatches.map(match => {
                                const isLive = match.status === 'live';
                                const isDone = match.status === 'finished';
                                return (
                                    <div key={match.id} style={{
                                        display: 'flex', alignItems: 'center', gap: '1rem',
                                        padding: '1rem 1.25rem',
                                        background: isLive
                                            ? 'linear-gradient(135deg, rgba(34,197,94,0.06), rgba(16,185,129,0.04))'
                                            : 'var(--color-bg-card)',
                                        border: isLive ? '2px solid var(--color-success)' : '1px solid var(--border-light)',
                                        borderRadius: '14px',
                                        opacity: isDone ? 0.7 : 1,
                                        transition: 'all 0.2s ease',
                                        boxShadow: isLive ? '0 4px 16px rgba(34,197,94,0.15)' : '0 1px 4px rgba(0,0,0,0.03)'
                                    }}>
                                        {/* Time Badge */}
                                        <div style={{
                                            minWidth: '56px', textAlign: 'center',
                                            padding: '8px 4px', borderRadius: '10px',
                                            background: isLive ? 'var(--color-success)' : isDone ? 'var(--color-bg-elevated, #f1f5f9)' : 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                                            color: isLive ? '#fff' : 'var(--color-text)',
                                            fontWeight: 800, fontSize: '0.85rem',
                                            boxShadow: isLive ? '0 2px 8px rgba(34,197,94,0.3)' : 'none'
                                        }}>
                                            {isLive && <div style={{ fontSize: '0.6rem', fontWeight: 700, letterSpacing: '1px', marginBottom: '2px', color: '#fff' }}>LIVE</div>}
                                            {match.startTime}
                                        </div>

                                        {/* Team A */}
                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px' }}>
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-text)' }}>{match.teamA.name}</div>
                                                {isDone && <div style={{ fontWeight: 800, fontSize: '1.3rem', color: match.scoreA > match.scoreB ? 'var(--color-primary)' : 'var(--color-text-muted)' }}>{match.scoreA}</div>}
                                            </div>
                                            {match.teamA.logo && (
                                                <img src={match.teamA.logo} style={{
                                                    width: '44px', height: '44px', objectFit: 'contain',
                                                    borderRadius: '10px', flexShrink: 0,
                                                    filter: isDone ? 'grayscale(0.3)' : 'none'
                                                }} />
                                            )}
                                        </div>

                                        {/* VS */}
                                        <div style={{
                                            width: '40px', height: '40px', borderRadius: '50%',
                                            background: isDone ? 'var(--color-bg-elevated, #f1f5f9)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            color: isDone ? 'var(--color-text-muted)' : '#fff',
                                            fontWeight: 800, fontSize: '0.7rem', flexShrink: 0,
                                            boxShadow: isDone ? 'none' : '0 3px 10px rgba(99,102,241,0.3)'
                                        }}>
                                            VS
                                        </div>

                                        {/* Team B */}
                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            {match.teamB.logo && (
                                                <img src={match.teamB.logo} style={{
                                                    width: '44px', height: '44px', objectFit: 'contain',
                                                    borderRadius: '10px', flexShrink: 0,
                                                    filter: isDone ? 'grayscale(0.3)' : 'none'
                                                }} />
                                            )}
                                            <div>
                                                <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-text)' }}>{match.teamB.name}</div>
                                                {isDone && <div style={{ fontWeight: 800, fontSize: '1.3rem', color: match.scoreB > match.scoreA ? 'var(--color-primary)' : 'var(--color-text-muted)' }}>{match.scoreB}</div>}
                                            </div>
                                        </div>

                                        {/* Pool Badge */}
                                        <div style={{
                                            padding: '4px 10px', borderRadius: '8px',
                                            background: 'var(--color-bg-elevated, #f1f5f9)',
                                            color: 'var(--color-text-muted)',
                                            fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase',
                                            letterSpacing: '0.5px', whiteSpace: 'nowrap'
                                        }}>
                                            {Object.keys(storage.getPools() || {}).length > 1 ? `Poule ${match.pool.replace('pool', '')}` : 'Poule'}
                                        </div>

                                        {/* Actions */}
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                                            <button
                                                className={`btn ${isLive ? 'btn-primary' : 'btn-secondary'}`}
                                                onClick={() => setCurrentMatch(match)}
                                                style={{
                                                    background: isLive ? 'var(--color-success)' : undefined,
                                                    borderColor: isLive ? 'var(--color-success)' : undefined,
                                                    fontWeight: 700, fontSize: '0.85rem',
                                                    padding: '0.5rem 1rem', borderRadius: '10px'
                                                }}
                                            >
                                                {isDone ? '📊 Résultat' : (isLive ? '🔴 En Direct' : '▶ Commencer')}
                                            </button>
                                            <button
                                                className="btn btn-secondary"
                                                onClick={() => setViewingPosterExport(match)}
                                                style={{
                                                    padding: '0.5rem 0.6rem', borderRadius: '10px',
                                                    fontSize: '1rem', lineHeight: 1
                                                }}
                                                title="Générer Affiches Clubs"
                                            >
                                                🎨
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default Match;
