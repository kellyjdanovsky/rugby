
import React, { useState, useEffect } from 'react';
import storage from '../../services/storage';
import { calculateStandings } from './utils';
import logic from './QualificationLogic';
import PhasesFinalesExport from './PhasesFinalesExport';
import FinalsPlanningExport from './FinalsPlanningExport';
import './PhasesFinales.css';

const BracketMatch = ({ match, onUpdateScore, onFinish, onEditMatch, onUpdateDate, allTeams }) => {
    if (!match) return <div className="match-card empty">TBD</div>;

    const isFinished = match.status === 'finished';
    const [isEditing, setIsEditing] = React.useState(false);

    // Only QF matches are editable for Teams directly (unless we want to force edit others)
    const canEditTeams = match.id.startsWith('qf');

    const handleSaveEdit = () => {
        setIsEditing(false);
    };

    return (
        <div className={`match-card ${isFinished ? 'finished' : ''}`}>
            {/* Header / Date */}
            <div className="flex justify-between items-start mb-2">
                <div className="match-label">{match.label}</div>
                {!isFinished && (
                    <div className="flex gap-1">
                        <button
                            className="text-xs text-blue-500 hover:text-blue-700"
                            onClick={() => setIsEditing(!isEditing)}
                            title="Modifier"
                        >
                            ✏️
                        </button>
                    </div>
                )}
            </div>

            {isEditing && (
                <div className="edit-panel mb-2 p-2 bg-gray-50 rounded text-sm">
                    {canEditTeams && (
                        <div className="flex flex-col gap-2 mb-2">
                            <select
                                className="input-xs"
                                value={match.teamA.id || ''}
                                onChange={(e) => {
                                    const t = allTeams.find(x => x.id === e.target.value);
                                    if (t) onEditMatch(match.id, 'teamA', t);
                                }}
                            >
                                <option value="">Sélectionner Equipe A</option>
                                {allTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                            <select
                                className="input-xs"
                                value={match.teamB.id || ''}
                                onChange={(e) => {
                                    const t = allTeams.find(x => x.id === e.target.value);
                                    if (t) onEditMatch(match.id, 'teamB', t);
                                }}
                            >
                                <option value="">Sélectionner Equipe B</option>
                                {allTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                        </div>
                    )}
                    <div className="flex flex-col gap-1">
                        <label className="text-xs text-gray-500">Date</label>
                        <input
                            type="date"
                            className="input-xs"
                            value={match.date || ''}
                            onChange={(e) => onUpdateDate(match.id, 'date', e.target.value)}
                        />
                        <input
                            type="time"
                            className="input-xs"
                            value={match.time || ''}
                            onChange={(e) => onUpdateDate(match.id, 'time', e.target.value)}
                        />
                    </div>
                </div>
            )}

            {!isEditing && match.date && (
                <div className="match-date-display text-xs text-center text-gray-400 mb-2">
                    {new Date(match.date).toLocaleDateString('fr-FR')} {match.time && `- ${match.time}`}
                </div>
            )}

            <div className="team-row">
                <div className="team-info">
                    {match.teamA.logo ? (
                        <img src={match.teamA.logo} alt={match.teamA.name} className="team-logo" />
                    ) : (
                        <div className="team-logo" style={{ backgroundColor: match.teamA.colorPrimary || '#ddd' }} />
                    )}
                    <span className="team-name">{match.teamA.abbreviation || match.teamA.name}</span>
                    {isFinished && Number(match.scoreA) > Number(match.scoreB) && <span className="winner-indicator">👑</span>}
                </div>
                {isFinished ? (
                    <span className="score-display font-bold text-lg">{match.scoreA}</span>
                ) : (
                    <input
                        className="score-input"
                        value={match.scoreA}
                        onChange={(e) => onUpdateScore(match.id, 'scoreA', e.target.value)}
                        placeholder="0"
                    />
                )}
            </div>

            <div className="team-row">
                <div className="team-info">
                    {match.teamB.logo ? (
                        <img src={match.teamB.logo} alt={match.teamB.name} className="team-logo" />
                    ) : (
                        <div className="team-logo" style={{ backgroundColor: match.teamB.colorPrimary || '#ddd' }} />
                    )}
                    <span className="team-name">{match.teamB.abbreviation || match.teamB.name}</span>
                    {isFinished && Number(match.scoreB) > Number(match.scoreA) && <span className="winner-indicator">👑</span>}
                </div>
                {isFinished ? (
                    <span className="score-display font-bold text-lg">{match.scoreB}</span>
                ) : (
                    <input
                        className="score-input"
                        value={match.scoreB}
                        onChange={(e) => onUpdateScore(match.id, 'scoreB', e.target.value)}
                        placeholder="0"
                    />
                )}
            </div>

            {!isFinished && (match.scoreA !== '' && match.scoreB !== '') && (
                <div className="match-actions">
                    <button className="btn btn-primary btn-sm" onClick={() => onFinish(match)}>Terminer</button>
                </div>
            )}
        </div>
    );
};

const PhasesFinales = () => {
    const [bracket, setBracket] = useState({ qf: [], sf: [], final: null });
    const [standings, setStandings] = useState({});
    const [pools, setPools] = useState({});
    const [allTeams, setAllTeams] = useState([]);

    // UI State
    const [viewingExport, setViewingExport] = useState(null); // 'bracket' or 'planning'


    useEffect(() => {
        const load = () => {
            const savedFinals = storage.getFinals();
            const savedPools = storage.getPools();
            const savedMatches = storage.getMatches();
            const calculatedStandings = calculateStandings(savedMatches, savedPools);

            setBracket(savedFinals);
            setPools(savedPools);
            // Collect all teams for dropdowns
            const teams = Object.values(savedPools).flat();
            setAllTeams(teams);

            setStandings(calculatedStandings);

        };
        load();
        const unsub = storage.subscribe(load);
        return () => unsub();
    }, []);

    const generateBracket = () => {
        if (Object.keys(standings).length === 0) {
            alert("Aucun classement disponible pour générer les phases finales.");
            return;
        }

        const qfMatchups = logic.startQualification(standings);
        if (qfMatchups.length === 0) {
            alert("Impossible de générer le tableau. Vérifiez les poules.");
            return;
        }

        // Initialize Matches with default structure
        const qf = qfMatchups.map(m => ({
            ...m,
            scoreA: '',
            scoreB: '',
            status: 'pending'
        }));

        // Initialize SF placeholders
        const sf = [
            { id: 'sf1', label: 'Demi-Finale 1', teamA: { name: 'V qf1' }, teamB: { name: 'V qf2' }, scoreA: '', scoreB: '', status: 'pending' },
            { id: 'sf2', label: 'Demi-Finale 2', teamA: { name: 'V qf3' }, teamB: { name: 'V qf4' }, scoreA: '', scoreB: '', status: 'pending' }
        ];

        // Final placeholder
        const final = { id: 'final', label: 'FINALE', teamA: { name: 'V sf1' }, teamB: { name: 'V sf2' }, scoreA: '', scoreB: '', status: 'pending' };

        const newBracket = { qf, sf, final };
        setBracket(newBracket);
        storage.saveFinals(newBracket);
    };

    const updateScore = (matchId, field, value) => {
        // Search in all levels
        const newBracket = { ...bracket };
        let found = false;

        // QF
        newBracket.qf = newBracket.qf.map(m => {
            if (m.id === matchId) { found = true; return { ...m, [field]: value }; }
            return m;
        });

        // SF
        if (!found) {
            newBracket.sf = newBracket.sf.map(m => {
                if (m.id === matchId) { found = true; return { ...m, [field]: value }; }
                return m;
            });
        }

        // Final
        if (!found && newBracket.final && newBracket.final.id === matchId) {
            newBracket.final = { ...newBracket.final, [field]: value };
        }

        storage.saveFinals(newBracket);
    };

    const updateMatchAttribute = (matchId, field, value) => {
        const newBracket = { ...bracket };
        let found = false;

        // Helper to update
        const updater = (m) => {
            if (m.id === matchId) { found = true; return { ...m, [field]: value }; }
            return m;
        };

        newBracket.qf = newBracket.qf.map(updater);
        if (!found) newBracket.sf = newBracket.sf.map(updater);
        if (!found && newBracket.final && newBracket.final.id === matchId) {
            newBracket.final = { ...newBracket.final, [field]: value };
        }

        setBracket(newBracket);
        storage.saveFinals(newBracket);
    };

    const promoteWinner = (match) => {
        // 1. Mark match as finished
        const newBracket = { ...bracket };
        let winner = Number(match.scoreA) > Number(match.scoreB) ? match.teamA : match.teamB;
        if (Number(match.scoreA) === Number(match.scoreB)) {
            // Draw? Handle extra time logic? For now assume User resolves draw manually?
            // Alert user
            alert("Match nul non supporté pour avancement. Veuillez départager.");
            return;
        }

        // Update current match status
        const updateStatus = (list) => list.map(m => m.id === match.id ? { ...m, status: 'finished' } : m);

        if (match.id.startsWith('qf')) {
            newBracket.qf = updateStatus(newBracket.qf);

            // Promote to SF
            // qf1 -> sf1 (TeamA), qf2 -> sf1 (TeamB) -- Wait, standard bracket often:
            // 1v8 (qf1) vs 4v5 (qf2) -> win vs win
            // So qf1 winner -> sf1 TeamA
            // qf2 winner -> sf1 TeamB
            // qf3 winner -> sf2 TeamA
            // qf4 winner -> sf2 TeamB

            // Map IDs
            const map = {
                'qf1': { stage: 'sf', index: 0, slot: 'teamA' },
                'qf2': { stage: 'sf', index: 0, slot: 'teamB' },
                'qf3': { stage: 'sf', index: 1, slot: 'teamA' },
                'qf4': { stage: 'sf', index: 1, slot: 'teamB' }
            };

            const dest = map[match.id];
            if (dest) {
                newBracket.sf[dest.index][dest.slot] = winner;
                // Reset status of next match if it was finished? No, keep it pending until played.
            }
        } else if (match.id.startsWith('sf')) {
            newBracket.sf = updateStatus(newBracket.sf);

            // Promote to Final
            // sf1 -> Final TeamA
            // sf2 -> Final TeamB
            const map = {
                'sf1': 'teamA',
                'sf2': 'teamB'
            };
            const slot = map[match.id];
            if (slot && newBracket.final) {
                newBracket.final[slot] = winner;
            }
        } else if (match.id === 'final') {
            newBracket.final = { ...newBracket.final, status: 'finished' };
        }

        setBracket(newBracket);
        storage.saveFinals(newBracket);
    };

    const hasBracket = bracket && bracket.qf && bracket.qf.length > 0;

    return (
        <div className="animate-fade-in space-y-6">
            <div className="section-header">
                <div className="section-title">
                    <span className="section-title-icon">🏆</span>
                    <span>Phases Finales</span>
                </div>
                {!hasBracket && (
                    <button className="btn btn-primary" onClick={generateBracket}>
                        🪄 Générer le Tableau
                    </button>
                )}
                {hasBracket && (
                    <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm" onClick={() => setViewingExport('planning')}>
                            📅 Planning Export
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => setViewingExport('bracket')}>
                            📸 Tableau Export
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => { if (confirm('Réinitialiser le tableau?')) { setBracket({ qf: [], sf: [], final: null }); storage.saveFinals({ qf: [], sf: [], final: null }); } }}>
                            🔄 Réinitialiser
                        </button>
                    </div>
                )}
            </div>

            {viewingExport === 'bracket' && (
                <PhasesFinalesExport
                    bracket={bracket}
                    tournamentName={storage.getSettings().tournamentName}
                    onClose={() => setViewingExport(null)}
                />
            )}

            {viewingExport === 'planning' && (
                <FinalsPlanningExport
                    bracket={bracket}
                    tournamentName={storage.getSettings().tournamentName}
                    onClose={() => setViewingExport(null)}
                />
            )}


            {hasBracket ? (
                <div className="bracket-container">
                    <div className="bracket-column">
                        <div className="bracket-title">Quarts</div>
                        {bracket.qf.map(m => (
                            <BracketMatch
                                key={m.id}
                                match={m}
                                allTeams={allTeams}
                                onUpdateScore={updateScore}
                                onUpdateDate={updateMatchAttribute}
                                onEditMatch={updateMatchAttribute}
                                onFinish={promoteWinner}
                            />
                        ))}
                    </div>

                    <div className="bracket-column semis">
                        <div className="bracket-title">Demi-Finales</div>
                        {bracket.sf.map(m => (
                            <BracketMatch
                                key={m.id}
                                match={m}
                                allTeams={allTeams}
                                onUpdateScore={updateScore}
                                onUpdateDate={updateMatchAttribute}
                                onEditMatch={updateMatchAttribute}
                                onFinish={promoteWinner}
                            />
                        ))}
                    </div>

                    <div className="bracket-column final">
                        <div className="bracket-title text-yellow-500">Finale</div>
                        {bracket.final && (
                            <BracketMatch
                                match={bracket.final}
                                allTeams={allTeams}
                                onUpdateScore={updateScore}
                                onUpdateDate={updateMatchAttribute}
                                onEditMatch={updateMatchAttribute}
                                onFinish={promoteWinner}
                            />
                        )}
                    </div>
                </div>
            ) : (
                <div className="card empty-state">
                    <span className="empty-state-icon">📋</span>
                    <span className="empty-state-title">En attente de génération</span>
                    <span className="empty-state-description">Les phases finales n'ont pas encore été générées. Assurez-vous que les matchs de poules sont terminés.</span>
                </div>
            )}
        </div>
    );
};

export default PhasesFinales;
