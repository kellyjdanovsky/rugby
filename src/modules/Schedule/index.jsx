import React, { useState, useEffect, useCallback, useRef } from 'react';
import storage from '../../services/storage';
import { runSchedulerAsync } from '../../services/schedulerEngine';
import ScheduleExport from './ScheduleExport';
import XLSX from 'xlsx-js-style';

// ══════════════════════════════════════════════════════════════════════════
// SCHEDULER CONFIG MODAL
// ══════════════════════════════════════════════════════════════════════════

const SchedulerConfigModal = ({ teams, onClose, onGenerate }) => {
    const allTeamNames = teams.map(t => t.name);
    const [eliteClubs, setEliteClubs] = useState(new Set());
    const [maxRest, setMaxRest] = useState(2);
    const [startDate, setStartDate] = useState('2026-03-08');
    const [maxSeeds, setMaxSeeds] = useState(30000);
    const [day1Matches, setDay1Matches] = useState([
        { teamA: '', teamB: '', slotIndex: 0 },
        { teamA: '', teamB: '', slotIndex: 1 },
        { teamA: '', teamB: '', slotIndex: 2 },
        { teamA: '', teamB: '', slotIndex: 3 },
    ]);
    const [showDay1, setShowDay1] = useState(false);
    const [isRunning, setIsRunning] = useState(false);
    const [progress, setProgress] = useState(null);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const SLOTS = ['09:00', '11:00', '13:00', '15:00'];
    const SLOT_LABELS = ['9h', '11h', '13h', '15h'];

    const toggleElite = (name) => {
        setEliteClubs(prev => {
            const next = new Set(prev);
            if (next.has(name)) next.delete(name);
            else next.add(name);
            return next;
        });
    };

    const updateDay1 = (idx, field, value) => {
        setDay1Matches(prev => {
            const next = [...prev];
            next[idx] = { ...next[idx], [field]: value };
            return next;
        });
    };

    // Validate day1
    const day1Valid = day1Matches.every(m => !m.teamA || !m.teamB || m.teamA !== m.teamB);
    const validDay1Matches = day1Matches.filter(m => m.teamA && m.teamB && m.teamA !== m.teamB);

    // Check elite constraint on Day 1
    const day1Warnings = validDay1Matches
        .filter(m => eliteClubs.has(m.teamA) && eliteClubs.has(m.teamB) && m.slotIndex < 2)
        .map(m => `${m.teamA} vs ${m.teamB} est élite-élite mais au créneau ${SLOT_LABELS[m.slotIndex]} (doit être 13h ou 15h)`);

    const handleRun = async () => {
        setIsRunning(true);
        setProgress({ seed: 0, progress: 0, message: 'Démarrage...' });
        setError(null);
        setResult(null);

        try {
            const res = await runSchedulerAsync({
                teamNames: allTeamNames,
                eliteClubs: [...eliteClubs],
                day1Matches: validDay1Matches,
                maxRest,
                startDate,
                maxSeeds,
                onProgress: (p) => setProgress(p)
            });

            if (!res) {
                setError("Aucune solution trouvée. Essayez d'ajuster les paramètres (augmenter les graines ou modifier les contraintes).");
            } else {
                setResult(res);
            }
        } catch (err) {
            setError(`Erreur: ${err.message}`);
        }

        setIsRunning(false);
    };

    const handleAccept = () => {
        if (result) onGenerate(result);
    };

    // Stats
    const totalMatches = allTeamNames.length * (allTeamNames.length - 1) / 2;
    const elitePairs = allTeamNames.filter(a => eliteClubs.has(a))
        .reduce((acc, a, i, arr) => {
            for (let j = i + 1; j < arr.length; j++) acc++;
            return acc;
        }, 0);

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '1rem'
        }}>
            <div style={{
                background: 'white', borderRadius: '16px', maxWidth: '780px', width: '100%',
                maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.4)',
                animation: 'fadeIn 0.3s ease'
            }}>
                {/* Header */}
                <div style={{
                    background: 'linear-gradient(135deg, #0f766e, #115e59)',
                    color: 'white', padding: '1.5rem 2rem',
                    borderRadius: '16px 16px 0 0',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                    <div>
                        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>
                            ⚡ Planificateur Automatique
                        </h2>
                        <p style={{ opacity: 0.8, margin: '0.25rem 0 0', fontSize: '0.85rem' }}>
                            Algorithme Monte-Carlo optimisé
                        </p>
                    </div>
                    <button onClick={onClose} style={{
                        background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white',
                        width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer',
                        fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>✕</button>
                </div>

                <div style={{ padding: '1.5rem 2rem' }}>
                    {/* Stats bar */}
                    <div style={{
                        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem',
                        marginBottom: '1.5rem'
                    }}>
                        {[
                            { label: 'Équipes', value: allTeamNames.length, icon: '🏉' },
                            { label: 'Matchs', value: totalMatches, icon: '📋' },
                            { label: 'Élite', value: eliteClubs.size, icon: '⭐' },
                            { label: 'Paires élite', value: elitePairs, icon: '🔥' },
                        ].map((s, i) => (
                            <div key={i} style={{
                                background: '#f8fafc', borderRadius: '10px', padding: '0.75rem',
                                textAlign: 'center', border: '1px solid #e2e8f0'
                            }}>
                                <div style={{ fontSize: '1.2rem' }}>{s.icon}</div>
                                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0f766e' }}>{s.value}</div>
                                <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* Section: Elite Clubs */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span>⭐</span> Clubs Élite
                            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 400 }}>
                                (Matchs élite-élite → 13h ou 15h uniquement)
                            </span>
                        </h3>
                        <div style={{
                            display: 'flex', flexWrap: 'wrap', gap: '0.5rem'
                        }}>
                            {allTeamNames.map(name => {
                                const isElite = eliteClubs.has(name);
                                return (
                                    <button key={name} onClick={() => toggleElite(name)} style={{
                                        padding: '0.4rem 0.8rem', borderRadius: '20px',
                                        border: isElite ? '2px solid #0f766e' : '1px solid #cbd5e1',
                                        background: isElite
                                            ? 'linear-gradient(135deg, #0f766e, #14b8a6)'
                                            : 'white',
                                        color: isElite ? 'white' : '#334155',
                                        cursor: 'pointer', fontSize: '0.85rem', fontWeight: isElite ? 700 : 500,
                                        transition: 'all 0.2s ease',
                                        boxShadow: isElite ? '0 2px 8px rgba(15,118,110,0.3)' : 'none'
                                    }}>
                                        {isElite && '⭐ '}{name}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Section: Parameters */}
                    <div style={{
                        display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem',
                        marginBottom: '1.5rem'
                    }}>
                        {/* Max Rest */}
                        <div>
                            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem', display: 'block' }}>
                                🔄 Repos Maximum
                            </label>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                {[1, 2].map(v => (
                                    <button key={v} onClick={() => setMaxRest(v)} style={{
                                        flex: 1, padding: '0.6rem', borderRadius: '8px',
                                        border: maxRest === v ? '2px solid #0f766e' : '1px solid #cbd5e1',
                                        background: maxRest === v ? '#f0fdfa' : 'white',
                                        color: maxRest === v ? '#0f766e' : '#64748b',
                                        fontWeight: maxRest === v ? 700 : 500,
                                        cursor: 'pointer', fontSize: '0.85rem'
                                    }}>
                                        {v} sem.
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Start Date */}
                        <div>
                            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem', display: 'block' }}>
                                📅 Date de Début
                            </label>
                            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} style={{
                                width: '100%', padding: '0.6rem', borderRadius: '8px',
                                border: '1px solid #cbd5e1', fontSize: '0.85rem', boxSizing: 'border-box'
                            }} />
                        </div>

                        {/* Seeds */}
                        <div>
                            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem', display: 'block' }}>
                                🎯 Graines Monte-Carlo
                            </label>
                            <select value={maxSeeds} onChange={e => setMaxSeeds(Number(e.target.value))} style={{
                                width: '100%', padding: '0.6rem', borderRadius: '8px',
                                border: '1px solid #cbd5e1', fontSize: '0.85rem', boxSizing: 'border-box'
                            }}>
                                <option value={5000}>5 000 (rapide)</option>
                                <option value={15000}>15 000 (normal)</option>
                                <option value={30000}>30 000 (optimal)</option>
                                <option value={50000}>50 000 (exhaustif)</option>
                            </select>
                        </div>
                    </div>

                    {/* Day 1 toggle */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <button onClick={() => setShowDay1(!showDay1)} style={{
                            background: 'none', border: '1px solid #e2e8f0', borderRadius: '8px',
                            padding: '0.5rem 1rem', cursor: 'pointer', fontSize: '0.85rem',
                            display: 'flex', alignItems: 'center', gap: '0.5rem',
                            color: '#475569', fontWeight: 500
                        }}>
                            <span style={{ transform: showDay1 ? 'rotate(90deg)' : 'rotate(0)', transition: 'transform 0.2s' }}>▶</span>
                            🏟️ Matchs du Jour 1 (optionnel)
                            {validDay1Matches.length > 0 && (
                                <span style={{
                                    background: '#0f766e', color: 'white', borderRadius: '10px',
                                    padding: '0 0.5rem', fontSize: '0.75rem', fontWeight: 700
                                }}>{validDay1Matches.length}</span>
                            )}
                        </button>

                        {showDay1 && (
                            <div style={{
                                marginTop: '0.75rem', padding: '1rem',
                                background: '#f8fafc', borderRadius: '10px',
                                border: '1px solid #e2e8f0'
                            }}>
                                <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.75rem' }}>
                                    Fixez les matchs de la 1ère journée. Laissez vide pour laisser l'algorithme décider.
                                </p>
                                {day1Matches.map((m, i) => (
                                    <div key={i} style={{
                                        display: 'grid', gridTemplateColumns: '70px 1fr auto 1fr', gap: '0.5rem',
                                        alignItems: 'center', marginBottom: '0.5rem'
                                    }}>
                                        <span style={{
                                            background: '#0f766e', color: 'white', padding: '0.3rem 0.5rem',
                                            borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700, textAlign: 'center'
                                        }}>{SLOT_LABELS[m.slotIndex]}</span>
                                        <select value={m.teamA} onChange={e => updateDay1(i, 'teamA', e.target.value)} style={{
                                            padding: '0.4rem', borderRadius: '6px', border: '1px solid #cbd5e1',
                                            fontSize: '0.8rem'
                                        }}>
                                            <option value="">— Équipe A —</option>
                                            {allTeamNames.map(n => <option key={n} value={n}>{n}</option>)}
                                        </select>
                                        <span style={{ color: '#94a3b8', fontWeight: 700, fontSize: '0.8rem' }}>VS</span>
                                        <select value={m.teamB} onChange={e => updateDay1(i, 'teamB', e.target.value)} style={{
                                            padding: '0.4rem', borderRadius: '6px', border: '1px solid #cbd5e1',
                                            fontSize: '0.8rem'
                                        }}>
                                            <option value="">— Équipe B —</option>
                                            {allTeamNames.map(n => <option key={n} value={n}>{n}</option>)}
                                        </select>
                                    </div>
                                ))}

                                {day1Warnings.length > 0 && (
                                    <div style={{
                                        marginTop: '0.5rem', padding: '0.5rem 0.75rem',
                                        background: '#fef3c7', borderRadius: '6px',
                                        fontSize: '0.8rem', color: '#92400e'
                                    }}>
                                        ⚠️ {day1Warnings.join(' | ')}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Progress */}
                    {isRunning && progress && (
                        <div style={{
                            marginBottom: '1.5rem', padding: '1rem',
                            background: 'linear-gradient(135deg, #f0fdfa, #ecfdf5)',
                            borderRadius: '10px', border: '1px solid #99f6e4'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f766e' }}>
                                    🔄 Recherche en cours...
                                </span>
                                <span style={{ fontSize: '0.85rem', color: '#0f766e' }}>
                                    {progress.progress !== undefined ? `${progress.progress}%` : ''}
                                </span>
                            </div>
                            <div style={{
                                width: '100%', height: '6px', background: '#ccfbf1',
                                borderRadius: '3px', overflow: 'hidden'
                            }}>
                                <div style={{
                                    width: `${progress.progress || 0}%`, height: '100%',
                                    background: 'linear-gradient(90deg, #14b8a6, #0f766e)',
                                    borderRadius: '3px',
                                    transition: 'width 0.3s ease'
                                }} />
                            </div>
                            {progress.score !== undefined && (
                                <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#115e59' }}>
                                    Graine {progress.seed} → Score: {progress.score}
                                    {' | '}C1={progress.c1} C2={progress.c2} C3={progress.c3} C4={progress.c4}
                                </div>
                            )}
                            {progress.message && (
                                <div style={{ marginTop: '0.3rem', fontSize: '0.8rem', color: '#475569' }}>
                                    {progress.message}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div style={{
                            marginBottom: '1.5rem', padding: '1rem',
                            background: '#fef2f2', borderRadius: '10px',
                            border: '1px solid #fecaca', color: '#991b1b', fontSize: '0.85rem'
                        }}>
                            ❌ {error}
                        </div>
                    )}

                    {/* Result summary */}
                    {result && (
                        <div style={{
                            marginBottom: '1.5rem', padding: '1rem',
                            background: '#f0fdf4', borderRadius: '10px',
                            border: '1px solid #bbf7d0'
                        }}>
                            <h4 style={{ color: '#166534', fontSize: '1rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                                ✅ Solution trouvée !
                            </h4>
                            <div style={{
                                display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem',
                                marginBottom: '0.75rem'
                            }}>
                                <div style={{ background: 'white', padding: '0.5rem', borderRadius: '8px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#166534' }}>{result.meta.totalMatches}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Matchs</div>
                                </div>
                                <div style={{ background: 'white', padding: '0.5rem', borderRadius: '8px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#166534' }}>{result.meta.totalSundays}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Dimanches</div>
                                </div>
                                <div style={{ background: 'white', padding: '0.5rem', borderRadius: '8px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#166534' }}>{result.meta.seed}</div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Graine</div>
                                </div>
                            </div>

                            {/* Constraint report */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
                                    {result.report.c1.ok ? '✅' : '❌'} Créneaux élite
                                    {!result.report.c1.ok && <span style={{ color: '#dc2626' }}>({result.report.c1.violations.length} violations)</span>}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
                                    {result.report.c2.ok ? '✅' : '❌'} Non-consécutivité
                                    {!result.report.c2.ok && <span style={{ color: '#dc2626' }}>({result.report.c2.violations.length} violations)</span>}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
                                    {result.report.c3.ok ? '✅' : '❌'} Repos max {maxRest} sem.
                                    {!result.report.c3.ok && <span style={{ color: '#dc2626' }}>({result.report.c3.violations.length} violations)</span>}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
                                    {result.report.c4.imbalance === 0 ? '✅' : '~'} Balance
                                    <span style={{ color: '#64748b' }}>{result.report.c4.perfect}/{result.report.c4.total} parfaits (imb={result.report.c4.imbalance})</span>
                                </div>
                            </div>

                            {/* Team detail collapsible */}
                            <details style={{ marginTop: '0.75rem' }}>
                                <summary style={{ cursor: 'pointer', fontSize: '0.8rem', color: '#0f766e', fontWeight: 600 }}>
                                    📊 Détail par équipe
                                </summary>
                                <div style={{
                                    marginTop: '0.5rem', maxHeight: '200px', overflowY: 'auto',
                                    fontSize: '0.75rem'
                                }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ background: '#f1f5f9', fontWeight: 600 }}>
                                                <th style={{ padding: '0.3rem 0.5rem', textAlign: 'left' }}>Club</th>
                                                <th style={{ padding: '0.3rem', textAlign: 'center' }}>9h</th>
                                                <th style={{ padding: '0.3rem', textAlign: 'center' }}>11h</th>
                                                <th style={{ padding: '0.3rem', textAlign: 'center' }}>13h</th>
                                                <th style={{ padding: '0.3rem', textAlign: 'center' }}>15h</th>
                                                <th style={{ padding: '0.3rem', textAlign: 'center' }}>Balance</th>
                                                <th style={{ padding: '0.3rem', textAlign: 'center' }}>Repos max</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {result.report.teamDetails.map(td => (
                                                <tr key={td.name} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                                    <td style={{ padding: '0.3rem 0.5rem' }}>
                                                        {td.isElite && '⭐ '}{td.name}
                                                    </td>
                                                    {td.slotCounts.map((c, i) => (
                                                        <td key={i} style={{
                                                            padding: '0.3rem', textAlign: 'center',
                                                            color: c === 3 ? '#16a34a' : (c > 3 ? '#dc2626' : '#f59e0b'),
                                                            fontWeight: c !== 3 ? 700 : 400
                                                        }}>{c}</td>
                                                    ))}
                                                    <td style={{ padding: '0.3rem', textAlign: 'center' }}>
                                                        {td.isPerfect ? '✅' : '~'}
                                                    </td>
                                                    <td style={{
                                                        padding: '0.3rem', textAlign: 'center',
                                                        color: td.maxRest <= maxRest ? '#16a34a' : '#dc2626',
                                                        fontWeight: td.maxRest > maxRest ? 700 : 400
                                                    }}>
                                                        {td.maxRest} sem. {td.maxRest <= maxRest ? '✅' : '❌'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </details>
                        </div>
                    )}

                    {/* Action buttons */}
                    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                        <button onClick={onClose} style={{
                            padding: '0.6rem 1.5rem', borderRadius: '8px',
                            border: '1px solid #cbd5e1', background: 'white',
                            cursor: 'pointer', fontWeight: 600, color: '#475569',
                            fontSize: '0.9rem'
                        }}>
                            Annuler
                        </button>
                        {!result ? (
                            <button onClick={handleRun} disabled={isRunning || allTeamNames.length < 2} style={{
                                padding: '0.6rem 1.5rem', borderRadius: '8px', border: 'none',
                                background: isRunning ? '#94a3b8' : 'linear-gradient(135deg, #0f766e, #14b8a6)',
                                color: 'white', cursor: isRunning ? 'wait' : 'pointer',
                                fontWeight: 700, fontSize: '0.9rem',
                                boxShadow: isRunning ? 'none' : '0 4px 12px rgba(15,118,110,0.3)',
                                opacity: allTeamNames.length < 2 ? 0.5 : 1
                            }}>
                                {isRunning ? '⏳ Calcul en cours...' : '⚡ Lancer l\'algorithme'}
                            </button>
                        ) : (
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button onClick={() => { setResult(null); setProgress(null); }} style={{
                                    padding: '0.6rem 1.2rem', borderRadius: '8px',
                                    border: '1px solid #0f766e', background: 'white',
                                    color: '#0f766e', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem'
                                }}>
                                    ↻ Relancer
                                </button>
                                <button onClick={handleAccept} style={{
                                    padding: '0.6rem 1.5rem', borderRadius: '8px', border: 'none',
                                    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
                                    color: 'white', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem',
                                    boxShadow: '0 4px 12px rgba(22,163,74,0.3)'
                                }}>
                                    ✅ Appliquer ce planning
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// ══════════════════════════════════════════════════════════════════════════
// MAIN SCHEDULE COMPONENT
// ══════════════════════════════════════════════════════════════════════════

const Schedule = () => {
    const [schedule, setSchedule] = useState([]);
    const [pools, setPools] = useState({});
    const [teams, setTeams] = useState([]);

    // UI State
    const [isAddingMetric, setIsAddingMetric] = useState(false);
    const [editingMatch, setEditingMatch] = useState(null);
    const [selectedTeamFilter, setSelectedTeamFilter] = useState('');
    const [showExport, setShowExport] = useState(false);
    const [exportType, setExportType] = useState('global');
    const [showSchedulerConfig, setShowSchedulerConfig] = useState(false);

    const [startDate, setStartDate] = useState('2026-03-01');

    useEffect(() => {
        const loadData = () => {
            const savedPools = storage.getPools();
            const savedMatches = storage.getMatches();
            const savedTeams = storage.getTeams();
            setPools(savedPools || {});
            setTeams(savedTeams || []);
            if (savedMatches && savedMatches.length > 0) {
                setSchedule(savedMatches);
            }
        };

        loadData();
        const unsubscribe = storage.subscribe(loadData);
        return () => unsubscribe();
    }, []);

    // Build a map from team names to team objects
    const teamsByName = {};
    teams.forEach(t => { teamsByName[t.name] = t; });

    // Also include teams from pools
    Object.values(pools).flat().forEach(t => {
        if (!teamsByName[t.name]) teamsByName[t.name] = t;
    });

    const handleSchedulerGenerate = (result) => {
        // Convert scheduler result to match objects compatible with storage
        const scheduledMatches = result.schedule.map((m, idx) => {
            const teamA = teamsByName[m.team1Name] || { id: `TEAM_SCHED_${idx}_A`, name: m.team1Name };
            const teamB = teamsByName[m.team2Name] || { id: `TEAM_SCHED_${idx}_B`, name: m.team2Name };

            // Determine pool label based on pool membership
            let poolLabel = 'Phase de Poule';
            for (const [poolName, poolTeams] of Object.entries(pools)) {
                const poolTeamNames = poolTeams.map(t => t.name);
                if (poolTeamNames.includes(m.team1Name) && poolTeamNames.includes(m.team2Name)) {
                    poolLabel = Object.keys(pools).length > 1 ? `pool${poolName}` : 'Phase de Poule';
                    break;
                }
            }

            return {
                id: `MATCH_AUTO_${Date.now()}_${idx}`,
                pool: poolLabel,
                teamA,
                teamB,
                status: 'scheduled',
                scoreA: 0,
                scoreB: 0,
                startTime: m.time,
                date: m.date,
                matchDayLabel: `${m.sundayIdx + 1}${m.sundayIdx === 0 ? 'ère' : 'ème'} Journée`,
                isElite: m.isElite,
            };
        });

        scheduledMatches.sort((a, b) => {
            const dateA = new Date(a.date + 'T' + a.startTime);
            const dateB = new Date(b.date + 'T' + b.startTime);
            return dateA - dateB;
        });

        setSchedule(scheduledMatches);
        storage.saveMatches(scheduledMatches);
        setShowSchedulerConfig(false);
    };

    const generateSchedule = () => {
        // Collect all unique teams from pools
        const allPoolTeams = Object.values(pools).flat();
        if (allPoolTeams.length < 2) {
            alert('Il faut au moins 2 équipes dans les poules.');
            return;
        }
        setShowSchedulerConfig(true);
    };

    const clearSchedule = () => {
        if (confirm("Effacer le planning existant ?")) {
            setSchedule([]);
            storage.saveMatches([]);
        }
    };

    const deleteMatch = (matchId) => {
        if (confirm("Supprimer ce match ?")) {
            const updated = schedule.filter(m => m.id !== matchId);
            setSchedule(updated);
            storage.saveMatches(updated);
        }
    };

    const startEditMatch = (match) => {
        setEditingMatch(match);
        setIsAddingMetric(true);
    };

    const saveMatch = (id, teamAId, teamBId, label, date, time) => {
        const teamA = teams.find(t => String(t.id) === String(teamAId));
        const teamB = teams.find(t => String(t.id) === String(teamBId));

        if (!teamA || !teamB) {
            alert("Erreur : équipes introuvables.");
            return;
        }

        let updatedSchedule;

        if (id) {
            updatedSchedule = schedule.map(m => {
                if (m.id === id) {
                    return { ...m, teamA, teamB, pool: label, date, startTime: time };
                }
                return m;
            });
        } else {
            const newMatch = {
                id: `MATCH_${Date.now()}_MANUAL`,
                pool: label || 'Amical',
                teamA,
                teamB,
                status: 'scheduled',
                scoreA: 0,
                scoreB: 0,
                startTime: time || '10:00',
                date: date || new Date().toISOString().split('T')[0]
            };
            updatedSchedule = [...schedule, newMatch];
        }

        updatedSchedule.sort((a, b) => {
            const dateA = new Date(a.date + 'T' + a.startTime);
            const dateB = new Date(b.date + 'T' + b.startTime);
            return dateA - dateB;
        });

        setSchedule(updatedSchedule);
        storage.saveMatches(updatedSchedule);
        setIsAddingMetric(false);
        setEditingMatch(null);
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const bstr = evt.target.result;
                const wb = XLSX.read(bstr, { type: 'binary' });
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws);

                if (data.length === 0) {
                    alert("Le fichier Excel est vide.");
                    return;
                }

                const newSchedule = [];
                for (const row of data) {
                    const getCol = (possibleNames) => {
                        const key = Object.keys(row).find(k => possibleNames.some(pn => k.toLowerCase().includes(pn.toLowerCase())));
                        return key ? row[key] : null;
                    };

                    let dateVal = getCol(['date', 'jour']);
                    const rawTime = getCol(['heure', 'time', 'heur']);
                    const teamAName = getCol(['equipe a', 'equipea', 'domicile', 'team a']);
                    const teamBName = getCol(['equipe b', 'equipeb', 'exterieur', 'team b', 'visiteur']);
                    const pool = getCol(['poule', 'groupe', 'pool', 'type']) || 'Amical';

                    if (!teamAName || !teamBName) continue;

                    let tA = teams.find(t => t.name.toLowerCase() === teamAName.toString().toLowerCase().trim());
                    let tB = teams.find(t => t.name.toLowerCase() === teamBName.toString().toLowerCase().trim());

                    if (!tA) {
                        tA = { id: `TEAM_TEMP_${Date.now()}_${Math.random()}`, name: teamAName.toString().trim() };
                    }
                    if (!tB) {
                        tB = { id: `TEAM_TEMP_${Date.now()}_${Math.random()}`, name: teamBName.toString().trim() };
                    }

                    let finalDate = new Date().toISOString().split('T')[0];
                    if (dateVal) {
                        if (typeof dateVal === 'number') {
                            const excelEpoch = new Date(1899, 11, 30);
                            const jsDate = new Date(excelEpoch.getTime() + dateVal * 86400000);
                            finalDate = jsDate.toISOString().split('T')[0];
                        } else {
                            const parts = String(dateVal).split(/[-/]/);
                            if (parts.length === 3) {
                                if (parts[0].length === 4) {
                                    finalDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
                                } else {
                                    finalDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
                                }
                            }
                        }
                    }

                    let finalTime = '10:00';
                    if (rawTime != null) {
                        if (typeof rawTime === 'number') {
                            const totalSeconds = Math.round(rawTime * 24 * 3600);
                            const hours = Math.floor(totalSeconds / 3600);
                            const minutes = Math.floor((totalSeconds % 3600) / 60);
                            finalTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
                        } else {
                            finalTime = String(rawTime).replace(/[.Hh]/g, ':').trim();
                            if (finalTime.length === 4 && finalTime.indexOf(':') === 1) finalTime = '0' + finalTime;
                        }
                    }

                    newSchedule.push({
                        id: `MATCH_IMPORT_${Date.now()}_${Math.random()}`,
                        pool: String(pool).trim(),
                        teamA: tA,
                        teamB: tB,
                        status: 'scheduled',
                        scoreA: 0,
                        scoreB: 0,
                        startTime: finalTime,
                        date: finalDate
                    });
                }

                if (newSchedule.length > 0) {
                    if (schedule.length === 0 || confirm(`${newSchedule.length} matchs trouvés. Remplacer le planning existant ?\n\n[OK] = Remplacer\n[Annuler] = Ajouter à la suite`)) {
                        newSchedule.sort((a, b) => new Date(a.date + 'T' + a.startTime) - new Date(b.date + 'T' + b.startTime));
                        setSchedule(newSchedule);
                        storage.saveMatches(newSchedule);
                    } else {
                        const merged = [...schedule, ...newSchedule];
                        merged.sort((a, b) => new Date(a.date + 'T' + a.startTime) - new Date(b.date + 'T' + b.startTime));
                        setSchedule(merged);
                        storage.saveMatches(merged);
                    }
                    alert("Importation réussie !");
                } else {
                    alert("Aucun match importé. Assurez-vous d'avoir des colonnes valides (ex: Date, Heure, Equipe A, Equipe B).");
                }

            } catch (error) {
                console.error("Error reading file:", error);
                alert("Erreur lors de la lecture du fichier Excel.");
            }
        };
        reader.readAsBinaryString(file);
        e.target.value = null;
    };

    // Filter Logic
    const filteredSchedule = selectedTeamFilter
        ? schedule.filter(m => String(m.teamA.id) === String(selectedTeamFilter) || String(m.teamB.id) === String(selectedTeamFilter))
        : schedule;

    const selectedTeamObj = teams.find(t => String(t.id) === String(selectedTeamFilter));

    // Collect all unique pool team names for the scheduler
    const allPoolTeamNames = [...new Set(Object.values(pools).flat().map(t => t.name))];

    // ══════════════════════════════════════════════════════════════════
    // EXCEL EXPORT — Multi-sheet workbook with styling
    // ══════════════════════════════════════════════════════════════════
    const exportToExcel = () => {
        if (schedule.length === 0) return;

        const wb = XLSX.utils.book_new();
        const sorted = [...schedule].sort((a, b) => {
            const da = new Date(a.date + 'T' + a.startTime);
            const db = new Date(b.date + 'T' + b.startTime);
            return da - db;
        });

        // ── Style presets ─────────────────────────────────────────
        const thinBorder = { style: 'thin', color: { rgb: 'CCCCCC' } };
        const borders = { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder };

        const headerStyle = (bgColor = '0F766E') => ({
            font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 11, name: 'Calibri' },
            fill: { fgColor: { rgb: bgColor } },
            alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
            border: borders,
        });

        const titleStyle = (bgColor = '0D5D56') => ({
            font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 14, name: 'Calibri' },
            fill: { fgColor: { rgb: bgColor } },
            alignment: { horizontal: 'center', vertical: 'center' },
            border: borders,
        });

        const cellStyle = (isEven = false) => ({
            font: { sz: 10, name: 'Calibri', color: { rgb: '1E293B' } },
            fill: { fgColor: { rgb: isEven ? 'F1F5F9' : 'FFFFFF' } },
            alignment: { vertical: 'center' },
            border: borders,
        });

        const cellCenter = (isEven = false) => ({
            ...cellStyle(isEven),
            alignment: { horizontal: 'center', vertical: 'center' },
        });

        const eliteRowStyle = (isEven = false) => ({
            font: { sz: 10, name: 'Calibri', bold: true, color: { rgb: '92400E' } },
            fill: { fgColor: { rgb: isEven ? 'FEF3C7' : 'FFFBEB' } },
            alignment: { vertical: 'center' },
            border: borders,
        });

        const eliteCenterStyle = (isEven = false) => ({
            ...eliteRowStyle(isEven),
            alignment: { horizontal: 'center', vertical: 'center' },
        });

        const eliteBadge = {
            font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 9, name: 'Calibri' },
            fill: { fgColor: { rgb: 'D97706' } },
            alignment: { horizontal: 'center', vertical: 'center' },
            border: borders,
        };

        // ── Helpers ───────────────────────────────────────────────
        const fmtDate = (d) => {
            try {
                return new Date(d).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
            } catch { return d; }
        };
        const dayLabel = (match) => match.matchDayLabel || '';

        // Helper: get abbreviation from team object or name
        const getAbbr = (teamObj, name) => {
            if (teamObj?.abbreviation) return teamObj.abbreviation;
            const found = teamsByName[name || teamObj?.name];
            if (found?.abbreviation) return found.abbreviation;
            const n = name || teamObj?.name || '??';
            return n.substring(0, 4).toUpperCase();
        };

        // Apply styles to a sheet's cells
        const styleSheet = (ws, numCols, titleRowCount, headerRowIdx, dataStartRow, dataRows, rowStyleFn) => {
            const range = XLSX.utils.decode_range(ws['!ref']);
            for (let R = range.s.r; R <= range.e.r; R++) {
                for (let C = range.s.c; C <= Math.min(range.e.c, numCols - 1); C++) {
                    const addr = XLSX.utils.encode_cell({ r: R, c: C });
                    if (!ws[addr]) ws[addr] = { v: '', t: 's' };
                    if (R < titleRowCount) {
                        // Title rows — handled by merge
                    } else if (R === headerRowIdx) {
                        ws[addr].s = headerStyle();
                    } else if (R >= dataStartRow) {
                        const dataIdx = R - dataStartRow;
                        const isEven = dataIdx % 2 === 0;
                        if (rowStyleFn) {
                            ws[addr].s = rowStyleFn(dataIdx, C, isEven);
                        } else {
                            ws[addr].s = cellStyle(isEven);
                        }
                    }
                }
            }
        };

        // Add a title row via merge
        const addTitleRow = (ws, title, numCols, bgColor = '0D5D56') => {
            // Shift existing rows down by 1
            const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
            const newData = [[title], ...data];
            const newWs = XLSX.utils.aoa_to_sheet(newData);
            // Copy col widths
            newWs['!cols'] = ws['!cols'];
            // Merge title row
            newWs['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: numCols - 1 } }];
            // Style title cell
            const titleAddr = XLSX.utils.encode_cell({ r: 0, c: 0 });
            if (newWs[titleAddr]) newWs[titleAddr].s = titleStyle(bgColor);
            // Set row height for title
            newWs['!rows'] = [{ hpt: 32 }];
            return newWs;
        };

        // ── Collect team data ─────────────────────────────────────
        const teamMap = {};
        sorted.forEach(m => {
            const aName = m.teamA?.name;
            const bName = m.teamB?.name;
            const aAbbr = getAbbr(m.teamA, aName);
            const bAbbr = getAbbr(m.teamB, bName);
            if (aName) {
                if (!teamMap[aName]) teamMap[aName] = { obj: m.teamA, abbr: aAbbr, matches: [] };
                teamMap[aName].matches.push({ ...m, opponent: bName, opponentAbbr: bAbbr, side: 'Domicile' });
            }
            if (bName) {
                if (!teamMap[bName]) teamMap[bName] = { obj: m.teamB, abbr: bAbbr, matches: [] };
                teamMap[bName].matches.push({ ...m, opponent: aName, opponentAbbr: aAbbr, side: 'Extérieur' });
            }
        });
        const teamNames = Object.keys(teamMap).sort();

        // ════════════════════════════════════════════════════════════
        // SHEET 1: Planning Global
        // ════════════════════════════════════════════════════════════
        const globalData = sorted.map((m, i) => ([
            i + 1,
            dayLabel(m),
            fmtDate(m.date),
            m.startTime,
            getAbbr(m.teamA),
            getAbbr(m.teamB),
            m.pool || '',
            m.isElite ? '⭐ ÉLITE' : '',
        ]));
        const globalHeaders = ['#', 'Journée', 'Date', 'Heure', 'Équipe A', 'Équipe B', 'Poule', 'Élite'];
        const globalAoa = [globalHeaders, ...globalData];

        let wsGlobal = XLSX.utils.aoa_to_sheet(globalAoa);
        wsGlobal['!cols'] = [
            { wch: 5 }, { wch: 16 }, { wch: 24 }, { wch: 8 },
            { wch: 20 }, { wch: 20 }, { wch: 18 }, { wch: 12 }
        ];

        // Add title row
        wsGlobal = addTitleRow(wsGlobal, `🏉 PLANNING GLOBAL — TOURNOI RUGBY ANTSIRABE 2026`, 8);

        // Style: row 0 = title (merged), row 1 = headers, row 2+ = data
        const gRange = XLSX.utils.decode_range(wsGlobal['!ref']);
        for (let R = 0; R <= gRange.e.r; R++) {
            for (let C = 0; C <= 7; C++) {
                const addr = XLSX.utils.encode_cell({ r: R, c: C });
                if (!wsGlobal[addr]) wsGlobal[addr] = { v: '', t: 's' };
                if (R === 1) {
                    wsGlobal[addr].s = headerStyle();
                } else if (R >= 2) {
                    const dataIdx = R - 2;
                    const isEven = dataIdx % 2 === 0;
                    const match = sorted[dataIdx];
                    const isElite = match?.isElite;
                    if (isElite) {
                        wsGlobal[addr].s = C === 7 ? eliteBadge : eliteCenterStyle(isEven);
                    } else {
                        ws_global_style(wsGlobal, addr, C, isEven);
                    }
                }
            }
        }

        function ws_global_style(ws, addr, C, isEven) {
            if (C === 0 || C === 3 || C === 7) {
                ws[addr].s = cellCenter(isEven);
            } else if (C === 4 || C === 5) {
                ws[addr].s = {
                    font: { sz: 11, name: 'Calibri', bold: true, color: { rgb: '0F172A' } },
                    fill: { fgColor: { rgb: isEven ? 'F1F5F9' : 'FFFFFF' } },
                    alignment: { vertical: 'center' },
                    border: borders,
                };
            } else {
                ws[addr].s = cellStyle(isEven);
            }
        }

        XLSX.utils.book_append_sheet(wb, wsGlobal, 'Planning Global');

        // ════════════════════════════════════════════════════════════
        // SHEETS PER TEAM
        // ════════════════════════════════════════════════════════════
        // Team color palette for sheet title diversity
        const teamColors = [
            '1D4ED8', '059669', 'D97706', 'DC2626', '7C3AED',
            'DB2777', '0891B2', '65A30D', 'EA580C', '4338CA',
            '0F766E', 'B91C1C', '7E22CE',
        ];

        teamNames.forEach((name, teamIdx) => {
            const { matches } = teamMap[name];
            const sortedMatches = matches
                .sort((a, b) => new Date(a.date + 'T' + a.startTime) - new Date(b.date + 'T' + b.startTime));

            const teamHeaders = ['#', 'Journée', 'Date', 'Heure', 'Adversaire', 'Côté', 'Poule', 'Élite'];
            const teamData = sortedMatches.map((m, i) => [
                i + 1,
                dayLabel(m),
                fmtDate(m.date),
                m.startTime,
                m.opponentAbbr || '?',
                m.side,
                m.pool || '',
                m.isElite ? '⭐ ÉLITE' : '',
            ]);
            const teamAoa = [teamHeaders, ...teamData];

            const tColor = teamColors[teamIdx % teamColors.length];
            let wsTeam = XLSX.utils.aoa_to_sheet(teamAoa);
            wsTeam['!cols'] = [
                { wch: 5 }, { wch: 16 }, { wch: 24 }, { wch: 8 },
                { wch: 20 }, { wch: 12 }, { wch: 18 }, { wch: 12 }
            ];

            const teamAbbr = teamMap[name]?.abbr || name.substring(0, 4).toUpperCase();
            wsTeam = addTitleRow(wsTeam, `📋 CALENDRIER — ${teamAbbr} (${name})`, 8, tColor);

            // Style
            const tRange = XLSX.utils.decode_range(wsTeam['!ref']);
            for (let R = 0; R <= tRange.e.r; R++) {
                for (let C = 0; C <= 7; C++) {
                    const addr = XLSX.utils.encode_cell({ r: R, c: C });
                    if (!wsTeam[addr]) wsTeam[addr] = { v: '', t: 's' };
                    if (R === 1) {
                        wsTeam[addr].s = headerStyle(tColor);
                    } else if (R >= 2) {
                        const dataIdx = R - 2;
                        const isEven = dataIdx % 2 === 0;
                        const match = sortedMatches[dataIdx];
                        if (match?.isElite) {
                            wsTeam[addr].s = C === 7 ? eliteBadge : eliteCenterStyle(isEven);
                        } else if (C === 0 || C === 3 || C === 5 || C === 7) {
                            wsTeam[addr].s = cellCenter(isEven);
                        } else if (C === 4) {
                            wsTeam[addr].s = {
                                font: { sz: 11, name: 'Calibri', bold: true, color: { rgb: '0F172A' } },
                                fill: { fgColor: { rgb: isEven ? 'F1F5F9' : 'FFFFFF' } },
                                alignment: { vertical: 'center' },
                                border: borders,
                            };
                        } else {
                            wsTeam[addr].s = cellStyle(isEven);
                        }
                    }
                }
            }

            const sheetName = teamAbbr.substring(0, 28).replace(/[\\\/*?\[\]:]/g, '_');
            XLSX.utils.book_append_sheet(wb, wsTeam, sheetName);
        });

        // ════════════════════════════════════════════════════════════
        // SHEET: Statistiques
        // ════════════════════════════════════════════════════════════
        const SLOTS_LIST = ['09:00', '11:00', '13:00', '15:00'];
        const statsHeaders = ['Club', 'Matchs', '9h', '11h', '13h', '15h', 'Balance', 'Parfait', 'Repos max', 'Écarts repos', 'Élite'];
        const statsData = teamNames.map(name => {
            const { matches } = teamMap[name];
            const slotCounts = { '09:00': 0, '11:00': 0, '13:00': 0, '15:00': 0 };
            matches.forEach(m => {
                if (slotCounts[m.startTime] !== undefined) slotCounts[m.startTime]++;
            });

            const dates = [...new Set(matches.map(m => m.date))].sort();
            const gaps = [];
            for (let i = 1; i < dates.length; i++) {
                const d1 = new Date(dates[i - 1]);
                const d2 = new Date(dates[i]);
                const weeks = Math.round((d2 - d1) / (7 * 24 * 60 * 60 * 1000));
                if (weeks > 1) gaps.push(weeks - 1);
            }
            const maxRestWeeks = gaps.length > 0 ? Math.max(...gaps) : 0;
            const isPerfect = SLOTS_LIST.every(s => slotCounts[s] === 3);
            const isEliteTeam = schedule.some(m => m.isElite && (m.teamA?.name === name || m.teamB?.name === name));

            return [
                teamMap[name]?.abbr || name.substring(0, 4).toUpperCase(),
                matches.length,
                slotCounts['09:00'],
                slotCounts['11:00'],
                slotCounts['13:00'],
                slotCounts['15:00'],
                SLOTS_LIST.map(s => slotCounts[s]).join(' / '),
                isPerfect ? '✓ OUI' : '',
                maxRestWeeks,
                gaps.join(', ') || '0',
                isEliteTeam ? '⭐' : '',
            ];
        });

        const statsAoa = [statsHeaders, ...statsData];
        let wsStats = XLSX.utils.aoa_to_sheet(statsAoa);
        wsStats['!cols'] = [
            { wch: 20 }, { wch: 8 }, { wch: 6 }, { wch: 6 },
            { wch: 6 }, { wch: 6 }, { wch: 18 }, { wch: 10 },
            { wch: 12 }, { wch: 18 }, { wch: 8 }
        ];

        wsStats = addTitleRow(wsStats, '📊 STATISTIQUES — BALANCE CRÉNEAUX & REPOS', 11, '4338CA');

        // Style stats
        const sRange = XLSX.utils.decode_range(wsStats['!ref']);
        const goodColor = '16A34A', warnColor = 'D97706', badColor = 'DC2626';
        const goodBg = 'DCFCE7', warnBg = 'FEF9C3', badBg = 'FEE2E2';
        const perfectBg = 'D1FAE5';

        for (let R = 0; R <= sRange.e.r; R++) {
            for (let C = 0; C <= 10; C++) {
                const addr = XLSX.utils.encode_cell({ r: R, c: C });
                if (!wsStats[addr]) wsStats[addr] = { v: '', t: 's' };
                if (R === 1) {
                    wsStats[addr].s = headerStyle('4338CA');
                } else if (R >= 2) {
                    const dataIdx = R - 2;
                    const isEven = dataIdx % 2 === 0;
                    const row = statsData[dataIdx];

                    // Slot count columns (2-5): color-code based on value
                    if (C >= 2 && C <= 5 && row) {
                        const val = row[C];
                        let fg = '1E293B', bg = isEven ? 'F1F5F9' : 'FFFFFF';
                        if (val === 3) { fg = goodColor; bg = goodBg; }
                        else if (val > 3) { fg = badColor; bg = badBg; }
                        else if (val < 3 && val > 0) { fg = warnColor; bg = warnBg; }
                        wsStats[addr].s = {
                            font: { sz: 12, name: 'Calibri', bold: true, color: { rgb: fg } },
                            fill: { fgColor: { rgb: bg } },
                            alignment: { horizontal: 'center', vertical: 'center' },
                            border: borders,
                        };
                    } else if (C === 7 && row) {
                        // "Parfait" column
                        const isPerfect = row[7] !== '';
                        wsStats[addr].s = {
                            font: { sz: 11, name: 'Calibri', bold: true, color: { rgb: isPerfect ? goodColor : badColor } },
                            fill: { fgColor: { rgb: isPerfect ? perfectBg : (isEven ? 'F1F5F9' : 'FFFFFF') } },
                            alignment: { horizontal: 'center', vertical: 'center' },
                            border: borders,
                        };
                    } else if (C === 8 && row) {
                        // Repos max column — highlight if > 2
                        const restVal = row[8];
                        let fg = '1E293B', bg = isEven ? 'F1F5F9' : 'FFFFFF';
                        if (restVal <= 1) { fg = goodColor; bg = goodBg; }
                        else if (restVal === 2) { fg = warnColor; bg = warnBg; }
                        else { fg = badColor; bg = badBg; }
                        wsStats[addr].s = {
                            font: { sz: 11, name: 'Calibri', bold: true, color: { rgb: fg } },
                            fill: { fgColor: { rgb: bg } },
                            alignment: { horizontal: 'center', vertical: 'center' },
                            border: borders,
                        };
                    } else if (C === 10 && row) {
                        // Élite column
                        const isElite = row[10] !== '';
                        wsStats[addr].s = {
                            font: { sz: 12, name: 'Calibri', bold: isElite, color: { rgb: isElite ? 'D97706' : '94A3B8' } },
                            fill: { fgColor: { rgb: isElite ? 'FFFBEB' : (isEven ? 'F1F5F9' : 'FFFFFF') } },
                            alignment: { horizontal: 'center', vertical: 'center' },
                            border: borders,
                        };
                    } else if (C === 0) {
                        // Club name — bold
                        wsStats[addr].s = {
                            font: { sz: 11, name: 'Calibri', bold: true, color: { rgb: '0F172A' } },
                            fill: { fgColor: { rgb: isEven ? 'F1F5F9' : 'FFFFFF' } },
                            alignment: { vertical: 'center' },
                            border: borders,
                        };
                    } else {
                        wsStats[addr].s = cellCenter(isEven);
                    }
                }
            }
        }

        XLSX.utils.book_append_sheet(wb, wsStats, 'Statistiques');

        // ── Download ─────────────────────────────────────────────
        XLSX.writeFile(wb, `Planning_Tournoi_${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    return (
        <div className="flex flex-col gap-6 animate-fade-in">

            {/* Header & Controls */}
            <div className="section-header">
                <div>
                    <h2 className="section-title" style={{ marginBottom: '0.25rem' }}>
                        <span className="section-title-icon">📅</span>
                        <span>{selectedTeamObj ? `Calendrier : ${selectedTeamObj.name}` : 'Planning des Matchs'}</span>
                    </h2>
                    <p className="text-muted text-sm">
                        {selectedTeamObj
                            ? `Agenda complet pour ${selectedTeamObj.name}`
                            : 'Gérez et visualisez le calendrier du tournoi.'}
                    </p>
                </div>

                <div className="flex gap-2 flex-wrap items-center">
                    {/* Date Picker for Generation */}
                    {schedule.length === 0 && (
                        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-gray-200" style={{ marginRight: '1rem' }}>
                            <span className="text-xs font-bold text-gray-500 uppercase">Début:</span>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="text-sm font-semibold text-gray-700 bg-transparent border-none outline-none"
                            />
                        </div>
                    )}

                    <button onClick={() => setIsAddingMetric(!isAddingMetric)} className="btn btn-secondary">
                        + Match Manuel
                    </button>

                    <label className="btn btn-secondary" style={{ cursor: 'pointer', margin: 0 }}>
                        📥 Excel
                        <input type="file" accept=".xls,.xlsx,.csv" onChange={handleFileUpload} style={{ display: 'none' }} />
                    </label>

                    {schedule.length === 0 ? (
                        <button onClick={generateSchedule} className="btn btn-primary" disabled={Object.keys(pools).length === 0}>
                            ⚡ Auto
                        </button>
                    ) : (
                        <button onClick={clearSchedule} className="btn btn-danger">
                            🗑️ Reset
                        </button>
                    )}
                </div>
            </div>

            {/* Manual Match Form */}
            {isAddingMetric && (
                <div className="card" style={{ marginBottom: '1rem', border: '1px solid var(--color-primary)', animation: 'fadeIn 0.3s ease' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3>{editingMatch ? 'Modifier le Match' : 'Ajouter Un Match'}</h3>
                        <button onClick={() => { setIsAddingMetric(false); setEditingMatch(null); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
                    </div>
                    <form onSubmit={(e) => {
                        e.preventDefault();
                        const data = new FormData(e.target);
                        saveMatch(
                            editingMatch ? editingMatch.id : null,
                            data.get('teamA'),
                            data.get('teamB'),
                            data.get('label'),
                            data.get('date'),
                            data.get('time')
                        );
                    }} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', alignItems: 'end' }}>
                        <div>
                            <label className="label">Date</label>
                            <input type="date" name="date" required className="input" defaultValue={editingMatch?.date || ''} />
                        </div>
                        <div>
                            <label className="label">Heure</label>
                            <select name="time" className="input" defaultValue={editingMatch?.startTime || '09:00'}>
                                <option value="09:00">09:00</option>
                                <option value="11:00">11:00</option>
                                <option value="13:00">13:00</option>
                                <option value="15:00">15:00</option>
                            </select>
                        </div>
                        <div>
                            <label className="label">Équipe A</label>
                            <select name="teamA" required className="input" defaultValue={editingMatch?.teamA.id || ''}>
                                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="label">Équipe B</label>
                            <select name="teamB" required className="input" defaultValue={editingMatch?.teamB.id || ''}>
                                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="label">Type</label>
                            <input name="label" placeholder="Ex: Finale" className="input" defaultValue={editingMatch?.pool || ''} />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ height: '42px' }}>
                            {editingMatch ? 'Enregistrer' : 'Ajouter'}
                        </button>
                    </form>
                </div>
            )}

            {/* Warnings */}
            {Object.keys(pools).length === 0 && schedule.length === 0 && (
                <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-warning)', background: '#fffbeb' }}>
                    ⚠️ Aucune poule détectée. Veuillez d'abord générer les poules dans l'onglet "Poules".
                </div>
            )}

            {/* Filters & Export */}
            {schedule.length > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', padding: '1rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ fontWeight: 600 }}>Filtrer par équipe :</span>
                        <select
                            value={selectedTeamFilter}
                            onChange={(e) => setSelectedTeamFilter(e.target.value)}
                            className="input"
                            style={{ width: '250px' }}
                        >
                            <option value="">Toutes les équipes</option>
                            {teams.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                            className="btn btn-primary"
                            onClick={() => {
                                setExportType(selectedTeamFilter ? 'team' : 'global');
                                setShowExport(true);
                            }}
                        >
                            📸 {selectedTeamFilter ? `Exporter Agenda ${selectedTeamObj?.name}` : 'Exporter Image'}
                        </button>
                        <button
                            className="btn btn-secondary"
                            onClick={exportToExcel}
                            style={{
                                background: 'linear-gradient(135deg, #16a34a, #15803d)',
                                color: 'white',
                                border: 'none',
                                fontWeight: 700,
                            }}
                        >
                            📊 Export Excel
                        </button>
                    </div>
                </div>
            )}

            {/* Schedule List */}
            {filteredSchedule.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Group by Date */}
                    {Object.entries(filteredSchedule.reduce((acc, match) => {
                        if (!acc[match.date]) acc[match.date] = [];
                        acc[match.date].push(match);
                        return acc;
                    }, {})).sort((a, b) => new Date(a[0]) - new Date(b[0])).map(([date, matches]) => {
                        const dayLabel = matches[0]?.matchDayLabel;
                        const isPoolMatch = (m) => {
                            const p = m.pool || '';
                            return p === 'Phase de Poule' || p.startsWith('pool');
                        };
                        const isAllPoolMatches = matches.every(m => isPoolMatch(m));
                        return (
                            <div key={date}>
                                <div style={{
                                    borderLeft: '4px solid var(--color-secondary)',
                                    paddingLeft: '0.5rem',
                                    marginBottom: '1rem',
                                }}>
                                    <h3 style={{
                                        fontSize: '1.2rem',
                                        color: 'var(--color-primary-dark)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '1rem',
                                        marginBottom: '0.25rem',
                                    }}>
                                        <span>{new Date(date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                                        {dayLabel && <span className="badge badge-primary" style={{ fontSize: '0.8rem' }}>{dayLabel}</span>}
                                    </h3>
                                    {isAllPoolMatches && (
                                        <span style={{
                                            fontSize: '0.8rem',
                                            textTransform: 'uppercase',
                                            color: 'var(--color-text-muted)',
                                            letterSpacing: '2px',
                                            fontWeight: 600,
                                        }}>
                                            🏉 Phase de Poules
                                        </span>
                                    )}
                                </div>
                                <div style={{ display: 'grid', gap: '0.75rem' }}>
                                    {matches.sort((a, b) => a.startTime.localeCompare(b.startTime)).map((match) => (
                                        <div key={match.id} className="card" style={{
                                            padding: '1rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            borderLeft: `4px solid ${match.isElite ? '#f59e0b' : (match.teamA.id === selectedTeamFilter || match.teamB.id === selectedTeamFilter ? 'var(--color-secondary)' : 'transparent')}`
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flex: 1 }}>
                                                <div style={{
                                                    fontWeight: 700,
                                                    color: 'var(--color-primary)',
                                                    background: '#ecfdf5',
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: 'var(--radius-sm)'
                                                }}>
                                                    {match.startTime}
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '150px', justifyContent: 'flex-end' }}>
                                                        <span style={{ fontWeight: 600, color: match.teamA.id === selectedTeamFilter ? 'var(--color-secondary-dark)' : 'inherit' }}>{match.teamA.name}</span>
                                                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: match.teamA.colorPrimary, border: '1px solid #ddd' }} />
                                                    </div>
                                                    <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', fontWeight: 700 }}>VS</div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '150px' }}>
                                                        <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: match.teamB.colorPrimary, border: '1px solid #ddd' }} />
                                                        <span style={{ fontWeight: 600, color: match.teamB.id === selectedTeamFilter ? 'var(--color-secondary-dark)' : 'inherit' }}>{match.teamB.name}</span>
                                                    </div>
                                                </div>

                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto', marginRight: '1rem' }}>
                                                    {match.isElite && (
                                                        <span style={{
                                                            fontSize: '0.7rem', background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                                                            color: 'white', padding: '0.15rem 0.4rem', borderRadius: '4px',
                                                            fontWeight: 700, letterSpacing: '0.5px'
                                                        }}>⭐ ÉLITE</span>
                                                    )}
                                                    {/* Show pool label only for non-pool matches (Finale, etc.) */}
                                                    {match.pool && !isPoolMatch(match) && (
                                                        <span style={{
                                                            fontSize: '0.8rem',
                                                            textTransform: 'uppercase',
                                                            color: 'var(--color-text-muted)',
                                                            letterSpacing: '1px',
                                                            border: '1px solid var(--border-light)',
                                                            padding: '0.2rem 0.5rem',
                                                            borderRadius: '4px',
                                                        }}>
                                                            {match.pool}
                                                        </span>
                                                    )}
                                                    {/* Show specific pool letter when multiple pools */}
                                                    {match.pool && match.pool.startsWith('pool') && Object.keys(pools).length > 1 && (
                                                        <span style={{
                                                            fontSize: '0.75rem',
                                                            fontWeight: 700,
                                                            color: 'var(--color-primary)',
                                                            background: '#ecfdf5',
                                                            padding: '0.15rem 0.5rem',
                                                            borderRadius: '4px',
                                                        }}>
                                                            Poule {match.pool.replace('pool', '')}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button
                                                    onClick={() => startEditMatch(match)}
                                                    className="btn btn-secondary"
                                                    style={{ padding: '0.4rem', lineHeight: 1 }}
                                                    title="Modifier"
                                                >
                                                    ✏️
                                                </button>
                                                <button
                                                    onClick={() => deleteMatch(match.id)}
                                                    className="btn btn-secondary"
                                                    style={{ padding: '0.4rem', lineHeight: 1, color: 'var(--color-error)', borderColor: 'var(--color-error)' }}
                                                    title="Supprimer"
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                schedule.length > 0 && <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>Aucun match trouvé pour cette équipe.</div>
            )}

            {/* Scheduler Config Modal */}
            {showSchedulerConfig && (
                <SchedulerConfigModal
                    teams={Object.values(pools).flat()}
                    onClose={() => setShowSchedulerConfig(false)}
                    onGenerate={handleSchedulerGenerate}
                />
            )}

            {/* Export Modal */}
            {showExport && (
                <ScheduleExport
                    schedule={filteredSchedule}
                    type={exportType}
                    team={selectedTeamObj}
                    onClose={() => setShowExport(false)}
                />
            )}
        </div>
    );
};

export default Schedule;
