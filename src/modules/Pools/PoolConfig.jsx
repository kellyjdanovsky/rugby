import React, { useState, useEffect } from 'react';
import storage from '../../services/storage';

const PoolConfig = ({ onGenerate }) => {
    const [teamCount, setTeamCount] = useState(0);
    const [numPools, setNumPools] = useState(2);
    const [teams, setTeams] = useState([]);

    useEffect(() => {
        const loadedTeams = storage.getTeams();
        setTeams(loadedTeams);
        setTeamCount(loadedTeams.length);
    }, []);

    const handleGenerate = (method) => {
        // Basic validation
        if (teamCount < 2) {
            alert("Il faut au moins 2 équipes pour créer des poules.");
            return;
        }

        onGenerate(numPools, method, teams);
    };

    return (
        <div className="card">
            <h3>Configuration des Poules</h3>
            <div style={{ marginTop: 'var(--spacing-md)', display: 'grid', gap: 'var(--spacing-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--spacing-sm)', backgroundColor: 'var(--color-bg-base)', borderRadius: 'var(--radius-md)' }}>
                    <span style={{ fontWeight: 600 }}>Équipes Enregistrées :</span>
                    <span style={{ fontSize: '1.25rem', color: 'var(--color-primary)' }}>{teamCount}</span>
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)' }}>Nombre de Poules</label>
                    <select
                        value={numPools}
                        onChange={(e) => setNumPools(parseInt(e.target.value))}
                        style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: '1px solid #cbd5e1' }}
                    >
                        {[1, 2, 3, 4, 6, 8].map(n => (
                            <option key={n} value={n}>{n} {n === 1 ? 'Poule' : 'Poules'}</option>
                        ))}
                    </select>
                </div>

                <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-sm)' }}>
                    <button
                        className="btn btn-primary"
                        style={{ flex: 1 }}
                        onClick={() => handleGenerate('auto')}
                    >
                        Distribution Auto ⚡
                    </button>
                    <button
                        className="btn btn-secondary"
                        style={{ flex: 1 }}
                        onClick={() => handleGenerate('manual')}
                    >
                        Configuration Manuelle 🖐️
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PoolConfig;
