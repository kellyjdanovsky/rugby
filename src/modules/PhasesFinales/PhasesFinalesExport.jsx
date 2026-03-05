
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

const PhasesFinalesExport = ({ bracket, tournamentName, onClose }) => {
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

    // Theme colors
    const themeBg = darkMode ? colors.navy[900] : colors.slate[50];
    const themeText = darkMode ? '#ffffff' : colors.navy[800];
    const themeTextMuted = darkMode ? colors.slate[400] : colors.slate[500];
    const primaryColor = colors.sky[400];
    const secondaryColor = colors.amber[400];

    // Stage styling
    const stageColors = {
        qf: { bg: 'rgba(56, 189, 248, 0.15)', border: `1px solid rgba(56, 189, 248, 0.3)`, label: colors.sky[400], badge: colors.sky[400] },
        sf: { bg: 'rgba(168, 85, 247, 0.15)', border: `1px solid rgba(168, 85, 247, 0.3)`, label: '#a855f7', badge: '#a855f7' },
        final: { bg: 'rgba(250, 204, 21, 0.15)', border: `2px solid rgba(250, 204, 21, 0.5)`, label: colors.amber[400], badge: colors.amber[400] },
    };

    const RenderMatch = ({ match, stage }) => {
        const stageStyle = stageColors[stage] || stageColors.qf;
        const isFinal = stage === 'final';

        return (
            <div style={{
                background: darkMode
                    ? stageStyle.bg
                    : 'rgba(255,255,255,0.95)',
                border: stageStyle.border,
                borderRadius: '16px',
                padding: isFinal ? '20px 24px' : '14px 18px',
                width: isFinal ? '300px' : '260px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                position: 'relative',
                boxShadow: isFinal
                    ? `0 8px 32px rgba(250,204,21,0.2), ${shadows.glowSoft(colors.amber[400])}`
                    : `0 4px 20px rgba(0,0,0,${darkMode ? 0.4 : 0.1})`,
            }}>
                {/* Match label */}
                <div style={{
                    fontSize: '0.7rem',
                    textTransform: 'uppercase',
                    color: stageStyle.label,
                    fontWeight: 800,
                    textAlign: 'center',
                    letterSpacing: '2px',
                    fontFamily: sHeadingFont,
                }}>
                    {match.label}
                </div>

                {/* Team A */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`,
                    paddingBottom: '8px',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {match.teamA.logo ? (
                            <img className="export-logo-3d" src={match.teamA.logo} style={{ width: '32px', height: '32px', objectFit: 'contain' }} alt="" />
                        ) : (
                            <div style={{
                                width: '32px', height: '32px', borderRadius: '50%',
                                background: match.teamA.colorPrimary || (darkMode ? colors.slate[600] : '#e2e8f0'),
                            }} />
                        )}
                        <span style={{
                            fontWeight: 700,
                            fontSize: isFinal ? '1rem' : '0.9rem',
                            color: themeText,
                            fontFamily: sBodyFont,
                        }}>
                            {match.teamA.abbreviation || match.teamA.name || 'TBD'}
                        </span>
                    </div>
                    {match.scoreA !== '' && match.scoreA !== undefined && (
                        <span style={{
                            fontWeight: 900,
                            fontSize: isFinal ? '1.4rem' : '1.15rem',
                            color: themeText,
                            fontFamily: sHeadingFont,
                        }}>
                            {match.scoreA}
                        </span>
                    )}
                </div>

                {/* Team B */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {match.teamB.logo ? (
                            <img className="export-logo-3d" src={match.teamB.logo} style={{ width: '32px', height: '32px', objectFit: 'contain' }} alt="" />
                        ) : (
                            <div style={{
                                width: '32px', height: '32px', borderRadius: '50%',
                                background: match.teamB.colorPrimary || (darkMode ? colors.slate[600] : '#e2e8f0'),
                            }} />
                        )}
                        <span style={{
                            fontWeight: 700,
                            fontSize: isFinal ? '1rem' : '0.9rem',
                            color: themeText,
                            fontFamily: sBodyFont,
                        }}>
                            {match.teamB.abbreviation || match.teamB.name || 'TBD'}
                        </span>
                    </div>
                    {match.scoreB !== '' && match.scoreB !== undefined && (
                        <span style={{
                            fontWeight: 900,
                            fontSize: isFinal ? '1.4rem' : '1.15rem',
                            color: themeText,
                            fontFamily: sHeadingFont,
                        }}>
                            {match.scoreB}
                        </span>
                    )}
                </div>
            </div>
        );
    };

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
                width={1600}
                height={900}
                containerWidth={1200}
                containerHeight={675}
                filename={`tableau_finales_${new Date().toISOString().split('T')[0]}`}
            >
                <div
                    style={{
                        width: '1600px',
                        height: '900px',
                        backgroundColor: themeBg,
                        backgroundImage: bgImage
                            ? `linear-gradient(to bottom, ${darkMode ? 'rgba(2,6,23,' : 'rgba(255,255,255,'}${overlayOpacity}), ${darkMode ? 'rgba(2,6,23,' : 'rgba(255,255,255,'}${Math.min(1, overlayOpacity + 0.05)})), url(${bgImage})`
                            : 'none',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        fontFamily: sBodyFont,
                        color: themeText,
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
                        marginTop: '-8px',
                        marginBottom: '8px',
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
                                🏆 Phases Finales
                            </span>
                        </div>
                    </div>

                    {/* Bracket Structure */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        width: '100%',
                        maxWidth: '1500px',
                        flex: 1,
                        zIndex: 10,
                        alignItems: 'center',
                        padding: '0 40px 20px',
                        margin: '0 auto',
                        position: 'relative',
                    }}>

                        {/* QF Column */}
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-around', height: '100%' }}>
                            <div style={{
                                color: stageColors.qf.label,
                                textAlign: 'center',
                                textTransform: 'uppercase',
                                fontWeight: 800,
                                marginBottom: '16px',
                                letterSpacing: '3px',
                                fontFamily: sHeadingFont,
                                fontSize: '0.9rem',
                            }}>Quarts de Finale</div>
                            {bracket.qf.map(m => (
                                <div key={m.id} style={{ margin: '6px 0' }}>
                                    <RenderMatch match={m} stage="qf" />
                                </div>
                            ))}
                        </div>

                        {/* Connector Lines */}
                        <div style={{ width: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={{
                                width: '2px',
                                height: '60%',
                                background: `linear-gradient(180deg, ${primaryColor}40, ${secondaryColor}40)`,
                            }} />
                        </div>

                        {/* SF Column */}
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-around', height: '60%' }}>
                            <div style={{
                                color: stageColors.sf.label,
                                textAlign: 'center',
                                textTransform: 'uppercase',
                                fontWeight: 800,
                                marginBottom: '16px',
                                letterSpacing: '3px',
                                fontFamily: sHeadingFont,
                                fontSize: '0.9rem',
                            }}>Demi-Finales</div>
                            {bracket.sf.map(m => (
                                <div key={m.id} style={{ margin: '10px 0' }}>
                                    <RenderMatch match={m} stage="sf" />
                                </div>
                            ))}
                        </div>

                        {/* Connector Lines */}
                        <div style={{ width: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={{
                                width: '2px',
                                height: '40%',
                                background: `linear-gradient(180deg, ${stageColors.sf.label}40, ${colors.amber[400]}40)`,
                            }} />
                        </div>

                        {/* Final Column */}
                        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
                            <div style={{
                                color: colors.amber[400],
                                textAlign: 'center',
                                textTransform: 'uppercase',
                                fontWeight: 900,
                                marginBottom: '20px',
                                letterSpacing: '4px',
                                fontSize: '1.3rem',
                                fontFamily: sHeadingFont,
                                textShadow: `0 2px 15px rgba(250,204,21,0.4)`,
                            }}>
                                🏆 Finale
                            </div>
                            {bracket.final && (
                                <RenderMatch match={bracket.final} stage="final" />
                            )}
                        </div>
                    </div>

                    {/* --- FOOTER --- */}
                    <div style={{
                        padding: '12px 40px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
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
                                Tableau des Phases Finales
                            </span>
                        </div>
                        <DecorativeElements.LogoWatermark color={secondaryColor} size={40} opacity={0.7} />
                    </div>
                </div>
            </PosterPreviewWrapper>
        </div>
    );
};

export default PhasesFinalesExport;
