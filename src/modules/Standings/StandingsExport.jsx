import React, { useRef, useState, useEffect } from 'react';
import { PosterPreviewWrapper } from '../../components/export/PosterPreviewWrapper';
import storage from '../../services/storage';
import tournamentLogo from '../../assets/logo_tournoi.jpg';
import malagasyLogo from '../../assets/malagasy_rugby.png';
import {
    colors,
    fonts,
    shadows,
    gradients,
    commonStyles,
    podiumStyles,
    BackgroundLayers,
    DecorativeElements,
    getMatchDay,
    formatOrdinal
} from '../../services/exportDesign';
import {
    ExportStyleSelector,
    getBackgroundByStyle,
    getStyleLayout,
    getTextStyle,
    getBadgeStyle,
    TournamentHeader,
} from '../../services/exportStyles';

const StandingsExport = ({ poolName, teams, isSinglePool, onClose }) => {
    const cardRef = useRef(null);
    const [bgImage, setBgImage] = useState(null);
    const [overlayOpacity, setOverlayOpacity] = useState(0.9);
    const [darkMode, setDarkMode] = useState(true);
    const [exportStyle, setExportStyle] = useState('hybrid');
    const fileInputRef = useRef(null);

    const teamCount = teams.length;
    // Header ~450px, each team ~100px, footer ~150px
    const exportHeight = Math.max(1350, 450 + (teamCount * 100) + 150);

    const handleBgChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => setBgImage(ev.target.result);
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const [currentMatchDayLabel, setCurrentMatchDayLabel] = useState('');

    useEffect(() => {
        const dayInfo = storage.getCurrentMatchDay();
        if (dayInfo) {
            setCurrentMatchDayLabel(dayInfo.label);
        }
    }, []);

    // Theme colors
    const themeBg = darkMode ? colors.navy[900] : colors.slate[50];
    const themeText = darkMode ? '#ffffff' : colors.navy[800];
    const themeTextMuted = darkMode ? colors.slate[400] : colors.slate[500];

    // Dynamic Style Configuration based on selected style
    const styleLayout = getStyleLayout(exportStyle, darkMode);
    const headingStyle = getTextStyle(exportStyle, 'heading', darkMode);
    const titleStyle = getTextStyle(exportStyle, 'title', darkMode);
    const subtitleStyle = getTextStyle(exportStyle, 'subtitle', darkMode);
    const bodyStyle = getTextStyle(exportStyle, 'body', darkMode);
    const primaryColor = teams[0]?.colorPrimary || colors.navy[800];
    const secondaryColor = teams[0]?.colorSecondary || colors.amber[400];
    const badgeStyle = getBadgeStyle(exportStyle, primaryColor, secondaryColor, darkMode);

    // Derived fonts for easy access
    const sHeadingFont = styleLayout.typography.heading.fontFamily;
    const sBodyFont = styleLayout.typography.body.fontFamily;
    const sCardRadius = styleLayout.layout.cardBorderRadius;

    // Qualification Logic
    const qualifiedCount = isSinglePool ? 8 : 4;
    const qualificationLabel = isSinglePool ? "Qualifié Phase Finale" : "Qualifié Quarts de Finale";

    // Get row styles based on position
    const getRowStyle = (index) => {
        const baseStyle = {
            display: 'grid',
            gridTemplateColumns: '80px 50px 4fr 0.8fr 0.8fr 0.8fr 1fr 1fr 1fr 1.2fr', // #, Trend, Team, MJ, V, D, PM, PE, Diff, Pts
            alignItems: 'center',
            padding: '19px 32px',
            borderRadius: '16px',
            marginBottom: '10px',
            position: 'relative',
            transition: 'all 0.3s ease',
        };

        if (index === 0) {
            return {
                ...baseStyle,
                ...podiumStyles.gold,
                background: darkMode
                    ? 'linear-gradient(135deg, rgba(250, 204, 21, 0.15) 0%, rgba(15, 23, 42, 0.9) 100%)'
                    : 'linear-gradient(135deg, rgba(250, 204, 21, 0.2) 0%, rgba(255, 255, 255, 0.9) 100%)',
                border: '1px solid rgba(250, 204, 21, 0.5)',
                borderLeft: `6px solid ${colors.gold}`,
                boxShadow: `0 8px 25px rgba(250, 204, 21, 0.25)`,
                transform: 'scale(1.03)',
                zIndex: 10,
            };
        } else if (index === 1) {
            return {
                ...baseStyle,
                ...podiumStyles.silver,
                background: darkMode
                    ? 'linear-gradient(135deg, rgba(148, 163, 184, 0.15) 0%, rgba(15, 23, 42, 0.9) 100%)'
                    : 'linear-gradient(135deg, rgba(148, 163, 184, 0.2) 0%, rgba(255, 255, 255, 0.9) 100%)',
                border: '1px solid rgba(148, 163, 184, 0.5)',
                borderLeft: `6px solid ${colors.silver}`,
                boxShadow: `0 6px 20px rgba(148, 163, 184, 0.2)`,
                transform: 'scale(1.02)',
                zIndex: 9,
            };
        } else if (index === 2) {
            return {
                ...baseStyle,
                ...podiumStyles.bronze,
                background: darkMode
                    ? 'linear-gradient(135deg, rgba(180, 83, 9, 0.15) 0%, rgba(15, 23, 42, 0.9) 100%)'
                    : 'linear-gradient(135deg, rgba(180, 83, 9, 0.2) 0%, rgba(255, 255, 255, 0.9) 100%)',
                border: '1px solid rgba(180, 83, 9, 0.5)',
                borderLeft: `6px solid ${colors.bronze}`,
                boxShadow: `0 5px 15px rgba(180, 83, 9, 0.15)`,
                transform: 'scale(1.01)',
                zIndex: 8,
            };
        } else if (index < qualifiedCount) {
            return {
                ...baseStyle,
                background: darkMode
                    ? 'linear-gradient(135deg, rgba(5, 150, 105, 0.25) 0%, rgba(15, 23, 42, 0.8) 100%)'
                    : 'linear-gradient(135deg, rgba(5, 150, 105, 0.2) 0%, rgba(255, 255, 255, 0.8) 100%)',
                border: '1px solid rgba(16, 185, 129, 0.5)',
                borderLeft: '5px solid #10b981',
                boxShadow: '0 4px 15px rgba(16, 185, 129, 0.15)',
                transform: 'scale(1)',
                zIndex: 5,
            };
        } else {
            return {
                ...baseStyle,
                background: darkMode
                    ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.4) 0%, rgba(15, 23, 42, 0.2) 100%)'
                    : 'linear-gradient(135deg, rgba(255, 255, 255, 0.4) 0%, rgba(241, 245, 249, 0.2) 100%)',
                border: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'}`,
                borderLeft: '5px solid transparent',
                boxShadow: 'none',
                opacity: 0.85,
                transform: 'scale(0.99)',
                zIndex: 1,
            };
        }
    };

    // Get rank display style
    const getRankStyle = (index) => {
        const baseStyle = {
            fontWeight: 900,
            fontFamily: sHeadingFont,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
        };

        if (index === 0) {
            return {
                ...baseStyle,
                fontSize: '45px',
                color: colors.gold,
                textShadow: shadows.glow(colors.gold),
            };
        } else if (index === 1) {
            return {
                ...baseStyle,
                fontSize: '38px',
                color: colors.silver,
                textShadow: '0 2px 10px rgba(226, 232, 240, 0.3)',
            };
        } else if (index === 2) {
            return {
                ...baseStyle,
                fontSize: '35px',
                color: colors.bronze,
                textShadow: '0 2px 10px rgba(180, 83, 9, 0.3)',
            };
        } else if (index < qualifiedCount) {
            return {
                ...baseStyle,
                fontSize: '35px',
                color: '#10b981', // Emerald
                textShadow: '0 0 15px rgba(16, 185, 129, 0.5)',
                fontWeight: 900,
            };
        } else {
            return {
                ...baseStyle,
                fontSize: '32px',
                color: themeTextMuted,
                fontWeight: 900,
            };
        }
    };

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
                width={1080}
                height={exportHeight}
                fitMode="contain"
                filename={isSinglePool ? 'Classement_General' : `Classement_Poule_${poolName}`}
            >
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        backgroundColor: themeBg,
                        background: bgImage
                            ? `linear-gradient(to bottom, rgba(15,23,42,${overlayOpacity}), rgba(15,23,42,${Math.min(1, overlayOpacity + 0.1)})), url(${bgImage})`
                            : 'none',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        color: themeText,
                        fontFamily: sBodyFont,
                        display: 'flex',
                        flexDirection: 'column',
                        padding: '0',
                        boxShadow: '0 0 100px rgba(0,0,0,0.8)',
                        position: 'relative',
                        overflow: 'visible',
                    }}
                >
                    {/* Dynamic Style Background */}
                    {!bgImage && (
                        getBackgroundByStyle(exportStyle, {
                            primaryColor: colors.sky[400],
                            secondaryColor: colors.amber[400],
                            darkMode,
                        })
                    )}

                    {/* Watermark */}
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '70%',
                        opacity: 0.03,
                        zIndex: 0,
                        filter: 'grayscale(100%)',
                    }}>
                        <img src={tournamentLogo} style={{ width: '100%', height: 'auto' }} alt="Watermark" />
                    </div>

                    {/* --- HEADER --- */}
                    <TournamentHeader
                        darkMode={darkMode}
                        primaryColor={colors.sky[400]}
                        secondaryColor={colors.amber[400]}
                        styleId={exportStyle}
                        logoTournoi={tournamentLogo}
                        logoMalagasy={malagasyLogo}
                    />

                    {/* Pool Badge */}
                    <div style={{
                        textAlign: 'center',
                        padding: '16px 32px',
                        zIndex: 20,
                        position: 'relative',
                    }}>
                        <div style={{
                            display: 'inline-block',
                            background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.15) 0%, rgba(56, 189, 248, 0.05) 100%)',
                            border: '2px solid rgba(56, 189, 248, 0.4)',
                            padding: '13px 48px',
                            borderRadius: '50px',
                            boxShadow: shadows.glowSoft(colors.sky[400]),
                        }}>
                            <span style={{
                                fontSize: '35px',
                                fontWeight: 900,
                                color: colors.sky[400],
                                textTransform: 'uppercase',
                                letterSpacing: '2px',
                                fontFamily: sHeadingFont,
                            }}>
                                {isSinglePool ? 'Classement Général' : 'Classement'}
                            </span>
                        </div>
                        <div style={{
                            fontSize: '15px',
                            fontWeight: 600,
                            letterSpacing: '3px',
                            textTransform: 'uppercase',
                            color: themeTextMuted,
                            marginTop: '13px',
                        }}>
                            Saison 2026 • {currentMatchDayLabel}
                        </div>
                    </div>

                    {/* --- TABLE --- */}
                    <div style={{ padding: '24px 48px 48px', flex: 1, zIndex: 20, position: 'relative', display: 'flex', flexDirection: 'column' }}>

                        {/* Table Header */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: '80px 50px 4fr 0.8fr 0.8fr 0.8fr 1fr 1fr 1fr 1.2fr',
                            padding: '16px 32px',
                            background: darkMode
                                ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(15, 23, 42, 0.8) 100%)'
                                : 'linear-gradient(135deg, rgba(241, 245, 249, 0.95) 0%, rgba(255, 255, 255, 0.8) 100%)',
                            borderRadius: '12px',
                            border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
                            marginBottom: '16px',
                            color: themeTextMuted,
                            fontSize: '18px',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            textAlign: 'center',
                            letterSpacing: '1px',
                        }}>
                            <span style={{ textAlign: 'center' }}>#</span>
                            <span style={{ textAlign: 'center' }}>+/-</span>
                            <span style={{ textAlign: 'left', paddingLeft: '8px' }}>Équipe</span>
                            <span>MJ</span>
                            <span>V</span>
                            <span>D</span>
                            <span>PM</span>
                            <span>PE</span>
                            <span>Diff</span>
                            <span>Pts</span>
                        </div>

                        {/* Team Rows */}
                        {teams.map((team, index) => {
                            const isQualified = index < qualifiedCount;
                            const diff = team.pointsFor - team.pointsAgainst;

                            return (
                                <div key={index} style={getRowStyle(index)}>
                                    {/* Rank */}
                                    <span style={getRankStyle(index)}>
                                        {index + 1}
                                    </span>

                                    {/* Trend placeholder */}
                                    <span style={{ textAlign: 'center', fontSize: '24px', color: themeTextMuted, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>➖</span>

                                    {/* Team Info */}
                                    <div style={{
                                        textAlign: 'left',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '19px',
                                        paddingLeft: '8px'
                                    }}>
                                        <div style={{
                                            width: '55px',
                                            height: '55px',
                                            boxShadow: index < 3 ? `0 0 10px ${index === 0 ? colors.gold : (index === 1 ? colors.silver : colors.bronze)}40` : 'none',
                                        }}>
                                            {team.logo && (
                                                <img className="export-logo-3d"
                                                    src={team.logo}
                                                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                                    alt={team.name}
                                                />
                                            )}
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{
                                                color: themeText,
                                                fontSize: '30px',
                                                fontWeight: 900,
                                                letterSpacing: '1px',
                                                textTransform: 'uppercase',
                                                lineHeight: '1.2',
                                                fontFamily: sHeadingFont,
                                            }}>
                                                {team.abbreviation || (typeof team.name === 'object' ? team.name.name : team.name)?.substring(0, 3).toUpperCase() || ''}
                                            </span>
                                            <span style={{
                                                color: themeTextMuted,
                                                fontSize: '11px',
                                                fontWeight: 800,
                                                letterSpacing: '1.5px',
                                                lineHeight: '1',
                                                textTransform: 'uppercase',
                                                fontFamily: sBodyFont,
                                            }}>
                                                {typeof team.name === 'object' ? (team.name.name || 'Unknown') : (team.name || 'Unknown')}
                                            </span>
                                        </div>
                                        {isQualified && (
                                            <span style={{
                                                fontSize: '11px',
                                                background: `linear-gradient(135deg, #10b981 0%, #059669 100%)`,
                                                color: '#fff',
                                                padding: '4px 12px',
                                                borderRadius: '12px',
                                                fontWeight: 800,
                                                boxShadow: '0 0 10px rgba(16, 185, 129, 0.4)',
                                                textTransform: 'uppercase',
                                                letterSpacing: '1px',
                                                marginLeft: 'auto',
                                                marginRight: '12px',
                                            }}>
                                                Qualifié
                                            </span>
                                        )}
                                    </div>

                                    {/* MJ */}
                                    <span style={{ textAlign: 'center', color: themeTextMuted, fontSize: '24px', fontWeight: 800 }}>
                                        {team.played}
                                    </span>
                                    {/* V */}
                                    <span style={{ textAlign: 'center', color: colors.emerald[400], fontSize: '24px', fontWeight: 800 }}>
                                        {team.won}
                                    </span>
                                    {/* D */}
                                    <span style={{ textAlign: 'center', color: colors.rose[400], fontSize: '24px', fontWeight: 800 }}>
                                        {team.lost}
                                    </span>
                                    {/* PM */}
                                    <span style={{ textAlign: 'center', color: themeTextMuted, fontSize: '24px', fontWeight: 800 }}>
                                        {team.pointsFor}
                                    </span>
                                    {/* PE */}
                                    <span style={{ textAlign: 'center', color: themeTextMuted, fontSize: '24px', fontWeight: 800 }}>
                                        {team.pointsAgainst}
                                    </span>
                                    {/* Diff */}
                                    <span style={{
                                        textAlign: 'center',
                                        color: diff > 0 ? colors.emerald[400] : (diff < 0 ? colors.rose[400] : themeTextMuted),
                                        fontSize: '24px',
                                        fontWeight: 900,
                                        fontFamily: sHeadingFont,
                                    }}>
                                        {diff > 0 ? '+' : ''}{diff}
                                    </span>
                                    {/* Pts */}
                                    <span style={{
                                        textAlign: 'center',
                                        color: index === 0 ? colors.gold : (index === 1 ? colors.silver : (index === 2 ? colors.bronze : themeText)),
                                        fontWeight: 900,
                                        fontSize: '38px',
                                        fontFamily: sHeadingFont,
                                        textShadow: index === 0 ? shadows.glowSoft(colors.gold) : 'none',
                                    }}>
                                        {team.points}
                                    </span>
                                </div>
                            );
                        })}

                        {/* Legend */}
                        <div style={{ marginTop: '24px', display: 'flex', gap: '32px', justifyContent: 'center' }}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                background: 'rgba(0,0,0,0.3)',
                                padding: '10px 19px',
                                borderRadius: '10px',
                                border: '1px solid rgba(16, 185, 129, 0.3)',
                            }}>
                                <div style={{
                                    width: '14px',
                                    height: '14px',
                                    background: `linear-gradient(135deg, #10b981 0%, #059669 100%)`,
                                    borderRadius: '4px',
                                    boxShadow: '0 0 10px rgba(16, 185, 129, 0.4)',
                                }} />
                                <span style={{
                                    color: colors.slate[300],
                                    fontSize: '15px',
                                    fontWeight: 600,
                                    textTransform: 'uppercase',
                                    letterSpacing: '1px',
                                }}>
                                    {qualificationLabel}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* --- FOOTER --- */}
                    <div style={{ ...commonStyles.footer(darkMode), flexShrink: 0, position: 'relative', zIndex: 20 }}>
                        <div style={{
                            display: 'flex',
                            gap: '24px',
                            color: themeTextMuted,
                            fontWeight: 700,
                            fontSize: '18px',
                            textTransform: 'uppercase',
                            letterSpacing: '2px'
                        }}>
                            <span>Saison 2026</span>
                            <span style={{ opacity: 0.5 }}>•</span>
                            <span>Phase de Poules</span>
                        </div>
                        <div style={{
                            color: themeText,
                            fontWeight: 800,
                            fontSize: '19px',
                            textTransform: 'uppercase',
                            letterSpacing: '1px',
                        }}>
                            {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                    </div>
                </div>
            </PosterPreviewWrapper>
        </div>
    );
};

export default StandingsExport;
