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

const StatsExport = ({ data, onClose }) => {
    const cardRef = useRef(null);
    const [bgImage, setBgImage] = useState(null);
    const [darkMode, setDarkMode] = useState(true);
    const [overlayOpacity, setOverlayOpacity] = useState(0.9);
    const [exportStyle, setExportStyle] = useState('hybrid');
    const [rangeStart, setRangeStart] = useState(1);
    const [rangeEnd, setRangeEnd] = useState(data.length > 20 ? 20 : data.length);
    const fileInputRef = useRef(null);

    const rowCount = rangeEnd - rangeStart + 1;
    // Header ~400px, each row ~100px, footer ~150px
    const exportHeight = Math.max(1350, 400 + (rowCount * 100) + 150);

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

    // Get Team Logo Helper
    const getTeamLogo = (teamName) => {
        try {
            const storedTeams = storage.get('rugby_tournament_teams', []);
            const found = storedTeams.find(t => t.name === teamName);
            return found ? found.logo : null;
        } catch (e) { return null; }
    };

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
    const primaryColor = colors.amber[500];
    const secondaryColor = colors.navy[600];
    const badgeStyle = getBadgeStyle(exportStyle, primaryColor, secondaryColor, darkMode);

    // Derived fonts for easy access
    const sHeadingFont = styleLayout.typography.heading.fontFamily;
    const sBodyFont = styleLayout.typography.body.fontFamily;

    // Get row style based on position
    const getRowStyle = (index) => {
        const baseStyle = {
            display: 'grid',
            gridTemplateColumns: '70px 2.5fr 2fr 0.8fr 1.5fr 1fr',
            alignItems: 'center',
            borderRadius: '16px',
            marginBottom: '10px',
            position: 'relative',
            transition: 'all 0.3s ease',
        };

        if (index === 0) {
            return {
                ...baseStyle,
                padding: '29px 24px',
                ...podiumStyles.gold,
                transform: 'scale(1.02)',
            };
        } else if (index === 1) {
            return {
                ...baseStyle,
                padding: '22px 24px',
                ...podiumStyles.silver,
            };
        } else if (index === 2) {
            return {
                ...baseStyle,
                padding: '19px 24px',
                ...podiumStyles.bronze,
            };
        } else {
            return {
                ...baseStyle,
                padding: '16px 24px',
                background: darkMode
                    ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.7) 0%, rgba(15, 23, 42, 0.5) 100%)'
                    : 'linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(241, 245, 249, 0.6) 100%)',
                border: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)'}`,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
            };
        }
    };

    // Get rank style based on position
    const getRankStyle = (index) => {
        const baseStyle = {
            fontWeight: 900,
            fontFamily: sHeadingFont,
            textAlign: 'center',
        };

        if (index === 0) {
            return {
                ...baseStyle,
                fontSize: '48px',
                color: colors.gold,
                textShadow: shadows.glow(colors.gold),
            };
        } else if (index === 1) {
            return {
                ...baseStyle,
                fontSize: '40px',
                color: colors.silver,
                textShadow: '0 2px 10px rgba(226, 232, 240, 0.3)',
            };
        } else if (index === 2) {
            return {
                ...baseStyle,
                fontSize: '35px',
                color: colors.bronze,
                textShadow: '0 2px 10px rgba(217, 119, 6, 0.3)',
            };
        } else {
            return {
                ...baseStyle,
                fontSize: '29px',
                color: colors.slate[400],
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

                    {/* Range Selection */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.1)', padding: '0.25rem 0.5rem', borderRadius: '8px' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Rangs:</span>
                        <input
                            type="number"
                            min="1"
                            max={data.length}
                            value={rangeStart}
                            onChange={(e) => setRangeStart(Math.max(1, parseInt(e.target.value) || 1))}
                            style={{ width: '50px', padding: '0.25rem', borderRadius: '4px', border: '1px solid #ccc' }}
                        />
                        <span>à</span>
                        <input
                            type="number"
                            min="1"
                            max={data.length}
                            value={rangeEnd}
                            onChange={(e) => setRangeEnd(Math.min(data.length, Math.max(rangeStart, parseInt(e.target.value) || data.length)))}
                            style={{ width: '50px', padding: '0.25rem', borderRadius: '4px', border: '1px solid #ccc' }}
                        />
                        <div style={{ display: 'flex', gap: '0.25rem', marginLeft: '0.5rem' }}>
                            <button className="btn btn-xs btn-secondary" onClick={() => { setRangeStart(1); setRangeEnd(10); }}>Top 10</button>
                            <button className="btn btn-xs btn-secondary" onClick={() => { setRangeStart(1); setRangeEnd(20); }}>Top 20</button>
                            <button className="btn btn-xs btn-secondary" onClick={() => { setRangeStart(11); setRangeEnd(30); }}>11-30</button>
                        </div>
                    </div>
                    <button className="btn btn-secondary" onClick={() => fileInputRef.current.click()}>🖼️ Changer Fond</button>
                    <input type="file" ref={fileInputRef} onChange={handleBgChange} style={{ display: 'none' }} accept="image/*" />

                    {bgImage && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#000' }}>Intensité:</span>
                            <input type="range" min="0" max="0.95" step="0.05" value={overlayOpacity} onChange={(e) => setOverlayOpacity(parseFloat(e.target.value))} />
                        </div>
                    )}
                </div>
            </div>

            {/* Export Card */}
            <PosterPreviewWrapper
                width={1080}
                height={exportHeight}
                fitMode="contain"
                filename="Classement_Buteurs"
            >
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        backgroundColor: darkMode ? themeBg : '#fff',
                        backgroundImage: bgImage
                            ? `linear-gradient(to bottom, ${darkMode ? 'rgba(2,6,23,' : 'rgba(255,255,255,'}${overlayOpacity}), ${darkMode ? 'rgba(2,6,23,' : 'rgba(255,255,255,'}${Math.min(1, overlayOpacity + 0.05)})), url(${bgImage})`
                            : 'none',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        color: themeText,
                        fontFamily: sBodyFont,
                        display: 'flex',
                        flexDirection: 'column',
                        position: 'relative',
                        overflow: 'visible',
                        boxShadow: '0 0 100px rgba(0,0,0,0.8)',
                    }}
                >
                    {/* Dynamic Style Background */}
                    {!bgImage && (
                        getBackgroundByStyle(exportStyle, {
                            primaryColor: colors.amber[500],
                            secondaryColor: colors.amber[400],
                            darkMode,
                        })
                    )}

                    {/* --- HEADER --- */}
                    {/* --- HEADER --- */}
                    <TournamentHeader
                        darkMode={darkMode}
                        primaryColor={colors.amber[500]}
                        secondaryColor={colors.amber[400]}
                        styleId={exportStyle}
                        logoTournoi={tournamentLogo}
                        logoMalagasy={malagasyLogo}
                    />

                    {/* Title Badge */}
                    <div style={{
                        textAlign: 'center',
                        padding: '16px 32px',
                        zIndex: 20,
                        position: 'relative',
                    }}>
                        <div style={{
                            display: 'inline-block',
                            background: 'linear-gradient(135deg, rgba(250, 204, 21, 0.2) 0%, rgba(250, 204, 21, 0.05) 100%)',
                            border: '2px solid rgba(250, 204, 21, 0.5)',
                            padding: '13px 48px',
                            borderRadius: '50px',
                            boxShadow: shadows.glowSoft(colors.gold),
                        }}>
                            <span style={{
                                fontSize: '40px',
                                fontWeight: 900,
                                color: colors.gold,
                                textTransform: 'uppercase',
                                letterSpacing: '2px',
                                fontFamily: sHeadingFont,
                            }}>
                                🏆 Meilleurs Buteurs
                            </span>
                        </div>
                        <div style={{
                            fontSize: '16px',
                            color: themeTextMuted,
                            textTransform: 'uppercase',
                            letterSpacing: '4px',
                            fontWeight: 700,
                            marginTop: '13px'
                        }}>
                            Saison 2026 • {currentMatchDayLabel}
                        </div>
                    </div>

                    {/* --- LIST --- */}
                    <div style={{ padding: '32px 48px 48px', flex: 1, zIndex: 20, position: 'relative' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>

                            {/* Headers */}
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '70px 2.5fr 2fr 0.8fr 1.5fr 1fr',
                                padding: '16px 24px',
                                background: darkMode
                                    ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.7) 100%)'
                                    : 'linear-gradient(135deg, rgba(241, 245, 249, 0.9) 0%, rgba(255, 255, 255, 0.7) 100%)',
                                borderRadius: '12px',
                                border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
                                color: themeTextMuted,
                                fontSize: '16px',
                                fontWeight: 800,
                                textTransform: 'uppercase',
                                letterSpacing: '1px',
                                marginBottom: '8px',
                            }}>
                                <span>#</span>
                                <span>Joueur</span>
                                <span>Club</span>
                                <span style={{ textAlign: 'center' }}>Matchs</span>
                                <span>✨ MVP</span>
                                <span style={{ textAlign: 'right' }}>Points</span>
                            </div>

                            {data.slice(rangeStart - 1, rangeEnd).map((player, idx) => {
                                const index = rangeStart - 1 + idx;
                                const playerName = typeof player.name === 'object' ? (player.name.name || 'Unknown') : player.name;
                                const teamName = typeof player.team === 'object' ? (player.team.name || 'Unknown') : player.team;
                                const teamLogo = getTeamLogo(teamName);

                                return (
                                    <div key={index} style={getRowStyle(index)}>
                                        {/* Rank */}
                                        <span style={getRankStyle(index)}>
                                            {index + 1}
                                        </span>

                                        {/* Player Name */}
                                        <span style={{
                                            color: themeText,
                                            fontSize: index === 0 ? '30px' : (index < 3 ? '26px' : '22px'),
                                            fontWeight: 700,
                                            letterSpacing: '0.5px',
                                            fontFamily: sHeadingFont,
                                        }}>
                                            {playerName}
                                        </span>

                                        {/* Team */}
                                        <span style={{
                                            color: themeTextMuted,
                                            fontSize: '18px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '13px',
                                            fontWeight: 600
                                        }}>
                                            {teamLogo && (
                                                <div style={{
                                                    width: '35px',
                                                    height: '35px',
                                                    boxShadow: index < 3 ? `0 0 8px ${index === 0 ? colors.gold : (index === 1 ? colors.silver : colors.bronze)}40` : 'none',
                                                }}>
                                                    <img src={teamLogo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} alt={teamName} />
                                                </div>
                                            )}
                                            {teamName}
                                        </span>

                                        {/* Matches */}
                                        <span style={{
                                            textAlign: 'center',
                                            color: themeTextMuted,
                                            fontSize: '19px',
                                            fontWeight: 600
                                        }}>
                                            {player.matches}
                                        </span>

                                        {/* MOTM Badges */}
                                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                            {player.motm && player.motm.map((date, i) => (
                                                <span key={i} style={{
                                                    background: 'linear-gradient(135deg, #fef08a 0%, #fde047 100%)',
                                                    color: '#854d0e',
                                                    fontSize: '11px',
                                                    padding: '3px 8px',
                                                    borderRadius: '6px',
                                                    fontWeight: 800,
                                                    boxShadow: '0 2px 8px rgba(250, 204, 21, 0.3)',
                                                    textTransform: 'uppercase',
                                                    border: '1px solid rgba(250, 204, 21, 0.5)',
                                                }}>
                                                    🏆 {new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                                                </span>
                                            ))}
                                            {(!player.motm || player.motm.length === 0) && <span style={{ opacity: 0.2 }}>-</span>}
                                        </div>

                                        {/* Points */}
                                        <span style={{
                                            textAlign: 'right',
                                            color: index === 0 ? colors.gold : (index === 1 ? colors.silver : (index === 2 ? colors.bronze : themeText)),
                                            fontWeight: 900,
                                            fontSize: index === 0 ? '48px' : (index < 3 ? '35px' : '29px'),
                                            fontFamily: sHeadingFont,
                                            textShadow: index === 0 ? shadows.glow(colors.gold) : (index < 3 ? '0 2px 10px rgba(0,0,0,0.3)' : 'none'),
                                        }}>
                                            {player.points}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* --- FOOTER --- */}
                    <div style={{ ...commonStyles.footer(darkMode), flexShrink: 0, position: 'relative', zIndex: 20 }}>
                        <div style={{
                            display: 'flex',
                            gap: '32px',
                            color: themeTextMuted,
                            fontWeight: 700,
                            fontSize: '18px',
                            textTransform: 'uppercase',
                            letterSpacing: '2px'
                        }}>
                            <span>Saison 2026</span>
                            <span style={{ opacity: 0.5 }}>•</span>
                            <span>Compétition Officielle</span>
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

export default StatsExport;
