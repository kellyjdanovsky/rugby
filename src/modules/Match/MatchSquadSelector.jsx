import React, { useState, useEffect } from 'react';
import MatchSquadExport from './MatchSquadExport';

const MatchSquadSelector = ({ team, initialSquad, onSave, onCancel }) => {

    // Standard Rugby Positions 1-15
    const RUGBY_POSITIONS_1_15 = [
        "Pilier gauche", "Talonneur", "Pilier droit",
        "Deuxième ligne", "Deuxième ligne",
        "Troisième ligne aile", "Troisième ligne aile", "Numéro 8",
        "Demi de mêlée", "Demi d’ouverture",
        "Ailier gauche", "Centre", "Centre", "Ailier droit", "Arrière"
    ];

    // players string format: "1 - Name - Pos"
    // We need to parse them to objects for easier handling
    const parsePlayer = (pStr) => {
        if (!pStr) return { id: Math.random(), name: 'Unknown', pos: '?' };
        if (typeof pStr === 'object') {
            return {
                original: pStr.original || `${pStr.num} - ${pStr.name} - ${pStr.pos}`,
                num: pStr.num,
                name: pStr.name,
                pos: pStr.pos
            };
        }

        const parts = pStr.split(' - ');
        if (parts.length >= 2) {
            return {
                original: pStr,
                num: parts[0].trim(),
                name: parts[1].trim(),
                pos: parts[2] ? parts[2].trim() : 'Joueur'
            };
        }
        return { original: pStr, num: '0', name: pStr, pos: 'Joueur' };
    };

    const allPlayers = (team.players || []).map(parsePlayer);

    // Initialize state
    const [selected, setSelected] = useState(() => {
        const slots = Array(23).fill(null);
        if (initialSquad && initialSquad.length > 0) {
            initialSquad.forEach(s => {
                const p = parsePlayer(s);
                // Try to place player in their numbered slot if possible
                const idx = parseInt(p.num) - 1;
                if (!isNaN(idx) && idx >= 0 && idx < 23) {
                    if (p.name.includes('(C)')) {
                        p.name = p.name.replace('(C)', '').trim();
                    }
                    slots[idx] = p;
                } else {
                    // Find first empty slot
                    const firstEmpty = slots.findIndex(x => x === null);
                    if (firstEmpty !== -1) slots[firstEmpty] = p;
                }
            });
        }
        return slots;
    });

    const [available, setAvailable] = useState(() => {
        const selectedNames = selected.filter(p => p !== null).map(p => p.name);
        return allPlayers.filter(p => !selectedNames.includes(p.name));
    });

    const [captainId, setCaptainId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");

    // Initialize Captain ID from initialSquad
    useEffect(() => {
        if (initialSquad) {
            const captainStr = initialSquad.find(s => typeof s === 'string' && s.includes('(C)'));
            if (captainStr) {
                const parsed = parsePlayer(captainStr);
                setCaptainId(parsed.num);
            }
        }
    }, [initialSquad]);

    const moveToSelected = (p) => {
        const firstEmptyIndex = selected.findIndex(s => s === null);

        if (firstEmptyIndex === -1) {
            alert("La feuille de match est complète (23 joueurs) !");
            return;
        }

        const newNum = (firstEmptyIndex + 1).toString();
        let newPos = 'Finisseur';
        if (firstEmptyIndex < 15) {
            newPos = RUGBY_POSITIONS_1_15[firstEmptyIndex];
        }

        const playerWithRole = {
            ...p,
            num: newNum,
            pos: newPos
        };

        const newSelected = [...selected];
        newSelected[firstEmptyIndex] = playerWithRole;
        setSelected(newSelected);

        setAvailable(available.filter(x => x !== p));
    };

    const moveToAvailable = (p) => {
        const newSelected = selected.map(s => (s && s.name === p.name) ? null : s);
        setSelected(newSelected);

        if (captainId === p.num) setCaptainId(null);

        setAvailable([...available, { ...p, num: '?', pos: 'Joueur' }].sort((a, b) => a.name.localeCompare(b.name)));
    };

    const toggleCaptain = (e, player) => {
        e.stopPropagation();
        setCaptainId(prev => prev === player.num ? null : player.num);
    };

    const handleSave = () => {
        const activePlayers = selected.filter(s => s !== null);

        const squadStrings = activePlayers.map(s => {
            let name = s.name;
            if (s.num === captainId) {
                name = `${name} (C)`;
            }
            return `${s.num} - ${name} - ${s.pos}`;
        });

        onSave(squadStrings);
    };

    const filteredAvailable = available.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.pos.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{
            maxWidth: '1200px',
            margin: '0 auto',
            height: '90vh',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            overflow: 'hidden'
        }}>
            {/* Header */}
            <div style={{
                padding: '1.5rem',
                background: `linear-gradient(135deg, ${team.colorPrimary || '#1e3a8a'} 0%, #1e293b 100%)`,
                color: 'white',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold' }}>Sélection des 23</h2>
                    <p style={{ margin: '0.25rem 0 0 0', opacity: 0.8, fontSize: '0.9rem' }}>Équipe: {team.name}</p>
                </div>
                <div style={{
                    background: 'rgba(255,255,255,0.2)',
                    padding: '0.5rem 1rem',
                    borderRadius: '8px',
                    fontWeight: 'bold',
                    fontSize: '1.2rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    <span>{selected.filter(p => p !== null).length} / 23</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 'normal' }}>joueurs</span>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden', padding: '1.5rem', gap: '1.5rem', background: '#f8fafc' }}>

                {/* Available - Left Column */}
                <div style={{
                    flex: '0 0 320px',
                    display: 'flex',
                    flexDirection: 'column',
                    background: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden'
                }}>
                    <div style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0', background: '#f1f5f9' }}>
                        <h4 style={{ margin: '0 0 0.75rem 0', color: '#334155', display: 'flex', justifyContent: 'space-between' }}>
                            <span>Joueurs Disponibles</span>
                            <span style={{ background: '#e2e8f0', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8rem' }}>{available.length}</span>
                        </h4>

                        {/* Search Bar */}
                        <div style={{ position: 'relative' }}>
                            <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                                🔍
                            </span>
                            <input
                                type="text"
                                placeholder="Rechercher un joueur..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '0.6rem 0.6rem 0.6rem 2.2rem',
                                    borderRadius: '8px',
                                    border: '1px solid #cbd5e1',
                                    fontSize: '0.9rem',
                                    outline: 'none',
                                    transition: 'border-color 0.2s',
                                    backgroundColor: '#fff',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {filteredAvailable.length === 0 ? (
                            <div style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem 1rem', fontStyle: 'italic' }}>
                                Aucun joueur trouvé
                            </div>
                        ) : (
                            filteredAvailable.map((p, i) => (
                                <div
                                    key={i}
                                    onClick={() => moveToSelected(p)}
                                    style={{
                                        padding: '0.75rem',
                                        background: 'white',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        transition: 'all 0.2s',
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.borderColor = team.colorPrimary || '#3b82f6';
                                        e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
                                        e.currentTarget.style.transform = 'translateY(-1px)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.borderColor = '#e2e8f0';
                                        e.currentTarget.style.boxShadow = 'none';
                                        e.currentTarget.style.transform = 'none';
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <div style={{
                                            width: '32px', height: '32px',
                                            borderRadius: '50%', background: '#f1f5f9',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            color: '#64748b', fontWeight: 'bold', fontSize: '0.8rem'
                                        }}>
                                            {p.name.substring(0, 2).toUpperCase()}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.95rem' }}>{p.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>#{p.num} • {p.pos}</div>
                                        </div>
                                    </div>
                                    <div style={{
                                        width: '28px', height: '28px', borderRadius: '50%',
                                        background: '#ecfdf5', color: '#10b981',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontWeight: 'bold', fontSize: '1.2rem'
                                    }}>
                                        +
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Selected - Right Area */}
                <div style={{ flex: 1, display: 'flex', gap: '1.5rem', overflow: 'hidden' }}>

                    {/* Starters 1-15 */}
                    <div style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        background: 'white',
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                        overflow: 'hidden'
                    }}>
                        <div style={{ padding: '0.75rem 1rem', background: '#eff6ff', borderBottom: '2px solid #3b82f6' }}>
                            <h4 style={{ margin: 0, color: '#1e3a8a', textAlign: 'center', fontWeight: 600 }}>Titulaires (1 - 15)</h4>
                        </div>
                        <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {RUGBY_POSITIONS_1_15.map((role, i) => {
                                const player = selected[i];
                                return (
                                    <div key={i} style={{
                                        display: 'flex',
                                        alignItems: 'stretch',
                                        background: player ? 'white' : '#f8fafc',
                                        borderRadius: '8px',
                                        border: `1px solid ${player ? '#cbd5e1' : '#e2e8f0'}`,
                                        borderLeft: player ? `4px solid ${team.colorPrimary || '#3b82f6'}` : '4px solid #cbd5e1',
                                        transition: 'all 0.2s',
                                        overflow: 'hidden'
                                    }}>
                                        {/* Number & Role */}
                                        <div style={{
                                            width: '80px',
                                            background: '#f1f5f9',
                                            padding: '0.5rem',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            borderRight: '1px solid #e2e8f0',
                                            flexShrink: 0
                                        }}>
                                            <span style={{ fontWeight: 800, fontSize: '1.2rem', color: '#475569' }}>{i + 1}</span>
                                            <span style={{ fontSize: '0.65rem', textAlign: 'center', color: '#64748b', lineHeight: 1.1, marginTop: '2px' }}>{role}</span>
                                        </div>

                                        {/* Player Info */}
                                        {player ? (
                                            <div style={{
                                                flex: 1,
                                                padding: '0.5rem 0.75rem',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center'
                                            }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <strong style={{ color: '#1e293b', fontSize: '0.95rem' }}>{player.name}</strong>
                                                    {captainId === player.num && (
                                                        <span style={{
                                                            background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
                                                            color: 'white', fontSize: '0.7rem', padding: '2px 6px',
                                                            borderRadius: '12px', fontWeight: 'bold',
                                                            boxShadow: '0 2px 4px rgba(245, 158, 11, 0.3)'
                                                        }}>CAP</span>
                                                    )}
                                                </div>
                                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                                    <button
                                                        onClick={(e) => toggleCaptain(e, player)}
                                                        title="Désigner Capitaine"
                                                        style={{
                                                            background: captainId === player.num ? '#f59e0b' : '#f1f5f9',
                                                            color: captainId === player.num ? '#fff' : '#64748b',
                                                            border: 'none', borderRadius: '50%',
                                                            width: '28px', height: '28px',
                                                            fontSize: '0.85rem', cursor: 'pointer', fontWeight: 'bold',
                                                            display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center',
                                                            transition: 'all 0.2s'
                                                        }}
                                                    >
                                                        C
                                                    </button>
                                                    <button
                                                        onClick={() => moveToAvailable(player)}
                                                        style={{
                                                            background: '#fee2e2', color: '#ef4444',
                                                            border: 'none', borderRadius: '50%',
                                                            width: '28px', height: '28px',
                                                            fontSize: '1rem', cursor: 'pointer', fontWeight: 'bold',
                                                            display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center',
                                                            transition: 'all 0.2s'
                                                        }}
                                                        title="Retirer"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div style={{ flex: 1, padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', color: '#94a3b8', fontStyle: 'italic', fontSize: '0.9rem' }}>
                                                Sélectionner un joueur...
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Finishers 16-23 */}
                    <div style={{
                        flex: '0 0 35%',
                        display: 'flex',
                        flexDirection: 'column',
                        background: 'white',
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                        overflow: 'hidden'
                    }}>
                        <div style={{ padding: '0.75rem 1rem', background: '#ecfdf5', borderBottom: '2px solid #10b981' }}>
                            <h4 style={{ margin: 0, color: '#064e3b', textAlign: 'center', fontWeight: 600 }}>Finisseurs (16 - 23)</h4>
                        </div>
                        <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {Array.from({ length: 8 }).map((_, idx) => {
                                const realIdx = 15 + idx; // 15 to 22
                                const player = selected[realIdx];

                                return (
                                    <div key={realIdx} style={{
                                        display: 'flex',
                                        alignItems: 'stretch',
                                        background: player ? 'white' : '#f8fafc',
                                        borderRadius: '8px',
                                        border: `1px solid ${player ? '#cbd5e1' : '#e2e8f0'}`,
                                        borderLeft: player ? `4px solid #10b981` : '4px solid #cbd5e1',
                                        transition: 'all 0.2s',
                                        overflow: 'hidden'
                                    }}>
                                        <div style={{
                                            width: '40px',
                                            background: '#f1f5f9',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: 700,
                                            color: '#64748b',
                                            borderRight: '1px solid #e2e8f0',
                                            flexShrink: 0
                                        }}>
                                            {realIdx + 1}
                                        </div>

                                        {player ? (
                                            <div style={{
                                                flex: 1,
                                                padding: '0.5rem 0.75rem',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center'
                                            }}>
                                                <strong style={{ color: '#1e293b', fontSize: '0.9rem' }}>{player.name}</strong>
                                                <button
                                                    onClick={() => moveToAvailable(player)}
                                                    style={{
                                                        background: '#fee2e2', color: '#ef4444',
                                                        border: 'none', borderRadius: '50%',
                                                        width: '28px', height: '28px',
                                                        fontSize: '1rem', cursor: 'pointer', fontWeight: 'bold',
                                                        display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center'
                                                    }}
                                                    title="Retirer"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ) : (
                                            <div style={{ flex: 1, padding: '0.5rem', display: 'flex', alignItems: 'center', color: '#94a3b8', fontStyle: 'italic', fontSize: '0.85rem' }}>
                                                Vacant
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                </div>
            </div>

            {/* Footer */}
            <div style={{
                padding: '1rem 1.5rem',
                background: 'white',
                borderTop: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '1rem'
            }}>
                <button
                    onClick={onCancel}
                    style={{
                        padding: '0.6rem 1.2rem',
                        background: 'white',
                        border: '1px solid #cbd5e1',
                        color: '#64748b',
                        borderRadius: '8px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.color = '#334155'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = '#64748b'; }}
                >
                    Annuler
                </button>
                <button
                    onClick={handleSave}
                    disabled={selected.filter(p => p !== null).length === 0}
                    style={{
                        padding: '0.6rem 1.5rem',
                        background: selected.filter(p => p !== null).length > 0 ? (team.colorPrimary || '#3b82f6') : '#cbd5e1',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: 600,
                        cursor: selected.filter(p => p !== null).length > 0 ? 'pointer' : 'not-allowed',
                        transition: 'all 0.2s',
                        boxShadow: selected.filter(p => p !== null).length > 0 ? '0 4px 6px rgba(59, 130, 246, 0.3)' : 'none'
                    }}
                    onMouseEnter={e => {
                        if (selected.filter(p => p !== null).length > 0) {
                            e.currentTarget.style.transform = 'translateY(-1px)';
                            e.currentTarget.style.boxShadow = '0 6px 8px rgba(59, 130, 246, 0.4)';
                        }
                    }}
                    onMouseLeave={e => {
                        if (selected.filter(p => p !== null).length > 0) {
                            e.currentTarget.style.transform = 'none';
                            e.currentTarget.style.boxShadow = '0 4px 6px rgba(59, 130, 246, 0.3)';
                        }
                    }}
                >
                    Enregistrer la Composition
                </button>
            </div>
        </div>
    );
};

export default MatchSquadSelector;
