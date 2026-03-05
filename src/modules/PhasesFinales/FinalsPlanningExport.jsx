
import React, { useRef, useState } from 'react';
import { PosterPreviewWrapper } from '../../components/export/PosterPreviewWrapper';
import tournamentLogo from '../../assets/logo_tournoi.jpg';
import malagasyLogo from '../../assets/malagasy_rugby.png';
import {
    colors,
    fonts,
    shadows,
    gradients,
    commonStyles,
    BackgroundLayers,
    DecorativeElements,
} from '../../services/exportDesign';
import {
    ExportStyleSelector,
    getBackgroundByStyle,
    getStyleLayout,
    getTextStyle,
    getBadgeStyle,
    TournamentHeader,

} from '../../services/exportStyles';

const FinalsPlanningExport = ({ bracket, tournamentName, onClose }) => {
    const exportRef = useRef(null);
    const fileInputRef = useRef(null);
    const [bgImage, setBgImage] = useState(null);
    const [overlayOpacity, setOverlayOpacity] = useState(0.9);
    const [darkMode, setDarkMode] = useState(true);
    const [exportStyle, setExportStyle] = useState('hybrid');

    // Dynamic Style Configuration
    const styleLayout = getStyleLayout(exportStyle, darkMode);
    const sHeadingFont = styleLayout.typography.heading.fontFamily;
    const sBodyFont = styleLayout.typography.body.fontFamily;
    const sCardRadius = styleLayout.layout.cardBorderRadius;


    const handleBgChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => setBgImage(ev.target.result);
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    // Collect all active/scheduled matches from the bracket
    const getScheduledMatches = () => {
        const matches = [];
        const process = (list, stageName) => {
            if (!list) return;
            // If it's the final object (not array)
            if (!Array.isArray(list)) {
                if (list && list.teamA && list.teamB && list.date) {
                    matches.push({ ...list, stage: stageName });
                }
                return;
            }
            list.forEach(m => {
                if (m.teamA && m.teamB && m.date) {
                    matches.push({ ...m, stage: stageName });
                }
            });
        };

        process(bracket.qf, 'Quart de Finale');
        process(bracket.sf, 'Demi-Finale');
        process(bracket.final, 'Finale');

        return matches.sort((a, b) => new Date(a.date) - new Date(b.date));
    };

    const matches = getScheduledMatches();

    // Theme colors
    const themeBg = darkMode ? colors.navy[900] : colors.slate[50];
    const themeText = darkMode ? '#ffffff' : colors.navy[800];
    const themeTextMuted = darkMode ? colors.slate[400] : colors.slate[500];
    const primaryColor = colors.sky[400];
    const secondaryColor = colors.amber[400];

    // Stage badge colors
    const getStageBadge = (stage) => {
        switch (stage) {
            case 'Quart de Finale':
                return { bg: 'rgba(56, 189, 248, 0.2)', border: `1px solid ${colors.sky[400]}60`, text: colors.sky[400] };
            case 'Demi-Finale':
                return { bg: 'rgba(168, 85, 247, 0.2)', border: '1px solid rgba(168, 85, 247, 0.6)', text: '#a855f7' };
            case 'Finale':
                return { bg: 'rgba(250, 204, 21, 0.2)', border: `1px solid ${colors.amber[400]}80`, text: colors.amber[400] };
            default:
                return { bg: 'rgba(148, 163, 184, 0.2)', border: `1px solid ${colors.slate[400]}60`, text: colors.slate[300] };
        }
    };

    // Dynamic export height based on number of matches
    const estimatedHeight = 350 + (matches.length * 130) + 100;
    const exportHeight = Math.max(800, estimatedHeight);

    return (
        <div style={commonStyles.exportContainer(darkMode)}>
            {/* Toolbar */}
            <div style={{ ...commonStyles.toolbar, flexDirection: 'column', gap: '1rem' }}>
                <div style={{ width: '100%' }}>
                    <ExportStyleSelector
                        currentStyle={exportStyle}
                        onStyleChange={setExportStyle}
                    />
                </div>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
                    <button className="btn btn-secondary" onClick={onClose}>Fermer</button>
                    <button className="btn btn-secondary" onClick={() => setDarkMode(!darkMode)}>
                        {darkMode ? '☀️ Mode Clair' : '🌙 Mode Sombre'}
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderRight: '1px solid #e2e8f0', paddingRight: '15px' }}>
                        <button className="btn btn-secondary" onClick={() => fileInputRef.current.click()}>🖼️ Changer Fond</button>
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
                containerWidth={1000}
                containerHeight={Math.min(700, exportHeight * 0.85)}
                filename={`planning_phases_finales_${new Date().toISOString().split('T')[0]}`}
                fitMode="contain"
            >
                <div
                    style={{
                        width: '1200px',
                        minHeight: `${exportHeight}px`,
                        backgroundColor: themeBg,
                        backgroundImage: bgImage
                            ? `linear-gradient(to bottom, ${darkMode ? 'rgba(2,6,23,' : 'rgba(255,255,255,'}${overlayOpacity}), ${darkMode ? 'rgba(2,6,23,' : 'rgba(255,255,255,'}${Math.min(1, overlayOpacity + 0.05)})), url(${bgImage})`
                            : 'none',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        color: themeText,
                        display: 'flex',
                        flexDirection: 'column',
                        position: 'relative',
                        fontFamily: sBodyFont,
                        overflow: 'hidden',
                        boxShadow: '0 0 100px rgba(0,0,0,0.8)',
                    }}
                >
                    {/* Background Layers */}
                    {!bgImage && (
                        <>
                            {getBackgroundByStyle(exportStyle, {
                                primaryColor,
                                secondaryColor,
                                darkMode,
                            })}
                            <DecorativeElements
                                primaryColor={primaryColor}
                                secondaryColor={secondaryColor}
                                variant="lines"
                            />
                        </>
                    )}

                    {/* --- HEADER --- */}
                    <TournamentHeader
                        darkMode={darkMode}
                        primaryColor={primaryColor}
                        secondaryColor={secondaryColor}
                        styleId={exportStyle}
                        logoTournoi={tournamentLogo}
                        logoMalagasy={malagasyLogo}
                        compact
                    />

                    {/* Title Badge */}
                    <div style={{
                        textAlign: 'center',
                        zIndex: 20,
                        position: 'relative',
                        marginBottom: '24px',
                    }}>
                        <div style={{
                            display: 'inline-block',
                            background: `linear-gradient(135deg, rgba(250,204,21,0.2) 0%, rgba(250,204,21,0.05) 100%)`,
                            border: `2px solid rgba(250,204,21,0.5)`,
                            padding: '10px 48px',
                            borderRadius: '50px',
                            boxShadow: shadows.glowSoft(colors.amber[400]),
                        }}>
                            <span style={{
                                fontSize: '1.8rem',
                                fontWeight: 900,
                                color: colors.amber[400],
                                textTransform: 'uppercase',
                                letterSpacing: '4px',
                                fontFamily: sHeadingFont,
                            }}>
                                📋 Planning des Matchs
                            </span>
                        </div>
                        <div style={{
                            fontSize: '14px',
                            fontWeight: 600,
                            letterSpacing: '3px',
                            textTransform: 'uppercase',
                            color: themeTextMuted,
                            marginTop: '10px',
                        }}>
                            Phases Finales • Saison 2026
                        </div>
                    </div>

                    {/* Matches Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, 1fr)',
                        gap: '20px',
                        width: '100%',
                        maxWidth: '1100px',
                        margin: '0 auto',
                        padding: '0 40px',
                        zIndex: 10,
                        flex: 1,
                    }}>
                        {matches.length === 0 ? (
                            <div style={{
                                gridColumn: 'span 2',
                                textAlign: 'center',
                                color: themeTextMuted,
                                fontSize: '1.3rem',
                                padding: '60px 20px',
                                fontWeight: 600,
                                fontFamily: sBodyFont,
                            }}>
                                Aucun match planifié avec une date.
                            </div>
                        ) : matches.map((match, i) => {
                            const badge = getStageBadge(match.stage);
                            return (
                                <div key={i} style={{
                                    background: darkMode
                                        ? 'rgba(255,255,255,0.06)'
                                        : 'rgba(255,255,255,0.9)',
                                    border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`,
                                    borderRadius: '16px',
                                    padding: '24px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '16px',
                                    boxShadow: `0 4px 20px rgba(0,0,0,${darkMode ? 0.3 : 0.08})`,
                                }}>
                                    {/* Header: Stage & Date */}
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
                                        paddingBottom: '12px',
                                    }}>
                                        <span style={{
                                            background: badge.bg,
                                            border: badge.border,
                                            color: badge.text,
                                            padding: '5px 16px',
                                            borderRadius: '20px',
                                            fontWeight: 700,
                                            fontSize: '0.8rem',
                                            textTransform: 'uppercase',
                                            fontFamily: sHeadingFont,
                                            letterSpacing: '1px',
                                        }}>
                                            {match.stage}
                                        </span>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{
                                                color: themeText,
                                                fontWeight: 700,
                                                fontSize: '0.95rem',
                                            }}>
                                                {new Date(match.date).toLocaleDateString('fr-FR', {
                                                    weekday: 'long',
                                                    day: 'numeric',
                                                    month: 'long'
                                                })}
                                            </div>
                                            {match.time && (
                                                <div style={{
                                                    color: themeTextMuted,
                                                    fontSize: '0.85rem',
                                                    fontWeight: 600,
                                                }}>
                                                    ⏰ {match.time}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Teams */}
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        flex: 1,
                                    }}>
                                        {/* Team A */}
                                        <div style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            gap: '8px',
                                            flex: 1,
                                        }}>
                                            {match.teamA.logo ? (
                                                <img className="export-logo-3d"
                                                    src={match.teamA.logo}
                                                    style={{
                                                        width: '56px',
                                                        height: '56px',
                                                        objectFit: 'contain',
                                                    }}
                                                    alt=""
                                                />
                                            ) : (
                                                <div style={{
                                                    width: '56px',
                                                    height: '56px',
                                                    borderRadius: '50%',
                                                    background: match.teamA.colorPrimary || (darkMode ? colors.slate[600] : '#cbd5e1'),
                                                }} />
                                            )}
                                            <span style={{
                                                fontWeight: 800,
                                                fontSize: '1rem',
                                                textAlign: 'center',
                                                color: themeText,
                                                fontFamily: sBodyFont,
                                            }}>
                                                {match.teamA.abbreviation || match.teamA.name || 'TBD'}
                                            </span>
                                        </div>

                                        <div style={{
                                            padding: '0 16px',
                                            fontWeight: 900,
                                            fontSize: '1.6rem',
                                            color: themeTextMuted,
                                            fontFamily: sHeadingFont,
                                            letterSpacing: '2px',
                                        }}>
                                            VS
                                        </div>

                                        {/* Team B */}
                                        <div style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            gap: '8px',
                                            flex: 1,
                                        }}>
                                            {match.teamB.logo ? (
                                                <img className="export-logo-3d"
                                                    src={match.teamB.logo}
                                                    style={{
                                                        width: '56px',
                                                        height: '56px',
                                                        objectFit: 'contain',
                                                    }}
                                                    alt=""
                                                />
                                            ) : (
                                                <div style={{
                                                    width: '56px',
                                                    height: '56px',
                                                    borderRadius: '50%',
                                                    background: match.teamB.colorPrimary || (darkMode ? colors.slate[600] : '#cbd5e1'),
                                                }} />
                                            )}
                                            <span style={{
                                                fontWeight: 800,
                                                fontSize: '1rem',
                                                textAlign: 'center',
                                                color: themeText,
                                                fontFamily: sBodyFont,
                                            }}>
                                                {match.teamB.abbreviation || match.teamB.name || 'TBD'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* --- FOOTER --- */}
                    <div style={{
                        padding: '20px 40px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: 'auto',
                        background: darkMode
                            ? 'linear-gradient(0deg, rgba(0,0,0,0.5) 0%, transparent 100%)'
                            : 'linear-gradient(0deg, rgba(0,0,0,0.05) 0%, transparent 100%)',
                        zIndex: 20,
                        position: 'relative',
                    }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                        }}>
                            <span style={{
                                color: secondaryColor,
                                fontWeight: 800,
                                letterSpacing: '2px',
                                textTransform: 'uppercase',
                                fontSize: '0.9rem',
                                fontFamily: sHeadingFont,
                            }}>
                                {tournamentName || 'Tournoi'}
                            </span>
                            <span style={{
                                width: '5px', height: '5px',
                                background: secondaryColor,
                                borderRadius: '50%',
                                boxShadow: `0 0 6px ${secondaryColor}60`,
                            }} />
                            <span style={{
                                color: themeTextMuted,
                                fontSize: '0.85rem',
                                fontWeight: 600,
                            }}>
                                Planning Phases Finales
                            </span>
                        </div>
                        <DecorativeElements.LogoWatermark color={secondaryColor} size={40} opacity={0.7} />
                    </div>
                </div>
            </PosterPreviewWrapper>
        </div>
    );
};

export default FinalsPlanningExport;
