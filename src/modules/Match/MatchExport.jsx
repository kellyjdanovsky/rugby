import React, { useRef, useState, useEffect } from 'react';
import { PosterPreviewWrapper } from '../../components/export/PosterPreviewWrapper';
import tournamentLogo from '../../assets/logo_tournoi.jpg';
import storage from '../../services/storage';
import {
    colors,
    fonts,
    shadows,
    gradients,
    commonStyles,
    BackgroundLayers,
    DecorativeElements,
    getMatchDay,
    formatOrdinal
} from '../../services/exportDesign';
import {
    EXPORT_STYLES,
    ExportStyleSelector,
    getBackgroundByStyle,
    getStyleConfig,
    getStyleLayout,
    getTextStyle,
    getBadgeStyle,
    getVsSeparator,
    TournamentHeader,
} from '../../services/exportStyles';
import malagasyLogo from '../../assets/malagasy_rugby.png';

const MatchExport = ({ match, onClose }) => {
    const cardRef = useRef(null);
    const [bgImage, setBgImage] = useState(null);
    const fileInputRef = useRef(null);
    const [freshTeamA, setFreshTeamA] = useState(match.teamA);
    const [freshTeamB, setFreshTeamB] = useState(match.teamB);
    const [overlayOpacity, setOverlayOpacity] = useState(0.85);
    const [darkMode, setDarkMode] = useState(true);
    const [exportStyle, setExportStyle] = useState('hybrid');

    // Dynamic Style Configuration
    const styleLayout = getStyleLayout(exportStyle, darkMode);
    const sHeadingFont = styleLayout.typography.heading.fontFamily;
    const sBodyFont = styleLayout.typography.body.fontFamily;
    const sCardRadius = styleLayout.layout.cardBorderRadius;


    // Live update for teams (logos)
    useEffect(() => {
        const teams = storage.getTeams();
        const foundA = teams.find(t => t.id === match.teamA.id || t.name === match.teamA.name);
        const foundB = teams.find(t => t.id === match.teamB.id || t.name === match.teamB.name);
        if (foundA) setFreshTeamA(foundA);
        if (foundB) setFreshTeamB(foundB);
    }, [match]);

    // Calculate Match Day Number based on date relative to March 8th, 2026
    const getMatchDayNumber = (dateString) => {
        if (!dateString) return 1;
        const startDate = new Date('2026-03-08');
        const matchDate = new Date(dateString);
        const diffTime = matchDate - startDate;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays < 0) return 1;
        return Math.floor(diffDays / 7) + 1;
    };

    const matchDayNumber = getMatchDayNumber(match.date);
    const ordinalSuffix = matchDayNumber === 1 ? 'ère' : 'ème';
    const currentMatchDayLabel = `${matchDayNumber}${ordinalSuffix}`;

    const eventCount = (match.events || []).length;
    const estimatedHeight = 560 + 220 + Math.max(eventCount * 58, 120) + 180;
    const exportHeight = Math.max(1400, estimatedHeight);

    const handleBgChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => setBgImage(ev.target.result);
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        return `${mins}'`;
    };

    // Enhanced event styling with better visual hierarchy
    const getEventStyle = (type) => {
        switch (type) {
            case 'Try': return { icon: '🏉', label: 'ESSAI', color: '#fbbf24', bg: 'rgba(251,191,36,0.12)', borderColor: '#fbbf24' };
            case 'Conv': return { icon: '👟', label: 'TRANSFO', color: '#94a3b8', bg: 'rgba(148,163,184,0.08)', borderColor: '#94a3b8' };
            case 'Pen': return { icon: '🎯', label: 'PÉNALITÉ', color: '#38bdf8', bg: 'rgba(56,189,248,0.1)', borderColor: '#38bdf8' };
            case 'Drop': return { icon: '🦶', label: 'DROP', color: '#c084fc', bg: 'rgba(192,132,252,0.1)', borderColor: '#c084fc' };
            case 'Yellow Card': return { icon: '🟨', label: 'CARTON JAUNE', color: '#facc15', bg: 'rgba(250,204,21,0.1)', borderColor: '#facc15' };
            case 'Red Card': return { icon: '🟥', label: 'CARTON ROUGE', color: '#f43f5e', bg: 'rgba(244,63,94,0.12)', borderColor: '#f43f5e' };
            case 'Sub': return { icon: '🔄', label: 'REMPLAÇANT', color: '#34d399', bg: 'rgba(52,211,153,0.08)', borderColor: '#34d399' };
            default: return { icon: '•', label: type, color: '#94a3b8', bg: 'rgba(148,163,184,0.06)', borderColor: '#94a3b8' };
        }
    };

    const sortedEvents = (match.events || []).sort((a, b) => a.time - b.time);

    // Color mixing
    const colorA = freshTeamA.colorPrimary || colors.navy[800];
    const colorB = freshTeamB.colorPrimary || colors.navy[800];
    const colorASec = freshTeamA.colorSecondary || colors.amber[400];
    const colorBSec = freshTeamB.colorSecondary || colors.amber[400];

    // Theme colors with better contrast
    const themeBg = darkMode ? '#020617' : '#f1f5f9';
    const themeText = darkMode ? '#ffffff' : '#0f172a';
    const themeTextMuted = darkMode ? '#94a3b8' : '#64748b';
    const themeTextSecondary = darkMode ? '#cbd5e1' : '#334155';
    const themeBorder = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
    const themeGlass = darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)';

    // Score computation
    const scoreA = match.scoreA !== undefined
        ? match.scoreA
        : (match.events || []).filter(e => e.team === match.teamA.name).reduce((sum, e) => sum + (e.points || 0), 0);
    const scoreB = match.scoreB !== undefined
        ? match.scoreB
        : (match.events || []).filter(e => e.team === match.teamB.name).reduce((sum, e) => sum + (e.points || 0), 0);
    const isTeamAWinner = scoreA > scoreB;
    const isTeamBWinner = scoreB > scoreA;
    const isDraw = scoreA === scoreB;

    // Score breakdown per team
    const getScoreBreakdown = (teamName) => {
        const teamEvents = (match.events || []).filter(e => e.team === teamName);
        return {
            tries: teamEvents.filter(e => e.type === 'Try').length,
            conversions: teamEvents.filter(e => e.type === 'Conv').length,
            penalties: teamEvents.filter(e => e.type === 'Pen').length,
            drops: teamEvents.filter(e => e.type === 'Drop').length,
        };
    };

    const breakdownA = getScoreBreakdown(match.teamA.name);
    const breakdownB = getScoreBreakdown(match.teamB.name);

    // Helper to get team abbreviated name
    const getTeamDisplayName = (team) => {
        const name = typeof team.name === 'object' ? (team.name.name || 'Unknown') : team.name;
        return name;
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
                filename={`Match_Result_${getTeamDisplayName(freshTeamA)}_vs_${getTeamDisplayName(freshTeamB)}`}
            >
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        backgroundColor: themeBg,
                        backgroundImage: bgImage
                            ? `linear-gradient(to bottom, rgba(2, 6, 23, ${overlayOpacity}), rgba(2, 6, 23, ${Math.min(1, overlayOpacity + 0.1)})), url(${bgImage})`
                            : 'none',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        color: themeText,
                        fontFamily: sBodyFont,
                        display: 'flex',
                        flexDirection: 'column',
                        position: 'relative',
                        overflow: 'hidden',
                    }}
                >
                    {/* --- DYNAMIC STYLE BACKGROUND --- */}
                    {!bgImage && (
                        <>
                            {getBackgroundByStyle(exportStyle, {
                                primaryColor: colorA,
                                secondaryColor: colorB,
                                tertiaryColor: colorASec,
                                darkMode,
                                splitMode: true,
                                leftColor: colorA,
                                rightColor: colorB,
                                teamAName: getTeamDisplayName(freshTeamA),
                                teamBName: getTeamDisplayName(freshTeamB),
                            })}

                            {/* Center Divider Line - subtle */}
                            <div style={{
                                position: 'absolute',
                                top: '22%',
                                left: '50%',
                                width: '2px',
                                height: '45%',
                                background: `linear-gradient(to bottom, transparent, ${colors.amber[400]}25, transparent)`,
                                transform: 'translateX(-50%)',
                                zIndex: 5,
                            }} />
                        </>
                    )}

                    {/* --- HEADER: Tournament Info (PREMIUM) --- */}
                    <div style={{ width: '100%', borderBottom: `1px solid ${themeBorder}` }}>
                        <TournamentHeader
                            darkMode={darkMode}
                            primaryColor={colors.amber[400]}
                            secondaryColor={colors.navy[800]}
                            logoTournoi={tournamentLogo}
                            logoMalagasy={malagasyLogo}
                            compact={false}
                        />
                        {/* Sub-header: Match Result Title + Journée Badge */}
                        <div style={{
                            textAlign: 'center',
                            padding: '20px 0 16px',
                            background: `linear-gradient(to right, transparent, ${darkMode ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.04)'}, transparent)`,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '10px',
                            position: 'relative',
                            zIndex: 15,
                        }}>
                            {/* Decorative lines + Title */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                <div style={{
                                    width: '50px',
                                    height: '2px',
                                    background: `linear-gradient(to right, transparent, ${colors.amber[400]})`,
                                }} />
                                <h2 style={{
                                    margin: 0,
                                    fontSize: '26px',
                                    fontWeight: 800,
                                    textTransform: 'uppercase',
                                    letterSpacing: '4px',
                                    color: themeText,
                                    fontFamily: sHeadingFont,
                                    textShadow: darkMode ? '0 2px 10px rgba(0,0,0,0.5)' : 'none',
                                }}>
                                    Résultat du Match
                                </h2>
                                <div style={{
                                    width: '50px',
                                    height: '2px',
                                    background: `linear-gradient(to left, transparent, ${colors.amber[400]})`,
                                }} />
                            </div>

                            {/* Journée Badge */}
                            <div style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '6px 24px',
                                background: darkMode
                                    ? 'linear-gradient(135deg, rgba(251,191,36,0.15) 0%, rgba(251,191,36,0.05) 100%)'
                                    : 'linear-gradient(135deg, rgba(251,191,36,0.2) 0%, rgba(251,191,36,0.08) 100%)',
                                border: `1px solid ${darkMode ? 'rgba(251,191,36,0.3)' : 'rgba(251,191,36,0.4)'}`,
                                borderRadius: '30px',
                            }}>
                                <span style={{
                                    color: colors.amber[400],
                                    fontSize: '15px',
                                    fontWeight: 800,
                                    textTransform: 'uppercase',
                                    letterSpacing: '3px',
                                    fontFamily: sHeadingFont,
                                }}>
                                    {currentMatchDayLabel} Journée
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* --- SCOREBOARD (Premium redesign) --- */}
                    <div style={{
                        padding: '40px 48px 32px',
                        display: 'flex',
                        alignItems: 'stretch',
                        justifyContent: 'center',
                        position: 'relative',
                        zIndex: 10,
                        gap: '0',
                    }}>
                        {/* Team A Block */}
                        <div style={{
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '12px',
                            zIndex: 2,
                            position: 'relative',
                        }}>
                            {/* Winner indicator */}
                            {isTeamAWinner && (
                                <div style={{
                                    position: 'absolute',
                                    top: '-8px',
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                    fontSize: '28px',
                                    zIndex: 5,
                                }}>
                                    👑
                                </div>
                            )}

                            {/* Team Logo */}
                            <div style={{
                                width: '180px',
                                height: '180px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginTop: isTeamAWinner ? '24px' : '0',
                                position: 'relative',
                            }}>
                                {/* Glow behind logo */}
                                <div style={{
                                    position: 'absolute',
                                    inset: '-20px',
                                    background: `radial-gradient(circle, ${colorA}20 0%, transparent 70%)`,
                                    borderRadius: '50%',
                                }} />
                                {freshTeamA.logo ? (
                                    <img className="export-logo-3d" src={freshTeamA.logo || ''} style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'contain',
                                        position: 'relative',
                                        zIndex: 1,
                                    }} alt="" />
                                ) : (
                                    <div style={{
                                        width: '120px',
                                        height: '120px',
                                        borderRadius: '50%',
                                        background: `linear-gradient(135deg, ${colorA} 0%, ${colorASec} 100%)`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '48px',
                                        fontWeight: 900,
                                        color: '#fff',
                                        position: 'relative',
                                        zIndex: 1,
                                    }}>
                                        A
                                    </div>
                                )}
                            </div>

                            {/* Team Abbreviation and Name */}
                            <h2 style={{
                                margin: 0,
                                fontSize: (freshTeamA.abbreviation || freshTeamA.name?.slice(0, 3)).length > 5 ? '32px' : '48px',
                                fontWeight: 900,
                                textTransform: 'uppercase',
                                color: themeText,
                                fontFamily: sHeadingFont,
                                letterSpacing: '1px',
                                textShadow: darkMode ? '0 2px 8px rgba(0,0,0,0.5)' : 'none',
                                textAlign: 'center',
                                lineHeight: 1.1,
                                maxWidth: '280px',
                            }}>
                                {freshTeamA.abbreviation || getTeamDisplayName(freshTeamA).substring(0, 3).toUpperCase()}
                            </h2>
                            <div style={{
                                fontSize: '16px',
                                fontWeight: 600,
                                color: themeTextMuted,
                                textAlign: 'center',
                                marginTop: '4px',
                            }}>
                                {getTeamDisplayName(freshTeamA)}
                            </div>

                            {/* Score Breakdown */}
                            <div style={{
                                display: 'flex',
                                gap: '12px',
                                justifyContent: 'center',
                                flexWrap: 'wrap',
                                marginTop: '4px',
                            }}>
                                {breakdownA.tries > 0 && (
                                    <span style={{
                                        padding: '3px 10px',
                                        borderRadius: '8px',
                                        background: darkMode ? 'rgba(251,191,36,0.1)' : 'rgba(251,191,36,0.15)',
                                        border: '1px solid rgba(251,191,36,0.2)',
                                        color: colors.amber[400],
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        letterSpacing: '0.5px',
                                    }}>
                                        🏉 {breakdownA.tries} essai{breakdownA.tries > 1 ? 's' : ''}
                                    </span>
                                )}
                                {breakdownA.penalties > 0 && (
                                    <span style={{
                                        padding: '3px 10px',
                                        borderRadius: '8px',
                                        background: darkMode ? 'rgba(56,189,248,0.08)' : 'rgba(56,189,248,0.12)',
                                        border: '1px solid rgba(56,189,248,0.2)',
                                        color: colors.sky[400],
                                        fontSize: '12px',
                                        fontWeight: 700,
                                    }}>
                                        🎯 {breakdownA.penalties} pén.
                                    </span>
                                )}
                                {breakdownA.drops > 0 && (
                                    <span style={{
                                        padding: '3px 10px',
                                        borderRadius: '8px',
                                        background: 'rgba(192,132,252,0.08)',
                                        border: '1px solid rgba(192,132,252,0.2)',
                                        color: '#c084fc',
                                        fontSize: '12px',
                                        fontWeight: 700,
                                    }}>
                                        🦶 {breakdownA.drops} drop{breakdownA.drops > 1 ? 's' : ''}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Score Center Block */}
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 3,
                            minWidth: '260px',
                            gap: '16px',
                        }}>
                            {/* Main Score Card */}
                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '12px',
                                background: darkMode
                                    ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.7) 100%)'
                                    : 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(241,245,249,0.9) 100%)',
                                padding: '24px 48px',
                                borderRadius: '24px',
                                border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)'}`,
                                boxShadow: darkMode
                                    ? '0 10px 40px rgba(0,0,0,0.4)'
                                    : '0 10px 40px rgba(0,0,0,0.05)',
                                position: 'relative',
                                minWidth: '340px',
                            }}>
                                {/* Status Label (Pill) */}
                                <div style={{
                                    padding: '4px 12px',
                                    borderRadius: '12px',
                                    background: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                                    marginBottom: '4px'
                                }}>
                                    <span style={{
                                        fontSize: '12px',
                                        fontWeight: 800,
                                        textTransform: 'uppercase',
                                        letterSpacing: '2px',
                                        color: themeTextMuted,
                                        display: 'block',
                                        lineHeight: 1
                                    }}>
                                        {isDraw ? 'Match Nul' : 'Score Final'}
                                    </span>
                                </div>

                                {/* Scores Row */}
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '20px',
                                }}>
                                    {/* Score A */}
                                    <span style={{
                                        fontSize: '96px',
                                        fontWeight: 900,
                                        lineHeight: '0.8', // Tighter line height to remove vertical gap
                                        color: isTeamAWinner ? '#fff' : (darkMode ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.7)'),
                                        fontFamily: sHeadingFont,
                                        textShadow: isTeamAWinner ? `0 0 30px ${colorA}50` : 'none',
                                        width: '120px',
                                        textAlign: 'right',
                                        letterSpacing: '-4px',
                                        display: 'flex', justifyContent: 'flex-end', alignItems: 'center' // Flex centering for text
                                    }}>
                                        {scoreA}
                                    </span>

                                    {/* Separator */}
                                    <div style={{
                                        width: '30px',
                                        height: '60px', // defined height to center vertically
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        opacity: 0.4
                                    }}>
                                        <div style={{ width: '20px', height: '6px', background: 'currentColor', borderRadius: '3px' }} />
                                    </div>

                                    {/* Score B */}
                                    <span style={{
                                        fontSize: '96px',
                                        fontWeight: 900,
                                        lineHeight: '0.8',
                                        color: isTeamBWinner ? '#fff' : (darkMode ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.7)'),
                                        fontFamily: sHeadingFont,
                                        textShadow: isTeamBWinner ? `0 0 30px ${colorB}50` : 'none',
                                        width: '120px',
                                        textAlign: 'left',
                                        letterSpacing: '-4px',
                                        display: 'flex', justifyContent: 'flex-start', alignItems: 'center'
                                    }}>
                                        {scoreB}
                                    </span>
                                </div>
                            </div>

                            {/* MVP Section */}
                            {match.manOfTheMatch && (
                                <div style={{
                                    marginTop: '8px',
                                    background: darkMode
                                        ? 'linear-gradient(135deg, rgba(250, 204, 21, 0.12) 0%, rgba(250, 204, 21, 0.03) 100%)'
                                        : 'linear-gradient(135deg, rgba(250, 204, 21, 0.18) 0%, rgba(250, 204, 21, 0.06) 100%)',
                                    border: `2px solid ${darkMode ? 'rgba(250, 204, 21, 0.35)' : 'rgba(250, 204, 21, 0.5)'}`,
                                    padding: '14px 36px',
                                    borderRadius: '16px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: '4px',
                                    boxShadow: `0 8px 24px rgba(250,204,21,0.1)`,
                                }}>
                                    <span style={{
                                        color: colors.gold,
                                        fontSize: '12px',
                                        fontWeight: 800,
                                        textTransform: 'uppercase',
                                        letterSpacing: '3px',
                                        fontFamily: sHeadingFont,
                                    }}>
                                        ✨ MVP du Match
                                    </span>
                                    <span style={{
                                        color: themeText,
                                        fontSize: '22px',
                                        fontWeight: 900,
                                        fontFamily: sHeadingFont,
                                        textShadow: darkMode ? '0 2px 8px rgba(0,0,0,0.3)' : 'none',
                                    }}>
                                        {typeof match.manOfTheMatch === 'object' ? (match.manOfTheMatch.name || 'Unknown') : match.manOfTheMatch}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Team B Block */}
                        <div style={{
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '12px',
                            zIndex: 2,
                            position: 'relative',
                        }}>
                            {/* Winner indicator */}
                            {isTeamBWinner && (
                                <div style={{
                                    position: 'absolute',
                                    top: '-8px',
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                    fontSize: '28px',
                                    zIndex: 5,
                                }}>
                                    👑
                                </div>
                            )}

                            {/* Team Logo */}
                            <div style={{
                                width: '180px',
                                height: '180px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginTop: isTeamBWinner ? '24px' : '0',
                                position: 'relative',
                            }}>
                                <div style={{
                                    position: 'absolute',
                                    inset: '-20px',
                                    background: `radial-gradient(circle, ${colorB}20 0%, transparent 70%)`,
                                    borderRadius: '50%',
                                }} />
                                {freshTeamB.logo ? (
                                    <img className="export-logo-3d" src={freshTeamB.logo || ''} style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'contain',
                                        position: 'relative',
                                        zIndex: 1,
                                    }} alt="" />
                                ) : (
                                    <div style={{
                                        width: '120px',
                                        height: '120px',
                                        borderRadius: '50%',
                                        background: `linear-gradient(135deg, ${colorB} 0%, ${colorBSec} 100%)`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '48px',
                                        fontWeight: 900,
                                        color: '#fff',
                                        position: 'relative',
                                        zIndex: 1,
                                    }}>
                                        B
                                    </div>
                                )}
                            </div>

                            {/* Team Abbreviation and Name */}
                            <h2 style={{
                                margin: 0,
                                fontSize: (freshTeamB.abbreviation || freshTeamB.name?.slice(0, 3)).length > 5 ? '32px' : '48px',
                                fontWeight: 900,
                                textTransform: 'uppercase',
                                color: themeText,
                                fontFamily: sHeadingFont,
                                letterSpacing: '1px',
                                textShadow: darkMode ? '0 2px 8px rgba(0,0,0,0.5)' : 'none',
                                textAlign: 'center',
                                lineHeight: 1.1,
                                maxWidth: '280px',
                            }}>
                                {freshTeamB.abbreviation || getTeamDisplayName(freshTeamB).substring(0, 3).toUpperCase()}
                            </h2>
                            <div style={{
                                fontSize: '16px',
                                fontWeight: 600,
                                color: themeTextMuted,
                                textAlign: 'center',
                                marginTop: '4px',
                            }}>
                                {getTeamDisplayName(freshTeamB)}
                            </div>

                            {/* Score Breakdown */}
                            <div style={{
                                display: 'flex',
                                gap: '12px',
                                justifyContent: 'center',
                                flexWrap: 'wrap',
                                marginTop: '4px',
                            }}>
                                {breakdownB.tries > 0 && (
                                    <span style={{
                                        padding: '3px 10px',
                                        borderRadius: '8px',
                                        background: darkMode ? 'rgba(251,191,36,0.1)' : 'rgba(251,191,36,0.15)',
                                        border: '1px solid rgba(251,191,36,0.2)',
                                        color: colors.amber[400],
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        letterSpacing: '0.5px',
                                    }}>
                                        🏉 {breakdownB.tries} essai{breakdownB.tries > 1 ? 's' : ''}
                                    </span>
                                )}
                                {breakdownB.penalties > 0 && (
                                    <span style={{
                                        padding: '3px 10px',
                                        borderRadius: '8px',
                                        background: darkMode ? 'rgba(56,189,248,0.08)' : 'rgba(56,189,248,0.12)',
                                        border: '1px solid rgba(56,189,248,0.2)',
                                        color: colors.sky[400],
                                        fontSize: '12px',
                                        fontWeight: 700,
                                    }}>
                                        🎯 {breakdownB.penalties} pén.
                                    </span>
                                )}
                                {breakdownB.drops > 0 && (
                                    <span style={{
                                        padding: '3px 10px',
                                        borderRadius: '8px',
                                        background: 'rgba(192,132,252,0.08)',
                                        border: '1px solid rgba(192,132,252,0.2)',
                                        color: '#c084fc',
                                        fontSize: '12px',
                                        fontWeight: 700,
                                    }}>
                                        🦶 {breakdownB.drops} drop{breakdownB.drops > 1 ? 's' : ''}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* --- TIMELINE SECTION (Chronology) --- */}
                    <div style={{
                        flex: 1,
                        padding: '24px 48px 32px',
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        zIndex: 10,
                    }}>
                        {/* Timeline Header */}
                        <div style={{
                            textAlign: 'center',
                            marginBottom: '28px',
                            position: 'relative',
                        }}>
                            <div style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '16px',
                                padding: '10px 48px',
                                borderTop: `1px solid ${themeBorder}`,
                                borderBottom: `1px solid ${themeBorder}`,
                                background: `linear-gradient(90deg, transparent, ${themeGlass}, transparent)`,
                            }}>
                                <span style={{
                                    width: '20px', height: '1px',
                                    backgroundColor: colors.amber[400],
                                    opacity: 0.6,
                                }} />
                                <span style={{
                                    color: themeTextMuted,
                                    textTransform: 'uppercase',
                                    letterSpacing: '5px',
                                    fontWeight: 800,
                                    fontSize: '14px',
                                    fontFamily: sHeadingFont,
                                }}>
                                    Chronologie
                                </span>
                                <span style={{
                                    width: '20px', height: '1px',
                                    backgroundColor: colors.amber[400],
                                    opacity: 0.6,
                                }} />
                            </div>
                        </div>

                        {/* Vertical Timeline Line */}
                        <div style={{
                            position: 'absolute',
                            left: '50%',
                            top: '96px',
                            bottom: '32px',
                            width: '2px',
                            background: darkMode
                                ? 'linear-gradient(to bottom, rgba(255,255,255,0.12), rgba(255,255,255,0.04))'
                                : 'linear-gradient(to bottom, rgba(0,0,0,0.08), rgba(0,0,0,0.02))',
                            transform: 'translateX(-50%)',
                            zIndex: 0,
                        }} />

                        {/* Events */}
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '10px',
                            position: 'relative',
                            zIndex: 10,
                        }}>
                            {sortedEvents.length === 0 && (
                                <div style={{
                                    textAlign: 'center',
                                    color: themeTextMuted,
                                    fontStyle: 'italic',
                                    padding: '40px',
                                    fontSize: '16px',
                                }}>
                                    Aucun événement marquant.
                                </div>
                            )}

                            {sortedEvents.map((event, index) => {
                                const isTeamA = event.team === match.teamA.name;
                                const style = getEventStyle(event.type);
                                const teamColor = isTeamA ? colorA : colorB;

                                return (
                                    <div key={index} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: isTeamA ? 'flex-start' : 'flex-end',
                                        width: '100%',
                                        position: 'relative',
                                    }}>
                                        {/* Timeline Node (Center) */}
                                        <div style={{
                                            position: 'absolute',
                                            left: '50%',
                                            top: '50%',
                                            transform: 'translate(-50%, -50%)',
                                            width: '40px',
                                            height: '40px',
                                            borderRadius: '50%',
                                            background: darkMode
                                                ? `linear-gradient(135deg, ${colors.navy[800]} 0%, ${colors.navy[700]} 100%)`
                                                : `linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)`,
                                            border: `3px solid ${teamColor}`,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: darkMode ? '#fff' : colors.navy[800],
                                            fontWeight: 800,
                                            fontSize: '13px',
                                            zIndex: 20,
                                            boxShadow: `0 0 16px ${teamColor}30, 0 4px 12px rgba(0,0,0,0.2)`,
                                            fontFamily: sHeadingFont,
                                        }}>
                                            {formatTime(event.time).replace("'", '')}
                                        </div>

                                        {/* Event Card */}
                                        <div style={{
                                            width: '42%',
                                            display: 'flex',
                                            flexDirection: isTeamA ? 'row' : 'row-reverse',
                                            alignItems: 'center',
                                        }}>
                                            <div style={{ flex: 1 }} />

                                            <div style={{
                                                padding: '12px 18px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '14px',
                                                minWidth: '260px',
                                                flexDirection: isTeamA ? 'row' : 'row-reverse',
                                                textAlign: isTeamA ? 'right' : 'left',
                                                background: darkMode ? style.bg : style.bg,
                                                borderTop: `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`,
                                                borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`,
                                                borderLeft: isTeamA ? `4px solid ${teamColor}` : `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`,
                                                borderRight: !isTeamA ? `4px solid ${teamColor}` : `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`,
                                                borderRadius: '12px',
                                            }}>
                                                <div style={{
                                                    flex: 1,
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    gap: '2px',
                                                }}>
                                                    <span style={{
                                                        textTransform: 'uppercase',
                                                        fontSize: '11px',
                                                        fontWeight: 800,
                                                        color: style.color,
                                                        letterSpacing: '1.5px',
                                                        fontFamily: sHeadingFont,
                                                    }}>
                                                        {style.label}
                                                    </span>
                                                    <span style={{
                                                        color: themeText,
                                                        fontSize: '16px',
                                                        fontWeight: 700,
                                                        fontFamily: sHeadingFont,
                                                    }}>
                                                        {typeof event.playerName === 'object' ? (event.playerName.name || 'Unknown') : (event.playerName || 'Collectif')}
                                                    </span>
                                                </div>
                                                <div style={{
                                                    fontSize: '28px',
                                                    lineHeight: 1,
                                                }}>
                                                    {style.icon}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* --- FOOTER (PREMIUM) --- */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '20px 48px',
                        backgroundColor: darkMode ? '#020617' : '#e2e8f0',
                        borderTop: `2px solid ${colors.amber[400]}`,
                        color: themeText,
                        flexShrink: 0,
                        position: 'relative',
                        zIndex: 20,
                    }}>
                        {/* Left: Season */}
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <span style={{ fontSize: '22px' }}>🏉</span>
                            <span style={{
                                fontWeight: 800,
                                fontSize: '18px',
                                textTransform: 'uppercase',
                                letterSpacing: '3px',
                                fontFamily: sHeadingFont,
                                color: themeTextMuted,
                            }}>
                                Saison 2026
                            </span>
                        </div>

                        {/* Center accent line */}
                        <div style={{
                            width: '60px',
                            height: '2px',
                            background: `linear-gradient(to right, transparent, ${colors.amber[400]}, transparent)`,
                        }} />

                        {/* Right: Date */}
                        <div style={{
                            fontWeight: 700,
                            fontSize: '18px',
                            textTransform: 'uppercase',
                            color: themeTextSecondary,
                            letterSpacing: '1px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            fontFamily: sHeadingFont,
                        }}>
                            {match.date
                                ? new Date(match.date).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
                                : new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
                            }
                            <span style={{ fontSize: '20px', color: colors.amber[400] }}>🗓️</span>
                        </div>
                    </div>
                </div>
            </PosterPreviewWrapper>
        </div>
    );
};

export default MatchExport;
