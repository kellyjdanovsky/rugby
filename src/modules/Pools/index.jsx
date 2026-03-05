import React, { useState, useEffect } from 'react';
import PoolConfig from './PoolConfig';
import PoolsExport from './PoolsExport';
import PoolsAnimation from './PoolsAnimation';
import storage from '../../services/storage';

const Pools = () => {
    const [pools, setPools] = useState({}); // { "A": [team1, team2], "B": [...] }
    const [teams, setTeams] = useState([]);
    const [hasPools, setHasPools] = useState(false);
    const [showExport, setShowExport] = useState(false);
    const [showAnimation, setShowAnimation] = useState(false);

    useEffect(() => {
        const savedPools = storage.getPools();
        const savedTeams = storage.getTeams();
        setTeams(savedTeams);

        if (savedPools && Object.keys(savedPools).length > 0) {
            setPools(savedPools);
            setHasPools(true);
        }
    }, []);

    const generatePools = (numPools, method, allTeams) => {
        if (allTeams.length === 0) return;

        const poolNames = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
        const newPools = {};

        // Initialize empty pools
        for (let i = 0; i < numPools; i++) {
            newPools[poolNames[i]] = [];
        }

        if (method === 'auto') {
            // Snake draft distribution for balance (assuming teams might be sorted by rank later, currently random)
            // For now, just simple round-robin distribution
            const shuffled = [...allTeams].sort(() => 0.5 - Math.random());

            shuffled.forEach((team, index) => {
                const poolIndex = index % numPools;
                newPools[poolNames[poolIndex]].push(team);
            });
        } else {
            // Manual: Put everyone in a "Unassigned" pool or first pool initially? 
            // For simplicity in this version, we'll put everyone in Pool A and let user move them.
            // Actually, let's just do random for now even for manual, and user can edit (drag drop could be next iteration)
            const shuffled = [...allTeams];
            shuffled.forEach((team, index) => {
                const poolIndex = index % numPools;
                newPools[poolNames[poolIndex]].push(team);
            });
        }

        setPools(newPools);
        setHasPools(true);
        storage.savePools(newPools);
    };

    const handleReset = () => {
        if (confirm("Cela effacera les assignations de poules actuelles. Continuer ?")) {
            setPools({});
            setHasPools(false);
            storage.savePools({});
        }
    };

    return (
        <div className="flex flex-col gap-6 animate-fade-in">
            {/* Header */}
            <div className="section-header">
                <div className="section-title">
                    <span className="section-title-icon">🎱</span>
                    <span>Gestion des Poules</span>
                </div>
                <div className="flex gap-2 flex-wrap">
                    {hasPools && (
                        <>
                            <button
                                onClick={() => setShowAnimation(true)}
                                className="btn btn-primary"
                                style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899)' }}
                            >
                                🎲 Animation Tirage
                            </button>
                            <button onClick={() => setShowExport(true)} className="btn btn-primary">
                                📸 Exporter Image
                            </button>
                            <button onClick={handleReset} className="btn btn-danger">
                                🗑️ Réinitialiser
                            </button>
                        </>
                    )}
                </div>
            </div>

            {showExport && (
                <PoolsExport pools={pools} onClose={() => setShowExport(false)} />
            )}

            {showAnimation && (
                <PoolsAnimation pools={pools} onClose={() => setShowAnimation(false)} />
            )}

            {!hasPools ? (
                <PoolConfig onGenerate={generatePools} />
            ) : (
                <div className="grid grid-auto-fit" style={{ gap: '1.5rem' }}>
                    {Object.entries(pools).map(([poolName, poolTeams]) => (
                        <div key={poolName} className="card card-hover stagger-item">
                            <div className="flex justify-between items-center" style={{
                                marginBottom: '1rem',
                                paddingBottom: '0.75rem',
                                borderBottom: 'var(--border-light)'
                            }}>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{Object.keys(pools).length > 1 ? `Poule ${poolName}` : 'Équipes'}</h3>
                                <span className="badge badge-primary">
                                    {poolTeams.length} Équipes
                                </span>
                            </div>

                            <div className="flex flex-col gap-2">
                                {poolTeams.map(team => (
                                    <div
                                        key={team.id}
                                        className="flex items-center gap-3"
                                        style={{
                                            padding: '0.5rem 0.75rem',
                                            backgroundColor: 'var(--color-bg-base)',
                                            borderRadius: 'var(--radius-sm)',
                                            borderLeft: `4px solid ${team.colorPrimary}`
                                        }}
                                    >
                                        {team.logo ? (
                                            <img
                                                src={team.logo}
                                                alt={team.name}
                                                className="avatar-sm"
                                                style={{ objectFit: 'contain' }}
                                            />
                                        ) : (
                                            <div
                                                className="avatar-sm"
                                                style={{
                                                    background: `linear-gradient(135deg, ${team.colorPrimary} 50%, ${team.colorSecondary} 50%)`
                                                }}
                                            />
                                        )}
                                        <span className="font-semibold truncate">{team.name}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Pools;
