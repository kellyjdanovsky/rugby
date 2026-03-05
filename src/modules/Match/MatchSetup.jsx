import React, { useState } from 'react';
import MatchSquadSelector from './MatchSquadSelector';
import MatchSquadExport from './MatchSquadExport';

const MatchSetup = ({ match, onUpdateMatch, onStartMatch, onCancel }) => {
    const [editingTeam, setEditingTeam] = useState(null); // 'A' or 'B'
    const [exportingTeam, setExportingTeam] = useState(null); // 'A' or 'B'

    // Helper to get count
    const getCount = (squad) => squad ? squad.length : 0;

    const handleSaveSquad = (squad) => {
        const updatedMatch = { ...match };
        if (editingTeam === 'A') updatedMatch.squadA = squad;
        else updatedMatch.squadB = squad;

        onUpdateMatch(updatedMatch);
        setEditingTeam(null);
    };

    // Allow start even if incomplete as per user request
    const isReady = true;

    if (exportingTeam) {
        const team = exportingTeam === 'A' ? match.teamA : match.teamB;
        const squad = exportingTeam === 'A' ? match.squadA : match.squadB;
        const opponent = exportingTeam === 'A' ? match.teamB : match.teamA;

        return (
            <MatchSquadExport
                team={team}
                squad={squad || []}
                opponentTeam={opponent}
                matchDate={new Date()} // In real app, match.date
                onClose={() => setExportingTeam(null)}
            />
        );
    }

    if (editingTeam) {
        return (
            <MatchSquadSelector
                team={editingTeam === 'A' ? match.teamA : match.teamB}
                initialSquad={editingTeam === 'A' ? match.squadA : match.squadB}
                onSave={handleSaveSquad}
                onCancel={() => setEditingTeam(null)}
            />
        );
    }

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button className="btn btn-secondary" onClick={onCancel}>← Retour</button>
                <h2 style={{ margin: 0, textTransform: 'uppercase', letterSpacing: '2px' }}>Préparation du Match</h2>
                <button
                    className="btn btn-primary"
                    disabled={!isReady}
                    onClick={onStartMatch}
                    style={{ padding: '0.8rem 2rem', fontSize: '1.2rem', fontWeight: 'bold' }}
                >
                    COUP D'ENVOI 🏉
                </button>
            </div>

            {/* Split View */}
            <div style={{ display: 'flex', gap: '2rem', flex: 1, alignItems: 'stretch' }}>

                {/* Team A Card */}
                <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', borderTop: `6px solid ${match.teamA.colorPrimary}`, position: 'relative' }}>
                    <div style={{ textAlign: 'center', padding: '1rem' }}>
                        {match.teamA.logo && <img src={match.teamA.logo} style={{ width: '80px', height: '80px', objectFit: 'contain', marginBottom: '1rem' }} />}
                        <h3 style={{ fontSize: '2rem', margin: 0 }}>{match.teamA.name}</h3>
                    </div>

                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ fontSize: '4rem', fontWeight: 900, color: getCount(match.squadA) === 23 ? '#10b981' : '#94a3b8' }}>
                            {getCount(match.squadA)}
                            <span style={{ fontSize: '1.5rem', color: '#94a3b8' }}>/23</span>
                        </div>
                        <p style={{ color: '#64748b' }}>Joueurs sélectionnés</p>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto' }}>
                        <button className="btn btn-secondary" onClick={() => setEditingTeam('A')} style={{ flex: 1 }}>
                            {match.squadA ? 'Modifier Équipe' : 'Sélectionner Équipe'}
                        </button>
                        {match.squadA && (
                            <button className="btn btn-secondary" onClick={() => setExportingTeam('A')} style={{ background: '#fef3c7', borderColor: '#f59e0b', color: '#b45309' }}>
                                📸
                            </button>
                        )}
                    </div>
                </div>

                {/* VS Divider */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                    <div style={{ width: '2px', height: '40px', background: '#e2e8f0' }}></div>
                    <div style={{ padding: '1rem', background: '#f1f5f9', borderRadius: '50%', fontWeight: 'bold', color: '#64748b' }}>VS</div>
                    <div style={{ width: '2px', height: '40px', background: '#e2e8f0' }}></div>
                </div>

                {/* Team B Card */}
                <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', borderTop: `6px solid ${match.teamB.colorPrimary}`, position: 'relative' }}>
                    <div style={{ textAlign: 'center', padding: '1rem' }}>
                        {match.teamB.logo && <img src={match.teamB.logo} style={{ width: '80px', height: '80px', objectFit: 'contain', marginBottom: '1rem' }} />}
                        <h3 style={{ fontSize: '2rem', margin: 0 }}>{match.teamB.name}</h3>
                    </div>

                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ fontSize: '4rem', fontWeight: 900, color: getCount(match.squadB) === 23 ? '#10b981' : '#94a3b8' }}>
                            {getCount(match.squadB)}
                            <span style={{ fontSize: '1.5rem', color: '#94a3b8' }}>/23</span>
                        </div>
                        <p style={{ color: '#64748b' }}>Joueurs sélectionnés</p>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto' }}>
                        <button className="btn btn-secondary" onClick={() => setEditingTeam('B')} style={{ flex: 1 }}>
                            {match.squadB ? 'Modifier Équipe' : 'Sélectionner Équipe'}
                        </button>
                        {match.squadB && (
                            <button className="btn btn-secondary" onClick={() => setExportingTeam('B')} style={{ background: '#fef3c7', borderColor: '#f59e0b', color: '#b45309' }}>
                                📸
                            </button>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default MatchSetup;
