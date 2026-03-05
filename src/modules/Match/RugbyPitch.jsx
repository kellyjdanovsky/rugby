import React from 'react';

const RugbyPitch = ({ teamName, squad, colorPrimary, onPlayerClick }) => {
    // Standard Vertical Formation (1 -> 15)
    // Coords in % (Top, Left). Assuming Field is vertical, attacking Upwards.
    // 15 (Arriere) at bottom, 1-3 (Front row) at top? 
    // Usually formation diagrams show 1-15 from Top to Bottom (1 at top).
    // Let's follow the reference image: 1-3 Front, 15 Back.

    // Normalised position map for numbers 1-15
    const positions = {
        '1': { top: '30%', left: '20%' }, // Pilier G
        '2': { top: '30%', left: '50%' }, // Talon
        '3': { top: '30%', left: '80%' }, // Pilier D
        '4': { top: '42%', left: '35%' }, // 2eme Ligne
        '5': { top: '42%', left: '65%' }, // 2eme Ligne
        '6': { top: '52%', left: '20%' }, // 3eme L Aile
        '8': { top: '55%', left: '50%' }, // No 8
        '7': { top: '52%', left: '80%' }, // 3eme L Aile
        '9': { top: '65%', left: '35%' }, // Demi Melee
        '10': { top: '70%', left: '65%' }, // Ouverture
        '12': { top: '78%', left: '45%' }, // Centre
        '13': { top: '78%', left: '75%' }, // Centre
        '11': { top: '85%', left: '15%' }, // Ailier
        '14': { top: '85%', left: '85%' }, // Ailier
        '15': { top: '92%', left: '50%' }, // Arriere
    };

    // Helper to find player by specific jersey number from the strings
    const getPlayerByNum = (n) => {
        return squad.find(pStr => {
            const parts = pStr.split(' - ');
            // Check exact number match '1' vs '11'
            return parts[0].trim() === n.toString();
        });
    };

    // Subs box
    const subs = squad.filter(pStr => {
        const num = parseInt(pStr.split(' - ')[0]);
        return num > 15; // Assuming >15 are subs
    });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '1rem' }}>
            {/* Field */}
            <div style={{
                position: 'relative',
                width: '100%',
                flex: 1,
                backgroundColor: '#064e3b',
                backgroundImage: `
                    repeating-linear-gradient(0deg, transparent, transparent 10%, rgba(0,0,0,0.15) 10%, rgba(0,0,0,0.15) 20%),
                    linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.2) 100%)
                `,
                border: '4px solid rgba(255,255,255,0.7)',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: 'inset 0 0 50px rgba(0,0,0,0.3), 0 10px 25px rgba(0,0,0,0.1)'
            }}>
                {/* Field Markings */}
                <div style={{ position: 'absolute', top: '50%', width: '100%', height: '3px', background: 'rgba(255,255,255,0.6)', opacity: 1 }}></div>
                <div style={{ position: 'absolute', top: '22%', width: '100%', height: '2px', background: 'rgba(255,255,255,0.4)', opacity: 1 }}></div> {/* 22m */}
                <div style={{ position: 'absolute', bottom: '22%', width: '100%', height: '2px', background: 'rgba(255,255,255,0.4)', opacity: 1 }}></div> {/* 22m */}

                <div style={{ position: 'absolute', top: '40%', width: '100%', height: '1px', borderTop: '2px dashed rgba(255,255,255,0.3)', opacity: 1 }}></div> {/* 10m */}
                <div style={{ position: 'absolute', bottom: '40%', width: '100%', height: '1px', borderTop: '2px dashed rgba(255,255,255,0.3)', opacity: 1 }}></div> {/* 10m */}

                {/* Team Name Watermark */}
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', opacity: 0.1, fontSize: '3rem', fontWeight: 900, textAlign: 'center' }}>
                    {teamName}
                </div>

                {/* Players 1-15 */}
                {Object.keys(positions).map(numStr => {
                    const playerStr = getPlayerByNum(numStr);
                    const pos = positions[numStr];

                    let name = 'Vacant';
                    let num = numStr;
                    if (playerStr) {
                        const pParts = playerStr.split(' - ');
                        num = pParts[0];
                        name = pParts[1];
                    }

                    return (
                        <div
                            key={numStr}
                            onClick={() => playerStr && onPlayerClick && onPlayerClick({ original: playerStr, name, num })}
                            style={{
                                position: 'absolute',
                                top: pos.top,
                                left: pos.left,
                                transform: 'translate(-50%, -50%)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                cursor: 'pointer',
                                zIndex: 10,
                                width: '80px'
                            }}
                        >
                            {/* Jersey Icon */}
                            <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                background: colorPrimary,
                                border: '2px solid white',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'white',
                                fontWeight: 700,
                                fontSize: '0.9rem'
                            }}>
                                {num}
                            </div>
                            {/* Name Label */}
                            <div style={{
                                marginTop: '4px',
                                background: 'rgba(0,0,0,0.7)',
                                color: 'white',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                maxWidth: '100%'
                            }}>
                                {name.split(' ')[1] || name} {/* Last name preferred */}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Bench */}
            <div style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.8rem', textTransform: 'uppercase', color: '#64748b' }}>Finisseurs</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {subs.map((sub, i) => {
                        const parts = sub.split(' - ');
                        return (
                            <button
                                key={i}
                                onClick={() => onPlayerClick && onPlayerClick({ original: sub, name: parts[1], num: parts[0] })}
                                className="btn"
                                style={{ fontSize: '0.75rem', padding: '2px 8px', background: 'white', border: '1px solid #cbd5e1' }}
                            >
                                <strong>{parts[0]}</strong> {parts[1]}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default RugbyPitch;
