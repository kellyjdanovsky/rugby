import React, { useRef, useState, useEffect } from 'react';
import tournamentLogo from '../../assets/logo_tournoi.jpg';
import malagasyLogo from '../../assets/malagasy_rugby.png';
import storage from '../../services/storage';
import {
    colors,
    fonts,
    shadows,
    gradients,
    commonStyles,
    getMatchDay,
    formatOrdinal,
} from '../../services/exportDesign';
import {
    EXPORT_STYLES,
    ExportStyleSelector,
    getBackgroundByStyle,
    getStyleLayout,
    getTextStyle,
    getBadgeStyle,
    TournamentHeader,
} from '../../services/exportStyles';
import { PosterPreviewWrapper } from '../../components/export/PosterPreviewWrapper';

const ManOfTheMatchExport = ({ match, onClose }) => {
    const cardRef = useRef(null);
    const playerPhotoInputRef = useRef(null);
    const [playerPhoto, setPlayerPhoto] = useState(null);
    const [overlayOpacity, setOverlayOpacity] = useState(0.6);
    const [darkMode, setDarkMode] = useState(true);
    const [exportStyle, setExportStyle] = useState('hybrid');

    // Dynamic Style Configuration
    const styleLayout = getStyleLayout(exportStyle, darkMode);
    const sHeadingFont = styleLayout.typography.heading.fontFamily;
    const sBodyFont = styleLayout.typography.body.fontFamily;
    const sCardRadius = styleLayout.layout.cardBorderRadius;
    const sEffects = styleLayout.effects;

    const [generating, setGenerating] = useState(false);

    // Fresh team data
    const [freshTeamA, setFreshTeamA] = useState(match.teamA);
    const [freshTeamB, setFreshTeamB] = useState(match.teamB);

    useEffect(() => {
        const teams = storage.getTeams();
        const foundA = teams.find(t => t.id === match.teamA.id || t.name === match.teamA.name);
        const foundB = teams.find(t => t.id === match.teamB.id || t.name === match.teamB.name);
        if (foundA) setFreshTeamA(foundA);
        if (foundB) setFreshTeamB(foundB);
    }, [match]);

    const currentMatchDay = getMatchDay(match.date);

    // Man of the Match data
    const motm = match.manOfTheMatch || {};
    const motmName = typeof motm === 'object' ? (motm.name || 'Inconnu') : motm;
    const motmNum = typeof motm === 'object' ? (motm.num || '') : '';
    const motmTeamName = typeof motm === 'object' ? (motm.team || '') : '';

    // Determine which team the MOTM belongs to
    const isTeamA = motmTeamName === freshTeamA.name;
    const motmTeam = isTeamA ? freshTeamA : freshTeamB;

    // Get position label based on number (rugby positions)
    const getPositionLabel = (num) => {
        const numInt = parseInt(num);
        const positions = {
            1: 'Pilier Gauche', 2: 'Talonneur', 3: 'Pilier Droit',
            4: '2ème Ligne', 5: '2ème Ligne',
            6: 'Flanker', 7: 'Flanker', 8: 'N°8',
            9: 'Demi de Mêlée', 10: 'Demi d\'Ouverture',
            11: 'Ailier', 12: 'Centre', 13: 'Centre', 14: 'Ailier',
            15: 'Arrière'
        };
        return positions[numInt] || 'Joueur';
    };

    // Colors
    const colorA = freshTeamA.colorPrimary || colors.navy[800];
    const colorB = freshTeamB.colorPrimary || colors.navy[800];
    const primaryColor = motmTeam.colorPrimary || colors.amber[400];
    const secondaryColor = motmTeam.colorSecondary || colors.navy[700];

    // Theme
    const themeBg = darkMode ? colors.navy[900] : colors.slate[50];
    const themeText = darkMode ? '#ffffff' : colors.navy[800];
    const themeTextMuted = darkMode ? colors.slate[400] : colors.slate[500];

    const handlePlayerPhotoChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => setPlayerPhoto(ev.target.result);
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    return (
        <div style={commonStyles.exportContainer(darkMode)}>
            {/* Toolbar */}
            <div style={{ ...commonStyles.toolbar, flexDirection: 'column', gap: '1rem' }}>
                {/* Style Selector - only visible when no photo */}
                {!playerPhoto && (
                    <div style={{ width: '100%' }}>
                        <ExportStyleSelector
                            currentStyle={exportStyle}
                            onStyleChange={setExportStyle}
                        />
                    </div>
                )}

                {/* Controls */}
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
                    <button className="btn btn-secondary" onClick={onClose}>Fermer</button>
                    <button className="btn btn-secondary" onClick={() => setDarkMode(!darkMode)}>
                        {darkMode ? '☀️ Clair' : '🌙 Sombre'}
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderRight: '1px solid #e2e8f0', paddingRight: '15px' }}>
                        <button
                            className="btn btn-secondary"
                            onClick={() => playerPhotoInputRef.current.click()}
                            style={{ background: playerPhoto ? '#10b981' : undefined, color: playerPhoto ? '#fff' : undefined }}
                        >
                            📷 Photo Joueur
                        </button>
                        <input type="file" ref={playerPhotoInputRef} onChange={handlePlayerPhotoChange} style={{ display: 'none' }} accept="image/*" />
                    </div>

                    {playerPhoto && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#000' }}>Opacité:</span>
                            <input
                                type="range"
                                min="0.2" max="0.9" step="0.05"
                                value={overlayOpacity}
                                onChange={(e) => setOverlayOpacity(parseFloat(e.target.value))}
                                style={{ cursor: 'pointer' }}
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Export Card wrapper */}
            <PosterPreviewWrapper
                width={1080}
                height={1350}
                containerWidth={450}
                containerHeight={562}
                filename={`Joueur_du_Match_${motmName.replace(/\s+/g, '_')}`}
            >
                {/* Dynamic Style Background - Always show */}
                {getBackgroundByStyle(exportStyle, {
                    primaryColor: primaryColor,
                    secondaryColor: secondaryColor,
                    tertiaryColor: colors.amber[400],
                    darkMode,
                })}

                {/* --- HEADER --- */}
                <div style={{ width: '100%', borderBottom: '1px solid rgba(255,255,255,0.1)', position: 'relative', zIndex: 10 }}>
                    <TournamentHeader
                        darkMode={darkMode}
                        primaryColor={colors.amber[400]}
                        secondaryColor={colors.navy[800]}
                        logoTournoi={tournamentLogo}
                        logoMalagasy={malagasyLogo}
                        compact={false}
                    />
                    {/* Sub-header */}
                    <div style={{
                        textAlign: 'center',
                        padding: '1rem 0',
                        background: 'linear-gradient(to right, transparent, rgba(0,0,0,0.3), transparent)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: '0.5rem',
                        position: 'relative',
                        zIndex: 15,
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ width: '40px', height: '1px', backgroundColor: colors.gold }} />
                            <h2 style={{
                                margin: 0,
                                fontSize: '1.8rem',
                                fontWeight: 800,
                                textTransform: 'uppercase',
                                letterSpacing: '4px',
                                color: colors.gold,
                                fontFamily: sHeadingFont,
                                textShadow: '0 2px 10px rgba(0,0,0,0.5)'
                            }}>
                                ⭐ Joueur du Match ⭐
                            </h2>
                            <div style={{ width: '40px', height: '1px', backgroundColor: colors.gold }} />
                        </div>
                        <span style={{
                            color: '#fff',
                            fontSize: '1rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '4px',
                            textShadow: '0 2px 10px rgba(0,0,0,0.5)'
                        }}>
                            {currentMatchDay}{formatOrdinal(currentMatchDay)} Journée
                        </span>
                    </div>
                </div>

                {/* --- SCORE SECTION --- */}
                <div style={{
                    padding: '2rem 4rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    zIndex: 10,
                }}>
                    {/* Team A */}
                    <div style={{ textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{
                            width: '120px',
                            height: '120px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: `0 0 40px ${colorA}40`,
                            marginBottom: '0.5rem',
                        }}>
                            {freshTeamA.logo ? (
                                <img className="export-logo-3d" src={freshTeamA.logo || ''} style={{ width: '100%', height: '100%', objectFit: 'contain' }} alt="" />
                            ) : (
                                <div style={{
                                    width: '80px',
                                    height: '80px',
                                    borderRadius: '50%',
                                    background: `linear-gradient(135deg, ${colorA} 0%, ${freshTeamA.colorSecondary || colorA} 100%)`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '2rem',
                                    fontWeight: 900,
                                    color: '#fff',
                                }}>
                                    {freshTeamA.abbreviation || 'A'}
                                </div>
                            )}
                        </div>
                        <h3 style={{
                            fontSize: '1.2rem',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            color: '#fff',
                            fontFamily: sHeadingFont,
                            margin: 0,
                            textShadow: '0 2px 10px rgba(0,0,0,0.8)',
                        }}>
                            {freshTeamA.abbreviation || freshTeamA.name}
                        </h3>
                    </div>

                    {/* Score Center */}
                    <div style={{
                        textAlign: 'center',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        padding: '0 2rem',
                    }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '1.5rem',
                            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.7) 100%)',
                            padding: '1rem 2rem',
                            borderRadius: '20px',
                            border: '2px solid rgba(255,255,255,0.1)',
                            boxShadow: shadows.depth3D,
                        }}>
                            <span style={{
                                fontSize: '4rem',
                                fontWeight: 900,
                                lineHeight: 1,
                                color: '#fff',
                                fontFamily: sHeadingFont,
                                textShadow: `0 0 20px ${colorA}60`,
                            }}>
                                {match.scoreA !== undefined ? match.scoreA : 0}
                            </span>
                            <span style={{
                                fontSize: '2rem',
                                opacity: 0.4,
                                color: '#fff',
                                fontWeight: 300,
                            }}>
                                -
                            </span>
                            <span style={{
                                fontSize: '4rem',
                                fontWeight: 900,
                                lineHeight: 1,
                                color: '#fff',
                                fontFamily: sHeadingFont,
                                textShadow: `0 0 20px ${colorB}60`,
                            }}>
                                {match.scoreB !== undefined ? match.scoreB : 0}
                            </span>
                        </div>
                        <div style={{
                            marginTop: '0.8rem',
                            padding: '0.4rem 1.5rem',
                            backgroundColor: 'rgba(255,255,255,0.05)',
                            borderRadius: '30px',
                            border: '1px solid rgba(255,255,255,0.1)',
                            fontSize: '0.9rem',
                            fontWeight: 700,
                            color: 'rgba(255,255,255,0.7)',
                            textTransform: 'uppercase',
                            letterSpacing: '3px',
                        }}>
                            Score Final
                        </div>
                    </div>

                    {/* Team B */}
                    <div style={{ textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{
                            width: '120px',
                            height: '120px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: `0 0 40px ${colorB}40`,
                            marginBottom: '0.5rem',
                        }}>
                            {freshTeamB.logo ? (
                                <img className="export-logo-3d" src={freshTeamB.logo || ''} style={{ width: '100%', height: '100%', objectFit: 'contain' }} alt="" />
                            ) : (
                                <div style={{
                                    width: '80px',
                                    height: '80px',
                                    borderRadius: '50%',
                                    background: `linear-gradient(135deg, ${colorB} 0%, ${freshTeamB.colorSecondary || colorB} 100%)`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '2rem',
                                    fontWeight: 900,
                                    color: '#fff',
                                }}>
                                    {freshTeamB.abbreviation || 'B'}
                                </div>
                            )}
                        </div>
                        <h3 style={{
                            fontSize: '1.2rem',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            color: '#fff',
                            fontFamily: sHeadingFont,
                            margin: 0,
                            textShadow: '0 2px 10px rgba(0,0,0,0.8)',
                        }}>
                            {freshTeamB.abbreviation || freshTeamB.name}
                        </h3>
                    </div>
                </div>

                {/* --- PLAYER SECTION - Photo centered with blended overlays --- */}
                <div style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '2rem 4rem',
                    position: 'relative',
                    zIndex: 10,
                    minHeight: '600px',
                }}>
                    {/* Centered Player Photo Container */}
                    <div
                        onClick={() => playerPhotoInputRef.current.click()}
                        style={{
                            width: '500px',
                            height: '580px',
                            borderRadius: sCardRadius,
                            overflow: 'hidden',
                            position: 'relative',
                            cursor: 'pointer',
                            boxShadow: `0 20px 80px rgba(0,0,0,0.6), 0 0 60px ${primaryColor}30`,
                        }}
                    >
                        {/* Photo or placeholder */}
                        {playerPhoto ? (
                            <img
                                src={playerPhoto}
                                alt="Joueur"
                                style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    objectPosition: 'center top',
                                }}
                            />
                        ) : (
                            <div style={{
                                width: '100%',
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: darkMode ? colors.navy[800] : colors.slate[200],
                                background: `linear-gradient(135deg, ${primaryColor}15 0%, transparent 50%, ${secondaryColor}10 100%)`,
                            }}>
                                <span style={{ fontSize: '6rem', opacity: 0.4 }}>📷</span>
                                <span style={{ marginTop: '1rem', fontSize: '1.2rem', fontWeight: 700, color: themeText, opacity: 0.6 }}>Cliquez pour ajouter</span>
                                <span style={{ fontSize: '1rem', color: themeText, opacity: 0.4 }}>une photo du joueur</span>
                            </div>
                        )}

                        {/* Team color overlay - blends with photo */}
                        {playerPhoto && (
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                background: `linear-gradient(135deg, ${primaryColor}${Math.round(overlayOpacity * 100).toString(16).padStart(2, '0')} 0%, ${secondaryColor}${Math.round(overlayOpacity * 70).toString(16).padStart(2, '0')} 50%, transparent 100%)`,
                                mixBlendMode: 'multiply',
                                pointerEvents: 'none',
                            }} />
                        )}

                        {/* Gradient fade at bottom for text */}
                        <div style={{
                            position: 'absolute',
                            bottom: 0, left: 0, right: 0,
                            height: '50%',
                            background: `linear-gradient(to top, ${primaryColor}E6 0%, ${primaryColor}80 30%, transparent 100%)`,
                            pointerEvents: 'none',
                        }} />

                        {/* Number Badge */}
                        {motmNum && (
                            <div style={{
                                position: 'absolute',
                                top: '20px',
                                left: '20px',
                                width: '70px',
                                height: '70px',
                                borderRadius: '50%',
                                backgroundColor: secondaryColor,
                                border: `4px solid ${primaryColor}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '2rem',
                                fontWeight: 900,
                                color: '#fff',
                                fontFamily: sHeadingFont,
                                boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
                            }}>
                                {motmNum}
                            </div>
                        )}

                        {/* MVP Star Badge */}
                        <div style={{
                            position: 'absolute',
                            top: '20px',
                            right: '20px',
                            backgroundColor: colors.gold,
                            color: '#000',
                            padding: '10px 20px',
                            borderRadius: '50px',
                            fontWeight: 900,
                            fontSize: '1rem',
                            fontFamily: sHeadingFont,
                            boxShadow: `0 4px 20px ${colors.gold}60`,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                        }}>
                            ⭐ MVP
                        </div>

                        {/* Player Name on photo */}
                        <div style={{
                            position: 'absolute',
                            bottom: '20px',
                            left: '20px',
                            right: '20px',
                            textAlign: 'center',
                        }}>
                            <h1 style={{
                                margin: 0,
                                fontSize: '3rem',
                                fontWeight: 900,
                                textTransform: 'uppercase',
                                fontFamily: sHeadingFont,
                                color: '#fff',
                                letterSpacing: '3px',
                                textShadow: '0 4px 20px rgba(0,0,0,0.8)',
                                lineHeight: 1,
                            }}>
                                {motmName}
                            </h1>
                            <div style={{
                                marginTop: '0.8rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '1rem',
                            }}>
                                <span style={{
                                    backgroundColor: 'rgba(255,255,255,0.4)', // Increased opacity
                                    color: '#fff',
                                    padding: '0.5rem 1.5rem',
                                    borderRadius: '50px',
                                    fontWeight: 700,
                                    fontSize: '1rem',
                                    fontFamily: sHeadingFont,
                                    textTransform: 'uppercase',
                                    letterSpacing: '1px',
                                }}>
                                    {getPositionLabel(motmNum)}
                                </span>
                                <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1.2rem' }}>•</span>
                                <span style={{
                                    color: '#fff',
                                    fontWeight: 700,
                                    fontSize: '1.1rem',
                                    fontFamily: sHeadingFont,
                                    textTransform: 'uppercase',
                                    letterSpacing: '1px',
                                    textShadow: '0 2px 10px rgba(0,0,0,0.5)',
                                }}>
                                    {motmTeam.name}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- FOOTER --- */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '1.5rem 3rem',
                    backgroundColor: 'rgba(2, 6, 23, 0.95)',
                    borderTop: `2px solid ${colors.gold}`,
                    color: '#fff',
                    flexShrink: 0,
                    position: 'relative',
                    zIndex: 20,
                    marginTop: 'auto'
                }}>
                    {/* Left: Season */}
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <span style={{ fontSize: '1.5rem' }}>🏉</span>
                        <span style={{
                            fontWeight: 800,
                            fontSize: '1.4rem',
                            textTransform: 'uppercase',
                            letterSpacing: '2px',
                            fontFamily: sHeadingFont,
                            color: '#94a3b8'
                        }}>
                            Saison 2026
                        </span>
                    </div>

                    {/* Right: Date */}
                    <div style={{
                        fontWeight: 700,
                        fontSize: '1.4rem',
                        textTransform: 'uppercase',
                        color: '#fff',
                        letterSpacing: '1px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem'
                    }}>
                        {match.date ? new Date(match.date).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        <span style={{ fontSize: '1.5rem', color: colors.amber[400] }}>🗓️</span>
                    </div>
                </div>
            </PosterPreviewWrapper>
        </div>
    );
};

export default ManOfTheMatchExport;
