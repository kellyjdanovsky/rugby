import React, { useRef, useState } from 'react';
import { PosterPreviewWrapper } from '../../components/export/PosterPreviewWrapper';
import {
    colors,
    fonts,
    shadows,
    commonStyles,
} from '../../services/exportDesign';
import {
    ExportStyleSelector,
    getBackgroundByStyle,
} from '../../services/exportStyles';

const TeamProfile = ({ team, onClose }) => {
    const [bgImage, setBgImage] = useState(null);
    const fileInputRef = useRef(null);
    const [overlayOpacity, setOverlayOpacity] = useState(0.85);
    const [darkMode, setDarkMode] = useState(true);
    const [exportStyle, setExportStyle] = useState('hybrid');

    const handleBgChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => setBgImage(ev.target.result);
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    // Parsing players logic
    const forwards = [];
    const backs = [];
    const cleanStr = (s) => s ? s.replace(/\|/g, '').trim() : '';

    const players = team.players || [];
    players.forEach(p => {
        if (typeof p === 'string') {
            const parts = p.split(' - ');
            let name = 'Inconnu';
            let pos = 'Joueur';
            let num = '';

            // Flexible parsing
            if (parts.length >= 3) {
                num = cleanStr(parts[0]);
                name = cleanStr(parts[1]);
                pos = cleanStr(parts[2]);
            } else if (parts.length === 2) {
                if (!isNaN(parseFloat(parts[0]))) {
                    num = cleanStr(parts[0]);
                    name = cleanStr(parts[1]);
                } else {
                    name = cleanStr(parts[0]);
                    pos = cleanStr(parts[1]);
                }
            } else {
                name = cleanStr(parts[0]);
            }

            const searchPos = pos.toLowerCase();
            let isForward = /avant|pillier|pilier|taloneur|talonneur|deuxième|deuxieme|troisième|troisieme|ligne|8|huit/i.test(searchPos);
            let isBack = false;

            if (!isForward) {
                isBack = /arrière|arriere|demi|half|fly|wing|centre|fullback|ailier|ouverture|mêlée|melee|3\/4|trois-quarts/i.test(searchPos);
            }
            if (!isForward && !isBack && num) {
                const n = parseInt(num);
                if (!isNaN(n)) {
                    if (n >= 1 && n <= 8) isForward = true;
                    else if (n >= 9 && n <= 15) isBack = true;
                }
            }

            const playerObj = { name, pos, num };
            if (isForward) forwards.push(playerObj);
            else if (isBack) backs.push(playerObj);
            else {
                // If undetermined, guess by remaining slots or just add to backs
                if (forwards.length < 18) forwards.push(playerObj);
                else backs.push(playerObj);
            }
        }
    });

    // Team Colors
    const primary = team.colorPrimary || '#0f172a';
    const secondary = team.colorSecondary || '#fbbf24';
    const tertiary = team.colorTertiary || primary;
    const quaternary = team.colorQuaternary || secondary;

    // Theme Colors
    const themeBg = darkMode ? '#0f172a' : '#f8fafc';
    const themeText = darkMode ? '#ffffff' : '#0f172a';
    const cardBg = darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)';
    const borderColor = darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.1)';
    const subTextColor = darkMode ? '#cbd5e1' : '#64748b';

    // Dynamic height based on player count
    const totalPlayers = forwards.length + backs.length;
    const rowsForwards = Math.ceil(forwards.length / 3);
    const rowsBacks = Math.ceil(backs.length / 3);
    const exportHeight = Math.max(1600, 500 + ((rowsForwards + rowsBacks) * 85) + 300);

    // Helper to render player list
    const PlayerList = ({ title, list }) => (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <div style={{
                background: `linear-gradient(90deg, ${secondary}, transparent)`,
                padding: '0.5rem 1rem',
                borderRadius: '8px 0 0 8px',
                marginBottom: '0.5rem',
                borderLeft: `5px solid ${tertiary}`
            }}>
                <h3 style={{
                    margin: 0,
                    fontSize: '1.5rem',
                    fontWeight: 900,
                    textTransform: 'uppercase',
                    color: '#0f172a',
                    fontStyle: 'italic',
                    letterSpacing: '1px',
                    fontFamily: fonts.heading,
                }}>
                    {title}
                </h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.8rem' }}>
                {list.map((p, i) => (
                    <div key={i} style={{
                        display: 'flex',
                        alignItems: 'center',
                        background: cardBg,
                        borderRadius: '8px',
                        padding: '0.5rem',
                        border: `1px solid ${borderColor}`,
                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                    }}>
                        {/* Number Shield */}
                        <div style={{
                            width: '40px',
                            height: '40px',
                            background: secondary,
                            clipPath: 'polygon(50% 0, 100% 25%, 85% 100%, 15% 100%, 0 25%)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            marginRight: '1rem',
                            flexShrink: 0
                        }}>
                            <span style={{ fontWeight: 800, color: '#0f172a', fontSize: '1.1rem' }}>{p.num}</span>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{
                                fontWeight: 700,
                                fontSize: '1.1rem',
                                color: themeText,
                                textTransform: 'uppercase',
                                textShadow: darkMode ? '0 2px 4px rgba(0,0,0,0.5)' : 'none',
                                fontFamily: fonts.heading,
                            }}>
                                {p.name}
                            </span>
                            <span style={{
                                fontSize: '0.85rem',
                                color: subTextColor,
                                fontStyle: 'italic',
                                textTransform: 'capitalize'
                            }}>
                                {p.pos}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div style={commonStyles.exportContainer(darkMode)}>
            {/* Toolbar */}
            <div style={{ ...commonStyles.toolbar, flexDirection: 'column', gap: '1rem' }}>
                {/* Style Selector */}
                <div style={{ width: '100%' }}>
                    <ExportStyleSelector
                        currentStyle={exportStyle}
                        onStyleChange={setExportStyle}
                    />
                </div>

                {/* Controls */}
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
                    <button className="btn btn-secondary" onClick={onClose}>Fermer</button>
                    <button className="btn btn-secondary" onClick={() => setDarkMode(!darkMode)}>
                        {darkMode ? '☀️ Clair' : '🌙 Sombre'}
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderRight: '1px solid #e2e8f0', paddingRight: '15px' }}>
                        <button className="btn btn-secondary" onClick={() => fileInputRef.current.click()}>🖼️ Image Fond</button>
                        <input type="file" ref={fileInputRef} onChange={handleBgChange} style={{ display: 'none' }} accept="image/*" />
                    </div>

                    {bgImage && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#000' }}>Opacité:</span>
                            <input
                                type="range"
                                min="0" max="0.95" step="0.05"
                                value={overlayOpacity}
                                onChange={(e) => setOverlayOpacity(parseFloat(e.target.value))}
                                style={{ cursor: 'pointer' }}
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Export Card */}
            <PosterPreviewWrapper
                width={1200}
                height={exportHeight}
                fitMode="contain"
                filename={`Effectif_${team.name.replace(/\s+/g, '_')}`}
            >
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        backgroundColor: themeBg,
                        backgroundImage: bgImage
                            ? `linear-gradient(to bottom, rgba(2, 6, 23, ${overlayOpacity}), rgba(2, 6, 23, ${Math.min(1, overlayOpacity + 0.1)})), url(${bgImage})`
                            : darkMode ? `
                                radial-gradient(circle at 0% 0%, ${primary}90 0%, transparent 50%),
                                radial-gradient(circle at 100% 100%, ${secondary}90 0%, transparent 50%),
                                ${team.colorTertiary ? `radial-gradient(circle at 100% 0%, ${tertiary}60 0%, transparent 40%),` : ''}
                                ${team.colorQuaternary ? `radial-gradient(circle at 0% 100%, ${quaternary}60 0%, transparent 40%),` : ''}
                                radial-gradient(circle at 50% 50%, #1e293b 0%, #0f172a 100%)
                            ` : `
                                radial-gradient(circle at 0% 0%, ${primary}20 0%, transparent 50%),
                                radial-gradient(circle at 100% 100%, ${secondary}20 0%, transparent 50%),
                                ${team.colorTertiary ? `radial-gradient(circle at 100% 0%, ${tertiary}15 0%, transparent 40%),` : ''}
                                ${team.colorQuaternary ? `radial-gradient(circle at 0% 100%, ${quaternary}15 0%, transparent 40%),` : ''}
                                radial-gradient(circle at 50% 50%, #ffffff 0%, #f1f5f9 100%)
                            `,
                        backgroundSize: 'cover',
                        color: themeText,
                        fontFamily: fonts.body,
                        display: 'flex',
                        flexDirection: 'column',
                        position: 'relative',
                        overflow: 'hidden',
                        boxShadow: '0 0 100px rgba(0,0,0,0.8)'
                    }}
                >
                    {!bgImage && (
                        getBackgroundByStyle(exportStyle, {
                            primaryColor: primary,
                            secondaryColor: secondary,
                            tertiaryColor: tertiary,
                            quaternaryColor: quaternary,
                            darkMode,
                        })
                    )}

                    {/* Noise Overlay */}
                    <div style={{
                        position: 'absolute', inset: 0,
                        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='${darkMode ? '0.07' : '0.04'}'/%3E%3C/svg%3E")`,
                        opacity: 0.6,
                        zIndex: 2,
                        pointerEvents: 'none',
                        mixBlendMode: darkMode ? 'overlay' : 'multiply'
                    }} />

                    {/* Decorative Side Stripes */}
                    <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '15px', background: primary, zIndex: 10 }}></div>
                    <div style={{ position: 'absolute', top: 0, bottom: 0, left: '15px', width: '8px', background: tertiary, zIndex: 10 }}></div>
                    {team.colorQuaternary && (
                        <div style={{ position: 'absolute', top: 0, bottom: 0, left: '23px', width: '4px', background: quaternary, zIndex: 10 }}></div>
                    )}

                    {/* Header */}
                    <div style={{
                        padding: '4rem 4rem 2rem 5rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderBottom: '1px solid rgba(255,255,255,0.1)',
                        background: 'linear-gradient(to bottom, rgba(0,0,0,0.4), transparent)',
                        zIndex: 10,
                        position: 'relative',
                    }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '1rem',
                                color: secondary, fontWeight: 700, letterSpacing: '3px', textTransform: 'uppercase', fontSize: '1.2rem',
                                marginBottom: '0.5rem'
                            }}>
                                <span>Saison 2026</span>
                                <span style={{ width: '40px', height: '2px', background: tertiary }}></span>
                                <span>Effectif Officiel</span>
                            </div>
                            <h1 style={{
                                fontSize: '5rem', fontWeight: 900, lineHeight: 0.9, textTransform: 'uppercase', margin: 0,
                                textShadow: '0 4px 20px rgba(0,0,0,0.5)', fontFamily: fonts.heading,
                            }}>
                                {team.name}
                            </h1>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: '1rem' }}>
                                {team.city && <span style={{ background: 'rgba(255,255,255,0.1)', padding: '0.3rem 1rem', borderRadius: '20px', fontSize: '1rem', color: '#cbd5e1' }}>📍 {team.city}</span>}
                                {team.coach && <span style={{ background: 'rgba(255,255,255,0.1)', padding: '0.3rem 1rem', borderRadius: '20px', fontSize: '1rem', color: '#cbd5e1' }}>👔 Coach: {team.coach}</span>}
                            </div>
                        </div>

                        {/* Big Logo */}
                        {team.logo && (
                            <div style={{
                                width: '400px', height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                filter: 'drop-shadow(0 0 30px rgba(0,0,0,0.6))',
                                padding: '20px',
                            }}>
                                <img src={team.logo} className="export-logo-3d-large" style={{ width: '100%', height: '100%', objectFit: 'contain' }} alt={team.name} />
                            </div>
                        )}
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, padding: '3rem 5rem', display: 'flex', flexDirection: 'column', gap: '3rem', zIndex: 10, position: 'relative' }}>

                        {/* Avants */}
                        <PlayerList title="Les Avants" list={forwards} />

                        {/* Arrières */}
                        <PlayerList title="Les 3/4" list={backs} />

                    </div>

                    {/* Footer */}
                    <div style={{
                        padding: '2rem 5rem',
                        background: 'rgba(2, 6, 23, 0.95)',
                        borderTop: '1px solid rgba(255,255,255,0.1)',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        zIndex: 20,
                        position: 'relative',
                    }}>
                        <div style={{ display: 'flex', gap: '2rem', color: '#64748b', fontWeight: 700, fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            <span>Antsirabe Rugby Club</span>
                            <span>•</span>
                            <span>25ème Anniversaire</span>
                        </div>
                        <div>
                            <span style={{
                                color: secondary, fontWeight: 900, fontSize: '1.5rem', textTransform: 'uppercase', letterSpacing: '2px'
                            }}>
                                #WeAre{team.abbreviation || 'Rugby'}
                            </span>
                        </div>
                    </div>

                </div>
            </PosterPreviewWrapper>
        </div>
    );
};

export default TeamProfile;
