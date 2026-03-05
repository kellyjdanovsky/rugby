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

const PoolsExport = ({ pools, onClose }) => {
    const cardRef = useRef(null);
    const [bgImage, setBgImage] = useState(null);
    const [overlayOpacity, setOverlayOpacity] = useState(0.9);
    const [darkMode, setDarkMode] = useState(true);
    const [exportStyle, setExportStyle] = useState('hybrid');
    const fileInputRef = useRef(null);

    const poolEntries = Object.entries(pools);

    const cols = poolEntries.length === 1 ? 1 : poolEntries.length <= 4 ? 2 : 3;
    const rowsNeeded = Math.ceil(poolEntries.length / cols);
    const maxTeamsInPool = Math.max(...poolEntries.map(([_, teams]) => teams.length), 0);
    // Header ~350px, each pool row ~(header 100px + teams * 65px + padding 80px), footer ~120px
    const poolHeight = 100 + (maxTeamsInPool * 65) + 80;
    const exportHeight = Math.max(1350, 400 + (rowsNeeded * poolHeight) + 150);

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

    // Pool colors for variety
    const poolColors = [
        { primary: '#3b82f6', secondary: '#60a5fa' }, // Blue
        { primary: '#10b981', secondary: '#34d399' }, // Green
        { primary: '#f59e0b', secondary: '#fbbf24' }, // Amber
        { primary: '#ef4444', secondary: '#f87171' }, // Red
        { primary: '#8b5cf6', secondary: '#a78bfa' }, // Purple
        { primary: '#ec4899', secondary: '#f472b6' }, // Pink
    ];

    // Dynamic Style Configuration
    const styleLayout = getStyleLayout(exportStyle, darkMode);
    const sHeadingFont = styleLayout.typography.heading.fontFamily;
    const sBodyFont = styleLayout.typography.body.fontFamily;
    const sCardRadius = styleLayout.layout.cardBorderRadius;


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
                filename="Tirage_Poules"
            >
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        backgroundColor: themeBg,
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
                        width: '60%',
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
                        compact
                    />

                    {/* Title Badge */}
                    <div style={{
                        textAlign: 'center',
                        padding: '16px 32px',
                        zIndex: 20,
                        position: 'relative',
                    }}>
                        {poolEntries.length > 1 && (
                            <div style={{
                                display: 'inline-block',
                                background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.2) 0%, rgba(56, 189, 248, 0.05) 100%)',
                                border: '2px solid rgba(56, 189, 248, 0.4)',
                                padding: '13px 48px',
                                borderRadius: '50px',
                                boxShadow: shadows.glowSoft(colors.sky[400]),
                            }}>
                                <span style={{
                                    fontSize: '2.2rem',
                                    fontWeight: 900,
                                    color: colors.sky[400],
                                    textTransform: 'uppercase',
                                    letterSpacing: '3px',
                                    fontFamily: sHeadingFont,
                                }}>
                                    🏉 Tirage au Sort
                                </span>
                            </div>
                        )}
                        <div style={{
                            fontSize: '16px',
                            fontWeight: 600,
                            letterSpacing: '4px',
                            textTransform: 'uppercase',
                            color: themeTextMuted,
                            marginTop: '13px',
                        }}>
                            Phase de Poules • Saison 2026
                        </div>
                    </div>

                    {/* --- POOLS GRID --- */}
                    <div style={{
                        padding: '2rem 3rem 3rem',
                        flex: '1 0 auto',
                        position: 'relative',
                        zIndex: 20,
                        display: 'grid',
                        gridTemplateColumns: poolEntries.length === 1 ? '1fr' : poolEntries.length <= 2 ? 'repeat(2, 1fr)' : poolEntries.length <= 4 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)',
                        gap: '1.5rem',
                        alignContent: 'start',
                        alignItems: 'start',
                    }}>
                        {poolEntries.map(([poolName, poolTeams], poolIndex) => {
                            const poolColor = poolColors[poolIndex % poolColors.length];

                            return (
                                <div key={poolName} style={{
                                    background: darkMode
                                        ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(15, 23, 42, 0.85) 100%)'
                                        : 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(241, 245, 249, 0.9) 100%)',
                                    border: `2px solid ${poolColor.primary}40`,
                                    borderRadius: '20px',
                                    padding: '1.5rem',
                                    boxShadow: `0 8px 32px rgba(0, 0, 0, 0.2), 0 0 20px ${poolColor.primary}20`,
                                }}>
                                    {/* Pool Header */}
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '0.8rem',
                                        marginBottom: '1.2rem',
                                        paddingBottom: '1rem',
                                        borderBottom: `2px solid ${poolColor.primary}30`,
                                    }}>
                                        <div style={{
                                            width: '60px',
                                            height: '60px',
                                            background: `linear-gradient(135deg, ${poolColor.primary} 0%, ${poolColor.secondary} 100%)`,
                                            borderRadius: '16px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            boxShadow: shadows.glowSoft(poolColor.primary),
                                        }}>
                                            <span style={{
                                                fontSize: '2rem',
                                                fontWeight: 900,
                                                color: '#fff',
                                                fontFamily: sHeadingFont,
                                            }}>
                                                {poolName}
                                            </span>
                                        </div>
                                        <div style={{ textAlign: 'left' }}>
                                            <div style={{
                                                fontSize: '1.4rem',
                                                fontWeight: 900,
                                                color: themeText,
                                                textTransform: 'uppercase',
                                                fontFamily: sHeadingFont,
                                            }}>
                                                {poolEntries.length > 1 ? `Poule ${poolName}` : 'Équipes'}
                                            </div>
                                            <div style={{
                                                fontSize: '0.9rem',
                                                color: poolColor.primary,
                                                fontWeight: 700,
                                            }}>
                                                {poolTeams.length} équipes
                                            </div>
                                        </div>
                                    </div>

                                    {/* Teams List */}
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                        {poolTeams.map((team, teamIndex) => (
                                            <div key={team.id} style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.8rem',
                                                padding: '0.8rem 1rem',
                                                background: darkMode
                                                    ? 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(15, 23, 42, 0.6) 100%)'
                                                    : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(241, 245, 249, 0.7) 100%)',
                                                borderRadius: '12px',
                                                borderLeft: `4px solid ${team.colorPrimary || poolColor.primary}`,
                                                transition: 'transform 0.2s ease',
                                            }}>
                                                {/* Team Number */}
                                                <div style={{
                                                    width: '28px',
                                                    height: '28px',
                                                    background: `linear-gradient(135deg, ${team.colorPrimary || poolColor.primary} 0%, ${team.colorSecondary || poolColor.secondary} 100%)`,
                                                    borderRadius: '8px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontWeight: 800,
                                                    fontSize: '0.9rem',
                                                    color: '#fff',
                                                    fontFamily: sHeadingFont,
                                                }}>
                                                    {teamIndex + 1}
                                                </div>

                                                {/* Team Logo */}
                                                <div style={{
                                                    width: '40px',
                                                    height: '40px',
                                                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                                                }}>
                                                    {team.logo ? (
                                                        <img className="export-logo-3d"
                                                            src={team.logo}
                                                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                                            alt={team.name}
                                                        />
                                                    ) : (
                                                        <div style={{
                                                            width: '100%',
                                                            height: '100%',
                                                            borderRadius: '50%',
                                                            background: `linear-gradient(135deg, ${team.colorPrimary || colors.slate[400]} 50%, ${team.colorSecondary || colors.slate[300]} 50%)`,
                                                        }} />
                                                    )}
                                                </div>

                                                {/* Team Abbreviation + Name */}
                                                <div style={{
                                                    flex: 1,
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    gap: '1px',
                                                }}>
                                                    <span style={{
                                                        fontWeight: 900,
                                                        fontSize: (() => {
                                                            const abbr = team.abbreviation || (typeof team.name === 'string' ? team.name.substring(0, 4).toUpperCase() : '??');
                                                            return abbr.length > 5 ? '1.3rem' : abbr.length > 4 ? '1.5rem' : '1.7rem';
                                                        })(),
                                                        color: themeText,
                                                        textTransform: 'uppercase',
                                                        fontFamily: sHeadingFont,
                                                        letterSpacing: '2px',
                                                        lineHeight: 1.1,
                                                    }}>
                                                        {team.abbreviation || (typeof team.name === 'string' ? team.name.substring(0, 4).toUpperCase() : '??')}
                                                    </span>
                                                    <span style={{
                                                        fontSize: '0.7rem',
                                                        color: themeTextMuted,
                                                        fontWeight: 500,
                                                        letterSpacing: '0.5px',
                                                        lineHeight: 1.2,
                                                        opacity: 0.8,
                                                    }}>
                                                        {typeof team.name === 'object' ? (team.name.name || 'Unknown') : team.name}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* --- FOOTER --- */}
                    <div style={{ ...commonStyles.footer(darkMode), flexShrink: 0, position: 'relative', zIndex: 20 }}>
                        <div style={{
                            display: 'flex',
                            gap: '1.5rem',
                            color: themeTextMuted,
                            fontWeight: 700,
                            fontSize: '1.1rem',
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
                            fontSize: '1.2rem',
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

export default PoolsExport;
