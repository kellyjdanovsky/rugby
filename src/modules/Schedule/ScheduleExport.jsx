import React, { useRef, useState } from 'react';
import { PosterPreviewWrapper } from '../../components/export/PosterPreviewWrapper';
import tournamentLogo from '../../assets/logo_tournoi.jpg';
import malagasyRugbyLogo from '../../assets/malagasy_rugby.png';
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

const ScheduleExport = ({ schedule, type = 'global', team = null, journeeDate = null, onClose }) => {
    const exportRef = useRef(null);
    const fileInputRef = useRef(null);
    const [bgImage, setBgImage] = useState(null);
    const [overlayOpacity, setOverlayOpacity] = useState(0.9);
    const [darkMode, setDarkMode] = useState(true);
    const [exportStyle, setExportStyle] = useState('hybrid');

    // Calculate Match Day Number based on date relative to March 8th, 2026
    const getMatchDayNumber = (dateString) => {
        if (!dateString) return 1;
        const startDate = new Date('2026-03-08'); // Adjusted start date
        const matchDate = new Date(dateString);

        const diffTime = matchDate - startDate;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return 1;
        return Math.floor(diffDays / 7) + 1;
    };





    const handleBgChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => setBgImage(ev.target.result);
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    // Group matches by date for display
    const safeSchedule = schedule || [];
    // Filter out matches without valid dates
    const validMatches = safeSchedule.filter(match => match && match.date && match.startTime);

    const groupedMatches = validMatches.reduce((acc, match) => {
        const date = match.date;
        if (!acc[date]) acc[date] = [];
        acc[date].push(match);
        return acc;
    }, {});

    // Sort dates
    const sortedDates = Object.keys(groupedMatches).sort((a, b) => new Date(a) - new Date(b));

    // Debug log 


    // Styles based on context
    const primaryColor = type === 'team' && team?.colorPrimary ? team.colorPrimary : colors.navy[800];
    const secondaryColor = type === 'team' && team?.colorSecondary ? team.colorSecondary : colors.amber[400];

    // Theme Colors
    const themeBg = darkMode ? colors.navy[900] : colors.slate[50];
    const themeText = darkMode ? '#ffffff' : colors.navy[800];
    const themeTextMuted = darkMode ? colors.slate[400] : colors.slate[500];

    // Dynamic Style Configuration
    const styleLayout = getStyleLayout(exportStyle, darkMode);
    const headingStyle = getTextStyle(exportStyle, 'heading', darkMode);
    const titleStyle = getTextStyle(exportStyle, 'title', darkMode);
    const subtitleStyle = getTextStyle(exportStyle, 'subtitle', darkMode);
    const bodyStyle = getTextStyle(exportStyle, 'body', darkMode);
    const badgeStyle = getBadgeStyle(exportStyle, primaryColor, secondaryColor, darkMode);

    // Derived fonts for easy access
    const sHeadingFont = styleLayout.typography.heading.fontFamily;
    const sBodyFont = styleLayout.typography.body.fontFamily;
    const sAccentFont = styleLayout.typography.accent?.fontFamily || sHeadingFont;
    const sCardRadius = styleLayout.layout.cardBorderRadius;

    const totalMatches = validMatches.length;
    const numDates = sortedDates.length;
    // Header ~350px, each match ~200px, each date header ~120px, footer ~150px, padding ~100px
    const estimatedHeight = 400 + (numDates * 120) + (totalMatches * 220) + 150;
    const exportHeight = Math.max(1350, estimatedHeight);

    const outputFilename = type === 'team' && team
        ? `Agenda_${team.name.replace(/\s+/g, '_')}`
        : `Planning_Tournoi`;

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
                width={1080}
                height={exportHeight}
                fitMode="contain"
                filename={outputFilename}
            >
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        background: themeBg,
                        backgroundImage: bgImage
                            ? `linear-gradient(to bottom, rgba(15,23,42,${overlayOpacity}), rgba(15,23,42,${Math.min(1, overlayOpacity + 0.1)})), url(${bgImage})`
                            : 'none',
                        backgroundSize: 'cover',
                        color: themeText,
                        fontFamily: sBodyFont,
                        display: 'flex',
                        flexDirection: 'column',
                        padding: '0',
                        boxShadow: '0 0 100px rgba(0,0,0,0.8)',
                        position: 'relative',
                        overflow: 'hidden',
                    }}
                >
                    {/* Dynamic Style Background */}
                    {!bgImage && (
                        getBackgroundByStyle(exportStyle, {
                            primaryColor,
                            secondaryColor,
                            darkMode,
                            teamAName: team?.name,
                        })
                    )}

                    {/* Header */}
                    {type === 'journee' ? (
                        // Tournament Header for Journee type
                        <>
                            <TournamentHeader
                                darkMode={darkMode}
                                primaryColor={primaryColor}
                                secondaryColor={secondaryColor}
                                styleId={exportStyle}
                                logoTournoi={tournamentLogo}
                                logoMalagasy={malagasyRugbyLogo}
                            />
                            {/* Date Badge */}
                            <div style={{
                                textAlign: 'center',
                                padding: '1rem 2rem',
                                zIndex: 10,
                                position: 'relative',
                            }}>
                                <div style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    minWidth: '600px',
                                    background: `linear-gradient(135deg, ${secondaryColor} 0%, ${secondaryColor}cc 100%)`,
                                    padding: '1.5rem 4rem',
                                    borderRadius: '60px',
                                    boxShadow: `0 8px 30px ${secondaryColor}60`,
                                }}>
                                    <div style={{
                                        fontFamily: sHeadingFont,
                                        fontSize: '2.5rem',
                                        fontWeight: 800,
                                        color: '#000',
                                        textTransform: 'uppercase',
                                        letterSpacing: '3px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        textAlign: 'center',
                                        lineHeight: 1.2,
                                        gap: '0.3rem',
                                    }}>
                                        {journeeDate
                                            ? (() => {
                                                const matchDayNum = getMatchDayNumber(journeeDate);
                                                const ordinal = matchDayNum === 1 ? 'ère' : 'ème';
                                                const dateStr = new Date(journeeDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
                                                return (
                                                    <>
                                                        <span style={{ fontSize: '1.6rem', opacity: 0.9, fontWeight: 700 }}>{matchDayNum}{ordinal} Journée</span>
                                                        <span style={{ fontSize: '3rem', fontWeight: 900, textTransform: 'uppercase', lineHeight: 1, whiteSpace: 'nowrap' }}>{dateStr}</span>
                                                    </>
                                                );
                                            })()
                                            : 'Programme du Jour'}
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        // Standard Header for other types
                        <div style={{
                            padding: styleLayout.layout.headerPadding,
                            textAlign: styleLayout.layout.teamNamePosition === 'center' ? 'center' : 'left',
                            background: gradients.headerFade(darkMode),
                            borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
                            position: 'relative',
                            zIndex: 20,
                        }}>
                            <div style={{
                                display: 'flex',
                                justifyContent: styleLayout.layout.headerAlignment,
                                marginBottom: '1.5rem',
                                alignItems: 'center'
                            }}>
                                <div style={{
                                    filter: shadows.logo,
                                }}>
                                    <img src={tournamentLogo} alt="Logo" style={{
                                        height: styleLayout.layout.logoSize,
                                        borderRadius: styleLayout.layout.cardBorderRadius,
                                    }} />
                                </div>
                                {type === 'team' && team?.logo && (
                                    <>
                                        <div style={{
                                            width: '2px',
                                            height: '70px',
                                            background: `linear-gradient(to bottom, transparent, ${secondaryColor}, transparent)`,
                                            margin: '0 2rem'
                                        }} />
                                        <div style={{
                                            filter: shadows.logo,
                                        }}>
                                            <img className="export-logo-3d" src={team.logo} alt="Team Logo" style={{
                                                height: styleLayout.layout.logoSize,
                                            }} />
                                        </div>
                                    </>
                                )}
                            </div>
                            <h1 style={{
                                ...headingStyle,
                                margin: 0,
                                color: themeText,
                            }}>
                                {type === 'team' ? `Agenda ${team?.name}` : 'Calendrier Officiel'}
                            </h1>
                            <div style={{
                                ...subtitleStyle,
                                color: themeTextMuted,
                                marginTop: '0.8rem',
                            }}>
                                Saison 2026 - Phase de Poules
                            </div>
                        </div>
                    )}

                    {/* Content */}
                    <div style={{ padding: styleLayout.layout.contentPadding, flex: 1, zIndex: 20, position: 'relative' }}>
                        {sortedDates.length === 0 ? (
                            <div style={{
                                textAlign: 'center',
                                padding: '4rem 2rem',
                                ...bodyStyle,
                                background: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                                borderRadius: '12px',
                                border: `2px dashed ${secondaryColor}`,
                            }}>
                                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
                                <div style={{
                                    color: themeText,
                                    fontSize: '1.4rem',
                                    fontWeight: 700,
                                    marginBottom: '0.5rem'
                                }}>
                                    Aucun match planifié
                                </div>
                                <div style={{ color: themeTextMuted, fontSize: '1rem' }}>
                                    Veuillez d'abord générer le planning dans la section "Planning des Matchs"
                                </div>
                                <div style={{
                                    color: secondaryColor,
                                    fontSize: '0.9rem',
                                    marginTop: '1rem',
                                    padding: '0.5rem 1rem',
                                    background: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                                    borderRadius: '6px',
                                    display: 'inline-block'
                                }}>
                                    🔍 Schedule reçu: {schedule?.length || 0} matchs | Valides: {validMatches.length}
                                </div>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gap: styleLayout.layout.elementGap }}>
                                {sortedDates.map((dateStr) => {
                                    const matches = groupedMatches[dateStr].sort((a, b) => a.startTime.localeCompare(b.startTime));
                                    const dateObj = new Date(dateStr);
                                    const formattedDate = dateObj.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

                                    return (
                                        <div key={dateStr} style={{ marginBottom: '1.5rem', breakInside: 'avoid' }}>
                                            {/* Date Header - High Contrast Style */}
                                            <div style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '0.5rem',
                                                marginBottom: '1.5rem',
                                                background: '#1e293b',
                                                borderLeft: `8px solid ${secondaryColor}`,
                                                padding: '1.2rem 2rem',
                                                borderRadius: '0 12px 12px 0',
                                                boxShadow: '0 6px 12px rgba(0,0,0,0.15)',
                                                width: 'fit-content'
                                            }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                                    <span style={{ fontSize: '2rem' }}>📅</span>
                                                    <span style={{
                                                        fontSize: '2.2rem',
                                                        fontWeight: 800,
                                                        textTransform: 'capitalize',
                                                        color: '#ffffff',
                                                        fontFamily: sHeadingFont,
                                                        letterSpacing: '0.5px'
                                                    }}>
                                                        {formattedDate}
                                                    </span>
                                                </div>
                                                {matches.every(m => {
                                                    const p = m.pool || '';
                                                    return p === 'Phase de Poule' || p.startsWith('pool');
                                                }) && (
                                                        <span style={{
                                                            fontSize: '1.3rem',
                                                            fontWeight: 800,
                                                            textTransform: 'uppercase',
                                                            color: secondaryColor,
                                                            letterSpacing: '2px',
                                                            marginLeft: '3.5rem',
                                                        }}>
                                                            🏉 Phase de Poules
                                                        </span>
                                                    )}
                                            </div>

                                            {/* Match Cards - Vertical Layout */}
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                                {matches.map((match) => {
                                                    const abbrA = match.teamA.abbreviation || (typeof match.teamA.name === 'string' ? match.teamA.name.substring(0, 6) : 'UNK');
                                                    const fontSizeA = abbrA.length > 12 ? '1.8rem' : abbrA.length > 8 ? '2.2rem' : abbrA.length > 5 ? '2.6rem' : '3.2rem';

                                                    const abbrB = match.teamB.abbreviation || (typeof match.teamB.name === 'string' ? match.teamB.name.substring(0, 6) : 'UNK');
                                                    const fontSizeB = abbrB.length > 12 ? '1.8rem' : abbrB.length > 8 ? '2.2rem' : abbrB.length > 5 ? '2.6rem' : '3.2rem';

                                                    return (
                                                        <div key={match.id} style={{
                                                            ...commonStyles.glassCard(darkMode),
                                                            padding: '1.5rem 2.5rem',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '1.5rem',
                                                            position: 'relative',
                                                            overflow: 'hidden',
                                                            borderRadius: styleLayout.layout.cardBorderRadius,
                                                            transition: 'transform 0.2s ease',
                                                            minHeight: '160px',
                                                        }}>
                                                            {/* Time - Fixed Width */}
                                                            <div style={{
                                                                ...titleStyle,
                                                                fontSize: '2.2rem',
                                                                color: darkMode ? secondaryColor : '#0f172a',
                                                                textAlign: 'center',
                                                                width: '90px',
                                                                flexShrink: 0,
                                                                borderRight: `3px solid ${darkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)'}`,
                                                                paddingRight: '1rem',
                                                                textShadow: darkMode && styleLayout.effects.useGlow ? shadows.glowSoft(secondaryColor) : (!darkMode ? '0 1px 2px rgba(255,255,255,0.8)' : 'none'),
                                                                fontWeight: 900
                                                            }}>
                                                                {match.startTime}
                                                            </div>

                                                            {/* Teams Container - Grid for perfect VS alignment */}
                                                            <div style={{
                                                                flex: 1,
                                                                display: 'grid',
                                                                gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
                                                                alignItems: 'center',
                                                                gap: '1.5rem'
                                                            }}>
                                                                {/* Team A */}
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', justifyContent: 'flex-end', minWidth: 0 }}>
                                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.2rem', minWidth: 0 }}>
                                                                        <span style={{
                                                                            fontWeight: 900,
                                                                            fontSize: fontSizeA,
                                                                            textAlign: 'right',
                                                                            color: match.teamA.id === team?.id ? (darkMode ? secondaryColor : primaryColor) : themeText,
                                                                            fontFamily: sHeadingFont,
                                                                            lineHeight: 1,
                                                                            letterSpacing: '1px',
                                                                            textShadow: !darkMode ? '0 1px 3px rgba(255,255,255,0.9), 0 0 5px rgba(255,255,255,0.5)' : 'none',
                                                                            whiteSpace: 'nowrap',
                                                                            maxWidth: '100%'
                                                                        }}>
                                                                            {abbrA}
                                                                        </span>
                                                                        {(match.teamA.name && match.teamA.name !== match.teamA.abbreviation) && (
                                                                            <span style={{
                                                                                fontWeight: 800,
                                                                                fontSize: '1rem',
                                                                                textAlign: 'right',
                                                                                color: themeTextMuted,
                                                                                textTransform: 'uppercase',
                                                                                letterSpacing: '0.5px',
                                                                                maxWidth: '220px',
                                                                                lineHeight: 1.2,
                                                                                whiteSpace: 'normal',
                                                                                wordBreak: 'break-word',
                                                                            }}>
                                                                                {typeof match.teamA.name === 'string' ? match.teamA.name : ''}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    <div style={{
                                                                        width: '85px',
                                                                        height: '85px',
                                                                        flexShrink: 0,
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                    }}>
                                                                        {match.teamA.logo ? (
                                                                            <img className="export-logo-3d" src={match.teamA.logo} style={{ width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.4))' }} alt="" />
                                                                        ) : (
                                                                            <div style={{
                                                                                width: '70px',
                                                                                height: '70px',
                                                                                borderRadius: '50%',
                                                                                background: `linear-gradient(135deg, ${match.teamA.colorPrimary || colors.slate[300]} 0%, ${match.teamA.colorPrimary || colors.slate[400]}cc 100%)`,
                                                                                boxShadow: `0 4px 12px rgba(0,0,0,0.4)`,
                                                                            }} />
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                {/* VS — centered perfectly */}
                                                                <div style={{
                                                                    fontSize: '1.8rem',
                                                                    color: themeTextMuted,
                                                                    fontWeight: 900,
                                                                    background: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
                                                                    padding: '0.6rem 1.2rem',
                                                                    borderRadius: '16px',
                                                                    textAlign: 'center',
                                                                    flexShrink: 0,
                                                                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)'
                                                                }}>
                                                                    VS
                                                                </div>

                                                                {/* Team B */}
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', justifyContent: 'flex-start', minWidth: 0 }}>
                                                                    <div style={{
                                                                        width: '85px',
                                                                        height: '85px',
                                                                        flexShrink: 0,
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                    }}>
                                                                        {match.teamB.logo ? (
                                                                            <img className="export-logo-3d" src={match.teamB.logo} style={{ width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.4))' }} alt="" />
                                                                        ) : (
                                                                            <div style={{
                                                                                width: '70px',
                                                                                height: '70px',
                                                                                borderRadius: '50%',
                                                                                background: `linear-gradient(135deg, ${match.teamB.colorPrimary || colors.slate[300]} 0%, ${match.teamB.colorPrimary || colors.slate[400]}cc 100%)`,
                                                                                boxShadow: `0 4px 12px rgba(0,0,0,0.4)`,
                                                                            }} />
                                                                        )}
                                                                    </div>
                                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.2rem', minWidth: 0 }}>
                                                                        <span style={{
                                                                            fontWeight: 900,
                                                                            fontSize: fontSizeB,
                                                                            textAlign: 'left',
                                                                            color: match.teamB.id === team?.id ? (darkMode ? secondaryColor : primaryColor) : themeText,
                                                                            fontFamily: sHeadingFont,
                                                                            lineHeight: 1,
                                                                            letterSpacing: '1px',
                                                                            textShadow: !darkMode ? '0 1px 3px rgba(255,255,255,0.9), 0 0 5px rgba(255,255,255,0.5)' : 'none',
                                                                            whiteSpace: 'nowrap',
                                                                            maxWidth: '100%'
                                                                        }}>
                                                                            {abbrB}
                                                                        </span>
                                                                        {(match.teamB.name && match.teamB.name !== match.teamB.abbreviation) && (
                                                                            <span style={{
                                                                                fontWeight: 800,
                                                                                fontSize: '1rem',
                                                                                textAlign: 'left',
                                                                                color: themeTextMuted,
                                                                                textTransform: 'uppercase',
                                                                                letterSpacing: '0.5px',
                                                                                maxWidth: '220px',
                                                                                lineHeight: 1.2,
                                                                                whiteSpace: 'normal',
                                                                                wordBreak: 'break-word',
                                                                            }}>
                                                                                {typeof match.teamB.name === 'string' ? match.teamB.name : ''}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Compact Footer with Venue & Pricing Side-by-Side */}
                    <div style={{
                        ...commonStyles.footer(darkMode),
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.8rem 2rem', // Minimal padding
                        gap: '1rem',
                        background: darkMode ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.8)',
                        backdropFilter: 'blur(10px)',
                        borderTop: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`,
                        flexShrink: 0,
                        position: 'relative',
                        zIndex: 20,
                    }}>
                        {/* Venue */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                            <span style={{ fontSize: '2.5rem' }}>📍</span>
                            <div style={{
                                color: themeText,
                                fontSize: '2.2rem',
                                fontWeight: 800,
                                fontFamily: sHeadingFont,
                                letterSpacing: '0.5px',
                            }}>
                                Lycée LARA Vatofotsy
                            </div>
                        </div>

                        {/* Slogan - Miniscule */}
                        <div style={{
                            fontFamily: sAccentFont,
                            fontSize: '1.5rem', // Miniscule
                            color: secondaryColor,
                            fontStyle: 'italic',
                            opacity: 0.8,
                            fontWeight: 600
                        }}>
                            "Rugby is My Life"
                        </div>

                        {/* Pricing */}
                        <div style={{ display: 'flex', gap: '3rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <span style={{ fontSize: '2rem' }}>🎫</span>
                                <span style={{ color: themeTextMuted, fontSize: '1.3rem', textTransform: 'uppercase', fontWeight: 800 }}>Lehibe:</span>
                                <span style={{ color: secondaryColor, fontSize: '2rem', fontWeight: 900 }}>1000Ar</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <span style={{ fontSize: '2rem' }}>👦</span>
                                <span style={{ color: themeTextMuted, fontSize: '1.3rem', textTransform: 'uppercase', fontWeight: 800 }}>-16ans:</span>
                                <span style={{ color: primaryColor, fontSize: '2rem', fontWeight: 900 }}>500Ar</span>
                            </div>
                        </div>
                    </div>
                </div>
            </PosterPreviewWrapper>
        </div>
    );
};

export default ScheduleExport;
