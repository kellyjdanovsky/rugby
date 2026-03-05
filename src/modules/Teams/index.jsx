import React, { useState, useEffect } from 'react';
import TeamForm from './TeamForm';
import TeamProfile from './TeamProfile';
import storage from '../../services/storage';

const Teams = () => {
    const [teams, setTeams] = useState([]);
    const [isCreating, setIsCreating] = useState(false);
    const [editingTeam, setEditingTeam] = useState(null);
    const [viewingProfile, setViewingProfile] = useState(null);

    useEffect(() => {
        const loadTeams = () => setTeams(storage.getTeams());
        loadTeams();
        const unsubscribe = storage.subscribe(loadTeams);
        return () => unsubscribe();
    }, []);

    const handleSaveTeam = (teamData) => {
        let newTeams;
        if (editingTeam) {
            newTeams = teams.map(t => t.id === teamData.id ? teamData : t);

            // Propagate changes to Matches (e.g. if name or logo changed)
            const matches = storage.getMatches() || [];
            const updatedMatches = matches.map(m => {
                let updated = false;
                let newTeamA = m.teamA;
                let newTeamB = m.teamB;

                // Check Team A using ID if available, or name fallback (less reliable but needed for legacy)
                if (m.teamA.id === teamData.id || m.teamA.name === editingTeam.name) {
                    newTeamA = { ...m.teamA, ...teamData }; // Update cached details
                    updated = true;
                }
                // Check Team B
                if (m.teamB.id === teamData.id || m.teamB.name === editingTeam.name) {
                    newTeamB = { ...m.teamB, ...teamData };
                    updated = true;
                }

                if (updated) {
                    return { ...m, teamA: newTeamA, teamB: newTeamB };
                }
                return m;
            });

            if (JSON.stringify(matches) !== JSON.stringify(updatedMatches)) {
                storage.saveMatches(updatedMatches);
            }

            // Propagate changes to Pools (for Standings)
            const pools = storage.getPools() || {};
            let poolsUpdated = false;
            const updatedPools = { ...pools };

            Object.keys(updatedPools).forEach(poolName => {
                updatedPools[poolName] = updatedPools[poolName].map(t => {
                    if (t.id === teamData.id || t.name === editingTeam.name) {
                        poolsUpdated = true;
                        // Preserve stats if they exist in the pool object (though usually recalculated)
                        // But mostly we want to update Name, Logo, Colors
                        return { ...t, ...teamData };
                    }
                    return t;
                });
            });

            if (poolsUpdated) {
                storage.savePools(updatedPools);
            }

        } else {
            newTeams = [...teams, { ...teamData }];
        }

        setTeams(newTeams);
        storage.saveTeams(newTeams);
        setIsCreating(false);
        setEditingTeam(null);
    };

    const handleDeleteTeam = (id) => {
        if (confirm('Êtes-vous sûr de vouloir supprimer cette équipe ?')) {
            const newTeams = teams.filter(t => t.id !== id);
            setTeams(newTeams);
            storage.saveTeams(newTeams);
        }
    };

    const handleSeedTeams = () => {
        const teamNames = [
            'CRTA', 'FTAM', 'NAZARETA', 'BEMIRAY', 'XV SOLEIL', 'KAM', 'COMBRAGE',
            'BRCA', 'FAMILY', 'FTA', 'XV AVENIR', 'JRA', 'RAM', 'RCA',
            'AIGLE VERT', 'PIM', 'TFMA', 'RCM'
        ];

        const colors = [
            '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981', '#06b6d4',
            '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef', '#f43f5e',
            '#1e293b', '#475569', '#000000', '#7f1d1d', '#14532d', '#1e3a8a'
        ];

        const newTeams = [...teams];

        // Ensure directory exists for logo if we were using real files, but we reference from public
        const simulationLogo = '/images/simulation_logo.svg';

        teamNames.forEach((name, idx) => {
            // Check if exists to avoid dupes
            if (newTeams.some(t => t.name === name)) return;

            const colorPrimary = colors[idx % colors.length];
            const colorSecondary = '#ffffff'; // Simple contrast

            // Generate 35 Players
            const players = [];
            for (let i = 1; i <= 35; i++) {
                let pos = 'Remplaçant';
                if (i === 1 || i === 3) pos = 'Pilier';
                else if (i === 2) pos = 'Talonneur';
                else if (i === 4 || i === 5) pos = 'Deuxième ligne';
                else if (i === 6 || i === 7) pos = 'Troisième ligne aile';
                else if (i === 8) pos = 'Troisième ligne centre';
                else if (i === 9) pos = 'Demi de mêlée';
                else if (i === 10) pos = 'Demi d\'ouverture';
                else if (i === 11 || i === 14) pos = 'Ailier';
                else if (i === 12 || i === 13) pos = 'Centre';
                else if (i === 15) pos = 'Arrière';
                else if (i === 16) pos = 'Talonneur'; // Remplaçants simulation
                else if (i === 17 || i === 18) pos = 'Pilier';
                else if (i === 19) pos = 'Demi de mêlée';
                else if (i > 19 && i < 25) pos = 'Avants';
                else pos = 'Trois-quarts';

                // Internal format: Num - Name - Pos
                players.push(`${i} - Joueur ${name} ${i} - ${pos}`);
            }

            newTeams.push({
                id: Date.now() + idx + Math.random(),
                name: name,
                city: 'Antsirabe',
                abbreviation: name.substring(0, 4).toUpperCase(), // Allow up to 4 chars for things like FTAM
                primaryColor: colorPrimary, // Legacy field maybe?
                colorPrimary: colorPrimary, // Correct field
                colorSecondary: colorSecondary,
                logo: simulationLogo, // Use the SVG logo
                coach: 'Coach ' + name,
                players: players
            });
        });

        setTeams(newTeams);
        storage.saveTeams(newTeams);
        alert(`${teamNames.length} équipes de simulation ajoutées avec succès (Logo & Noms) !`);
    };

    return (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
            {/* Header Section - Premium Design */}
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--spacing-md)',
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 'var(--spacing-md)',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
                        <div style={{
                            width: '50px',
                            height: '50px',
                            borderRadius: 'var(--radius-xl)',
                            background: 'var(--gradient-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.5rem',
                            boxShadow: 'var(--shadow-primary)',
                        }}>🏉</div>
                        <div>
                            <h1 style={{
                                fontSize: 'var(--text-2xl)',
                                fontWeight: 800,
                                margin: 0,
                                fontFamily: 'var(--font-heading)',
                            }}>
                                Gestion des Équipes
                            </h1>
                            <p style={{
                                fontSize: 'var(--text-sm)',
                                color: 'var(--color-text-muted)',
                                margin: 0,
                            }}>
                                {teams.length} équipe{teams.length !== 1 ? 's' : ''} enregistrée{teams.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
                        <button
                            onClick={handleSeedTeams}
                            className="btn btn-secondary hover-lift"
                        >
                            ⚡ Équipes Simu
                        </button>
                        {!isCreating && !editingTeam && (
                            <button
                                onClick={() => setIsCreating(true)}
                                className="btn btn-gradient"
                            >
                                + Nouvelle Équipe
                            </button>
                        )}
                    </div>
                </div>

                {/* Stats Bar */}
                <div style={{
                    display: 'flex',
                    gap: 'var(--spacing-lg)',
                    padding: 'var(--spacing-md) var(--spacing-lg)',
                    background: 'var(--color-bg-card)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid rgba(0, 0, 0, 0.05)',
                    flexWrap: 'wrap',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            background: 'var(--color-success)',
                        }} />
                        <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                            <strong style={{ color: 'var(--color-text-main)' }}>{teams.length}</strong> équipes
                        </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            background: 'var(--color-info)',
                        }} />
                        <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                            <strong style={{ color: 'var(--color-text-main)' }}>
                                {teams.reduce((acc, t) => acc + (t.players?.length || 0), 0)}
                            </strong> joueurs
                        </span>
                    </div>
                </div>
            </div>

            {(isCreating || editingTeam) ? (
                <TeamForm
                    initialData={editingTeam}
                    onSave={handleSaveTeam}
                    onCancel={() => {
                        setIsCreating(false);
                        setEditingTeam(null);
                    }}
                />
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: 'var(--spacing-lg)',
                }}>
                    {teams.length === 0 && (
                        <div className="card" style={{
                            gridColumn: '1/-1',
                            textAlign: 'center',
                            padding: 'var(--spacing-2xl)',
                        }}>
                            <span style={{ fontSize: '4rem', display: 'block', marginBottom: 'var(--spacing-md)' }}>🏉</span>
                            <h3 style={{ marginBottom: 'var(--spacing-sm)' }}>Aucune équipe enregistrée</h3>
                            <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--spacing-lg)' }}>
                                Cliquez sur "Nouvelle Équipe" pour commencer
                            </p>
                            <button onClick={() => setIsCreating(true)} className="btn btn-gradient">
                                + Créer une équipe
                            </button>
                        </div>
                    )}

                    {teams.map((team, index) => (
                        <div
                            key={team.id}
                            className="card-stat hover-lift stagger-item"
                            style={{
                                cursor: 'pointer',
                                position: 'relative',
                                overflow: 'hidden',
                                animationDelay: `${index * 0.05}s`,
                            }}
                        >
                            {/* Color accent on top */}
                            <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                height: '4px',
                                background: `linear-gradient(90deg, ${team.colorPrimary || 'var(--color-primary)'} 0%, ${team.colorSecondary || '#fff'} 100%)`,
                            }} />

                            {/* Header with logo */}
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                marginBottom: 'var(--spacing-md)',
                                paddingTop: 'var(--spacing-sm)',
                            }}>
                                <div style={{ flex: 1 }}>
                                    <h3 style={{
                                        fontSize: 'var(--text-lg)',
                                        fontWeight: 700,
                                        marginBottom: '0.25rem',
                                        fontFamily: 'var(--font-heading)',
                                    }}>
                                        {team.name}
                                    </h3>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        flexWrap: 'wrap',
                                    }}>
                                        <span style={{
                                            fontSize: 'var(--text-sm)',
                                            color: 'var(--color-text-muted)',
                                        }}>
                                            {team.city || 'N/A'}
                                        </span>
                                        {team.abbreviation && (
                                            <span style={{
                                                padding: '2px 8px',
                                                borderRadius: 'var(--radius-full)',
                                                background: `${team.colorPrimary || 'var(--color-primary)'}20`,
                                                color: team.colorPrimary || 'var(--color-primary)',
                                                fontSize: 'var(--text-xs)',
                                                fontWeight: 700,
                                            }}>
                                                {team.abbreviation}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div style={{
                                    width: '60px',
                                    height: '60px',
                                    borderRadius: 'var(--radius-lg)',
                                    overflow: 'hidden',
                                    border: '2px solid rgba(0,0,0,0.05)',
                                    flexShrink: 0,
                                }}>
                                    {team.logo ? (
                                        <img
                                            src={team.logo}
                                            alt={team.name}
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'contain',
                                            }}
                                        />
                                    ) : (
                                        <div style={{
                                            width: '100%',
                                            height: '100%',
                                            background: `linear-gradient(135deg, ${team.colorPrimary || '#1e293b'} 50%, ${team.colorSecondary || '#fff'} 50%)`,
                                        }} />
                                    )}
                                </div>
                            </div>

                            {/* Team Info */}
                            <div style={{
                                display: 'flex',
                                gap: 'var(--spacing-lg)',
                                marginBottom: 'var(--spacing-md)',
                                padding: 'var(--spacing-sm) 0',
                                borderTop: '1px solid rgba(0,0,0,0.05)',
                                borderBottom: '1px solid rgba(0,0,0,0.05)',
                            }}>
                                <div>
                                    <div style={{
                                        fontSize: 'var(--text-xl)',
                                        fontWeight: 800,
                                        color: 'var(--color-primary)',
                                    }}>
                                        {team.players?.length || 0}
                                    </div>
                                    <div style={{
                                        fontSize: 'var(--text-xs)',
                                        color: 'var(--color-text-muted)',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em',
                                    }}>
                                        Joueurs
                                    </div>
                                </div>
                                <div>
                                    <div style={{
                                        fontSize: 'var(--text-sm)',
                                        fontWeight: 600,
                                        color: 'var(--color-text-main)',
                                    }}>
                                        {team.coach || 'N/A'}
                                    </div>
                                    <div style={{
                                        fontSize: 'var(--text-xs)',
                                        color: 'var(--color-text-muted)',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.05em',
                                    }}>
                                        Entraîneur
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr auto',
                                gap: 'var(--spacing-sm)',
                            }}>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setViewingProfile(team)}
                                    style={{ fontSize: 'var(--text-sm)' }}
                                >
                                    📇 Profil
                                </button>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setEditingTeam(team)}
                                    style={{ fontSize: 'var(--text-sm)' }}
                                >
                                    ✏️ Modifier
                                </button>
                                <button
                                    className="btn btn-danger"
                                    onClick={() => handleDeleteTeam(team.id)}
                                    style={{ padding: '0.5rem 0.75rem' }}
                                >
                                    🗑️
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {viewingProfile && (
                <TeamProfile team={viewingProfile} onClose={() => setViewingProfile(null)} />
            )}
        </div>
    );
};

export default Teams;
