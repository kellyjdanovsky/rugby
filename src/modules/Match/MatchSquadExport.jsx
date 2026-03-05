import React, { useRef, useEffect, useState } from 'react';
import { PosterPreviewWrapper } from '../../components/export/PosterPreviewWrapper';
import rugbyPitchImg from '../../assets/rugby_pitch.png';
import player3dImg from '../../assets/player_3d.png';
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
    formatOrdinal,
    LogoDisplay,
    Divider
} from '../../services/exportDesign';
import {
    ExportStyleSelector,
    getBackgroundByStyle,
    getStyleLayout,
    getTextStyle,
    getBadgeStyle,

} from '../../services/exportStyles';

const MatchSquadExport = ({ team, squad, opponentTeam, matchDate = new Date(), onClose }) => {
    const cardRef = useRef(null);
    const fileInputRef = useRef(null);
    const captainFileInputRef = useRef(null);
    const [generating, setGenerating] = useState(false);
    const [captainImage, setCaptainImage] = useState(null);
    const [bgImage, setBgImage] = useState(null);
    const [freshTeam, setFreshTeam] = useState(team);
    const [darkMode, setDarkMode] = useState(true);
    const [overlayOpacity, setOverlayOpacity] = useState(0.5);
    const [exportStyle, setExportStyle] = useState('hybrid');

    // Dynamic Style Configuration
    const styleLayout = getStyleLayout(exportStyle, darkMode);
    const sHeadingFont = styleLayout.typography.heading.fontFamily;
    const sBodyFont = styleLayout.typography.body.fontFamily;
    const sCardRadius = styleLayout.layout.cardBorderRadius;
    const sEffects = styleLayout.effects;

    // Force update if detecting old default
    const storedName = storage.getSettings().tournamentName;
    const initialTournamentName = (storedName === 'ANTIGRAVITY CUP 2026')
        ? '25ème ANNIVERSAIRE - ANTSIRABE RUGBY CLUB'
        : storedName;
    const [tournamentName, setTournamentName] = useState(initialTournamentName);

    // Style Constants
    const primary = freshTeam.colorPrimary || colors.navy[700];
    const secondary = freshTeam.colorSecondary || colors.amber[400];
    const tertiary = freshTeam.colorTertiary || primary;
    const quaternary = freshTeam.colorQuaternary || secondary;

    // Theme Colors
    const themeBg = darkMode ? colors.navy[900] : colors.slate[50];
    const themeText = darkMode ? '#ffffff' : colors.navy[800];
    const getSvgFilterParams = (hex) => {
        // Convert hex to RGB
        let r = 0, g = 0, b = 0;
        if (hex.length === 4) {
            r = parseInt("0x" + hex[1] + hex[1]);
            g = parseInt("0x" + hex[2] + hex[2]);
            b = parseInt("0x" + hex[3] + hex[3]);
        } else if (hex.length === 7) {
            r = parseInt("0x" + hex[1] + hex[2]);
            g = parseInt("0x" + hex[3] + hex[4]);
            b = parseInt("0x" + hex[5] + hex[6]);
        }

        // Convert RGB to HSL
        r /= 255; g /= 255; b /= 255;
        let cmin = Math.min(r, g, b), cmax = Math.max(r, g, b), delta = cmax - cmin;
        let h = 0, s = 0, l = 0;

        if (delta === 0) h = 0;
        else if (cmax === r) h = ((g - b) / delta) % 6;
        else if (cmax === g) h = (b - r) / delta + 2;
        else h = (r - g) / delta + 4;

        h = Math.round(h * 60);
        if (h < 0) h += 360;

        l = (cmax + cmin) / 2;
        s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));

        // Base Image is RED: H=~0/360, S=~1.0, L=~0.5
        // Calculate filters

        const hueAngle = h;

        // Saturation: Base is ~100%, so we can just use the target saturation
        // We add a small boost to make colors pop more in the 3D lighting
        const satVal = s + 0.1;

        // Brightness: Base is ~50%. 
        // We need linear slope to map 0.5 -> l
        // slope = l / 0.5 = 2 * l
        // We add a slight gamma curve adjustment logic essentially by boosting lighter colors
        let brightVal = l * 2.2;

        // Adjustments for extremes
        if (l < 0.2) brightVal = l * 2.5 + 0.1; // Boost darks slightly to preserve detail
        if (l > 0.8) brightVal = l * 1.5 + 0.4; // Dampen lights to prevent washout

        // Generate unique ID for this color to prevent conflicts
        const filterId = `jerseyRecolor_${hex.replace('#', '')}`;

        return { hueAngle, satVal, brightVal, filterId };
    };

    const svgParams = getSvgFilterParams(primary);
    const hueAngle = svgParams?.hueAngle || 0;
    const satVal = svgParams?.satVal || 1;
    const brightVal = svgParams?.brightVal || 1;
    const filterId = svgParams?.filterId || 'jerseyRecolorDefault';

    // Refresh team data to ensure logo is up to date
    useEffect(() => {
        const teams = storage.getTeams();
        const found = teams.find(t => t.id === team.id || t.name === team.name);
        if (found) setFreshTeam(found);
    }, [team]);

    const [recoloredJersey, setRecoloredJersey] = useState(null);

    // Canvas-based recoloring to ensure export works (baking the color in)
    useEffect(() => {
        if (!player3dImg) return;

        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.src = player3dImg;

        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = img.width;
            canvas.height = img.height;

            // Get filter params
            const params = getSvgFilterParams(primary);
            if (params) {
                // Construct filter string for canvas
                // Note: Canvas filter syntax is standard CSS filter string
                const hue = `${params.hueAngle}deg`;
                // Brightness needs to be a percentage for CSS filter (1 = 100%)
                const bright = `${Math.round(params.brightVal * 100)}%`;
                const sat = `${params.satVal * 100}%`;

                ctx.filter = `hue-rotate(${hue}) saturate(${sat}) brightness(${bright})`;
            }

            ctx.drawImage(img, 0, 0);
            setRecoloredJersey(canvas.toDataURL('image/png'));
        };
    }, [primary, player3dImg]);

    // Parse squad into objects if they are strings
    const parsePlayer = (p, index) => {
        if (typeof p === 'object') {
            let cleanName = p.name;
            if (typeof cleanName === 'object' && cleanName !== null) {
                cleanName = cleanName.name || 'Unknown';
            }
            return { ...p, name: cleanName };
        }
        const parts = p.split(' - ');
        let name = parts[1] ? parts[1].trim() : 'Unknown';
        const isCaptain = name.includes('(C)');
        if (isCaptain) {
            name = name.replace('(C)', '').trim();
        }

        return {
            num: parts[0] ? parts[0].trim() : (index + 1).toString(),
            name: name,
            pos: parts[2] ? parts[2].trim() : '',
            isCaptain
        };
    };

    const parsedSquad = squad.map(parsePlayer);
    const starters = parsedSquad.slice(0, 15);
    const finishers = parsedSquad.slice(15);

    const handleClone = (clonedDoc) => {
        const allImages = clonedDoc.getElementsByTagName('img');
        Array.from(allImages).forEach(img => {
            img.style.visibility = 'visible';
            img.style.opacity = '1';
        });
    };



    const handleBgChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => setBgImage(ev.target.result);
            reader.readAsDataURL(e.target.files[0]);
        }
    };



    const currentMatchDay = getMatchDay(matchDate);

    // Adjusted Pitch Coordinates - Optimized for 1920x1080 (Landscape) layout
    const positions = {
        1: { top: '15%', left: '25%' },
        2: { top: '15%', left: '50%' },
        3: { top: '15%', left: '75%' },
        4: { top: '28%', left: '38%' },
        5: { top: '28%', left: '62%' },
        6: { top: '40%', left: '25%' },
        8: { top: '44%', left: '50%' },
        7: { top: '40%', left: '75%' },
        9: { top: '56%', left: '42%' },
        10: { top: '60%', left: '60%' },
        12: { top: '72%', left: '40%' },
        13: { top: '72%', left: '65%' },
        11: { top: '68%', left: '18%' },
        14: { top: '68%', left: '82%' },
        15: { top: '85%', left: '50%' },
    };

    // Helper to get abbreviation
    const getAbbreviation = (name) => {
        if (!name) return 'tm';
        // If the name is already short (<= 4 chars), return it
        if (name.length <= 4) return name;

        // Otherwise try to make an acronym
        const matches = name.match(/\b(\w)/g);
        if (matches && matches.length >= 2) {
            return matches.join('').toUpperCase();
        }
        return name.substring(0, 3).toUpperCase();
    };

    const teamAbbr = freshTeam.shortName || getAbbreviation(freshTeam.name);

    return (
        <div style={commonStyles.exportContainer(darkMode)}>
            {/* Toolbar */}
            <div style={{ ...commonStyles.toolbar, position: 'sticky', top: 0, flexDirection: 'column', gap: '1rem' }}>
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

            {/* SVG Filter Definition for Jersey Recolor */}
            {/* Export Card Preview Container */}
            <div style={{ flex: 1, overflow: 'auto', padding: '2rem', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', background: colors.navy[800], width: '100%' }}>
                <PosterPreviewWrapper
                    width={1920}
                    height={1080}
                    containerWidth={window.innerWidth * 0.7}
                    containerHeight={window.innerHeight * 0.8}
                    filename={`Compo_${team.name.replace(/\s+/g, '_')}_vs_${opponentTeam ? opponentTeam.name.replace(/\s+/g, '_') : 'Adversaire'}`}
                    onClone={handleClone}
                >
                    <div
                        style={{
                            width: '1920px',
                            height: '1080px',
                            flexShrink: 0,
                            backgroundColor: themeBg, // Use specific property to avoid conflict
                            backgroundImage: bgImage
                                ? `linear-gradient(to bottom, rgba(2, 6, 23, ${overlayOpacity}), rgba(2, 6, 23, ${Math.min(1, overlayOpacity + 0.1)})), url(${bgImage})`
                                : 'none',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            position: 'relative',
                            overflow: 'hidden',
                            fontFamily: sBodyFont,
                            color: themeText,
                            boxShadow: '0 0 100px rgba(0,0,0,0.8)',
                            display: 'grid',
                            gridTemplateRows: 'auto 1fr auto', // Header / Body / Footer
                            gridTemplateColumns: 'minmax(0, 1fr)', // Prevent overflow
                        }}
                    >
                        {/* SVG Filter Definition INSIDE Export Card to be captured */}
                        {/* Use visible block to ensuring html2canvas sees it, but 0 size */}
                        <div style={{ position: 'absolute', top: 0, left: 0, width: 0, height: 0, overflow: 'hidden', zIndex: -1 }}>
                            <svg width="0" height="0">
                                <defs>
                                    <filter id={filterId} colorInterpolationFilters="sRGB">
                                        <feColorMatrix in="SourceGraphic" type="hueRotate" values={hueAngle} result="hued" />
                                        <feColorMatrix in="hued" type="saturate" values={satVal} result="saturated" />
                                        <feComponentTransfer in="saturated" result="colored">
                                            <feFuncR type="linear" slope={brightVal} />
                                            <feFuncG type="linear" slope={brightVal} />
                                            <feFuncB type="linear" slope={brightVal} />
                                        </feComponentTransfer>

                                        {/* Mask: Jersey (High R-G difference) vs Skin (Low R-G difference) */}
                                        <feColorMatrix in="SourceGraphic" type="matrix" values="
                                    0 0 0 0 0 
                                    0 0 0 0 0 
                                    0 0 0 0 0 
                                    10 -10 0 0 -2"
                                            result="maskAlpha"
                                        />

                                        <feComposite in="colored" in2="maskAlpha" operator="in" result="jerseyOnly" />
                                        <feComposite in="jerseyOnly" in2="SourceGraphic" operator="over" />
                                    </filter>
                                </defs>
                            </svg>
                        </div>

                        {/* Dynamic Style Background */}
                        {!bgImage && (
                            <div style={{
                                position: 'absolute', inset: 0, zIndex: 0,
                                background: darkMode
                                    ? `radial-gradient(circle at 0% 0%, ${primary}90 0%, transparent 50%),
                                       radial-gradient(circle at 100% 100%, ${secondary}90 0%, transparent 50%),
                                       ${freshTeam.colorTertiary ? `radial-gradient(circle at 100% 0%, ${tertiary}60 0%, transparent 40%),` : ''}
                                       ${freshTeam.colorQuaternary ? `radial-gradient(circle at 0% 100%, ${quaternary}60 0%, transparent 40%),` : ''}
                                       radial-gradient(circle at 50% 50%, #1e293b 0%, #0f172a 100%)`
                                    : `radial-gradient(circle at 0% 0%, ${primary}30 0%, transparent 50%),
                                       radial-gradient(circle at 100% 100%, ${secondary}30 0%, transparent 50%),
                                       ${freshTeam.colorTertiary ? `radial-gradient(circle at 100% 0%, ${tertiary}20 0%, transparent 40%),` : ''}
                                       ${freshTeam.colorQuaternary ? `radial-gradient(circle at 0% 100%, ${quaternary}20 0%, transparent 40%),` : ''}
                                       radial-gradient(circle at 50% 50%, #ffffff 0%, #f1f5f9 100%)`
                            }} />
                        )}

                        {!bgImage && (
                            getBackgroundByStyle(exportStyle, {
                                primaryColor: primary,
                                secondaryColor: secondary,
                                tertiaryColor: tertiary,
                                quaternaryColor: quaternary,
                                darkMode,
                                teamAName: freshTeam.name,
                                teamBName: opponentTeam?.name,
                            })
                        )}

                        {/* Overlay for custom bg */}
                        {bgImage && (
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                background: `linear-gradient(to bottom, rgba(15,23,42,${overlayOpacity}) 0%, rgba(15,23,42,${Math.min(1, overlayOpacity + 0.2)}) 100%)`,
                                zIndex: 1,
                            }} />
                        )}

                        {/* Top decorative stripes driven by all team colors */}
                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '12px', zIndex: 5, display: 'flex' }}>
                            <div style={{ flex: 1, background: primary }}></div>
                            <div style={{ flex: 1, background: secondary }}></div>
                            {freshTeam.colorTertiary && <div style={{ flex: 1, background: tertiary }}></div>}
                            {freshTeam.colorQuaternary && <div style={{ flex: 1, background: quaternary }}></div>}
                        </div>


                        {/* --- HEADER SECTION (Grid Row 1) --- */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr auto',
                            gap: '24px',
                            padding: '24px 40px',
                            background: `linear-gradient(180deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)`,
                            position: 'relative',
                            zIndex: 20,
                            alignItems: 'center',
                        }}>
                            {/* Home Team Info (Left) */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                {/* Team Logo - LARGE */}
                                {freshTeam.logo && (
                                    <div style={{
                                        width: '180px',
                                        height: '180px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxShadow: `0 0 50px ${primary}60`, // Replaced filter: drop-shadow
                                        flexShrink: 0,
                                    }}>
                                        <img className="export-logo-3d"
                                            src={freshTeam.logo}
                                            crossOrigin="anonymous"
                                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                            alt=""
                                        />
                                    </div>
                                )}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', flex: 1 }}>
                                    {/* COMPOSITION Badge */}
                                    <div style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        padding: '4px 12px',
                                        background: `linear-gradient(90deg, ${primary} 0%, ${primary}80 60%, transparent 100%)`,
                                        borderLeft: `3px solid ${secondary}`,
                                        borderRadius: '4px',
                                        marginBottom: '0px', // Reduced margin
                                        width: 'fit-content',
                                    }}>
                                        <span style={{
                                            color: '#ffffff',
                                            fontWeight: 700,
                                            fontSize: '12px',
                                            textTransform: 'uppercase',
                                            letterSpacing: '3px',
                                            fontFamily: sHeadingFont,
                                        }}>⚡ Composition</span>
                                    </div>

                                    {/* BIG ABBREVIATION */}
                                    <h1 style={{
                                        margin: '-5px 0 0 0', // Negative margin to pull it up closer to badge if needed, or just tight spacing
                                        fontSize: teamAbbr.length > 5 ? '48px' : teamAbbr.length > 3 ? '64px' : '80px', // Responsive size
                                        fontWeight: 900,
                                        textTransform: 'uppercase',
                                        lineHeight: 0.9,
                                        fontFamily: sHeadingFont,
                                        color: '#ffffff', // Solid white
                                        letterSpacing: '-2px',
                                        textShadow: '0 4px 10px rgba(0,0,0,0.5)', // Standard shadow
                                        // Removed gradient background clip to fix white block issue
                                        boxShadow: 'none',
                                    }}>
                                        {teamAbbr}
                                    </h1>

                                    {/* Full Name */}
                                    <div style={{
                                        fontSize: '24px', // Significantly larger for readability
                                        fontWeight: 800, // Bolder
                                        color: secondary, // Use team secondary color for contrast/highlight
                                        fontFamily: sHeadingFont,
                                        textTransform: 'uppercase',
                                        letterSpacing: '1px',
                                        lineHeight: 1,
                                        marginTop: '4px', // Add space from Abbr
                                        marginBottom: '16px', // Separation from VS
                                        textShadow: '0 2px 4px rgba(0,0,0,0.8)'
                                    }}>
                                        {freshTeam.name}
                                    </div>

                                    {/* VS Section with Opponent Logo */}
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px'
                                    }}>
                                        <div style={{
                                            gap: '10px',
                                            padding: '6px 16px', // Tighter padding
                                            background: 'rgba(0,0,0,0.6)', // Darker background for better readability against grass
                                            borderRadius: '4px', // Less rounded, more technical
                                            border: `1px solid ${secondary}40`, // Subtle border color
                                            display: 'flex',
                                            alignItems: 'center',
                                        }}>
                                            <span style={{
                                                fontSize: '12px',
                                                fontWeight: 700,
                                                color: '#bbb', // Muted label
                                                fontFamily: sBodyFont,
                                                letterSpacing: '1px',
                                                textTransform: 'uppercase'
                                            }}>CONTRE</span>

                                            {opponentTeam?.logo && (
                                                <img className="export-logo-3d"
                                                    src={opponentTeam.logo}
                                                    crossOrigin="anonymous"
                                                    style={{ width: '28px', height: '28px', objectFit: 'contain' }}
                                                    alt=""
                                                />
                                            )}
                                            <span style={{
                                                fontSize: '18px',
                                                fontWeight: 800,
                                                color: secondary, // Using secondary for opponent name for contrast
                                                textTransform: 'uppercase',
                                                fontFamily: sHeadingFont,
                                                letterSpacing: '0.5px'
                                            }}>
                                                {opponentTeam ? opponentTeam.name : 'ADVERSAIRE'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Captain Card (Right) */}
                            <div
                                onClick={() => captainFileInputRef.current.click()}
                                style={{
                                    width: '200px',
                                    height: '260px',
                                    position: 'relative',
                                    cursor: 'pointer',
                                    borderRadius: '16px',
                                    overflow: 'hidden',
                                    boxShadow: `0 20px 50px rgba(0,0,0,0.5), 0 0 30px ${primary}30`,
                                    border: `2px solid ${secondary}30`,
                                    transition: 'transform 0.2s',
                                    background: darkMode
                                        ? `linear-gradient(135deg, ${colors.navy[800]} 0%, ${primary}20 100%)`
                                        : `linear-gradient(135deg, ${colors.slate[200]} 0%, ${primary}10 100%)`,
                                }}
                            >
                                {/* Image Container */}
                                <div style={{
                                    width: '100%',
                                    height: '100%',
                                    position: 'relative',
                                }}>
                                    <input
                                        type="file"
                                        ref={captainFileInputRef}
                                        onChange={(e) => {
                                            if (e.target.files && e.target.files[0]) {
                                                const reader = new FileReader();
                                                reader.onload = (ev) => setCaptainImage(ev.target.result);
                                                reader.readAsDataURL(e.target.files[0]);
                                            }
                                        }}
                                        style={{ display: 'none' }}
                                        accept="image/*"
                                    />
                                    {captainImage ? (
                                        <img src={captainImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Capitaine" />
                                    ) : (
                                        <div style={{
                                            width: '100%',
                                            height: '100%',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            backgroundImage: `linear-gradient(135deg, ${primary}20 0%, ${primary}08 100%)`,
                                            color: primary
                                        }}>
                                            <span style={{ fontSize: '48px', opacity: 0.5 }}>👤</span>
                                            <span style={{ marginTop: '16px', fontSize: '13px', fontWeight: 600, opacity: 0.7, letterSpacing: '2px' }}>PHOTO CAPI</span>
                                        </div>
                                    )}

                                    {/* Overlay Gradient */}
                                    <div style={{
                                        position: 'absolute',
                                        bottom: 0, left: 0, right: 0,
                                        height: '55%',
                                        background: `linear-gradient(to top, ${primary}F0 0%, ${primary}80 40%, transparent 100%)`
                                    }} />

                                    {/* Captain Badge */}
                                    <div style={{
                                        position: 'absolute',
                                        top: '10px',
                                        right: '10px',
                                        backgroundImage: `linear-gradient(135deg, ${secondary}, ${secondary}cc)`,
                                        color: primary,
                                        width: '28px',
                                        height: '28px',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: 900,
                                        fontSize: '12px',
                                        boxShadow: `0 4px 12px rgba(0,0,0,0.3), 0 0 15px ${secondary}60`,
                                        border: '2px solid rgba(255,255,255,0.3)',
                                    }}>
                                        C
                                    </div>

                                    {/* Name Info */}
                                    <div style={{
                                        position: 'absolute',
                                        bottom: '14px',
                                        left: '0',
                                        right: '0',
                                        textAlign: 'center',
                                        padding: '0 10px'
                                    }}>
                                        <div style={{
                                            color: secondary,
                                            fontSize: '10px',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            letterSpacing: '3px',
                                            marginBottom: '3px'
                                        }}>★ Capitaine</div>
                                        <div style={{
                                            color: '#ffffff',
                                            fontSize: '16px',
                                            fontWeight: 800,
                                            textTransform: 'uppercase',
                                            lineHeight: 1.1,
                                            fontFamily: sHeadingFont,
                                            textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                        }}>
                                            {parsedSquad.find(p => p.isCaptain)?.name || 'NON DÉSIGNÉ'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* --- MAIN CONTENT (Grid Row 2: Pitch + Finishers) --- */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: '80% 20%', // Increased pitch width to 80%
                            flex: 1,
                            position: 'relative',
                            zIndex: 10,
                            overflow: 'hidden',
                            gap: '0',
                        }}>

                            {/* PITCH (Left Column) */}
                            <div style={{ position: 'relative' }}>

                                {/* 3D Pitch Graphic with overlays */}
                                <div style={{
                                    position: 'absolute',
                                    top: '0%', bottom: '0%',
                                    left: '1%', right: '1%', // Less margin
                                    transform: 'perspective(1200px) rotateX(10deg) scale(0.95)', // Less perspective rotation to make it taller
                                    transformOrigin: '50% 50%',
                                    borderRadius: '12px',
                                    boxShadow: '0 30px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.1)',
                                    overflow: 'hidden',
                                    background: '#1a1a1a', // Fallback
                                }}>
                                    {/* Pure CSS Pitch for Modern Professional Look instead of rugbyPitchImg */}
                                    <div style={{
                                        width: '100%', height: '100%',
                                        background: darkMode ? '#022c22' : '#064e3b',
                                        backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 10%, rgba(0,0,0,0.15) 10%, rgba(0,0,0,0.15) 20%)`,
                                        border: `4px solid rgba(255,255,255,0.7)`,
                                        position: 'relative'
                                    }}>
                                        {/* Pitch Markings */}
                                        <div style={{ position: 'absolute', top: '22%', width: '100%', height: '2px', background: 'rgba(255,255,255,0.5)' }} />
                                        <div style={{ position: 'absolute', bottom: '22%', width: '100%', height: '2px', background: 'rgba(255,255,255,0.5)' }} />
                                        <div style={{ position: 'absolute', top: '50%', width: '100%', height: '4px', background: 'rgba(255,255,255,0.7)' }} />

                                        <div style={{ position: 'absolute', top: '40%', width: '100%', height: '1px', borderTop: '2px dashed rgba(255,255,255,0.4)' }} />
                                        <div style={{ position: 'absolute', bottom: '40%', width: '100%', height: '1px', borderTop: '2px dashed rgba(255,255,255,0.4)' }} />

                                        <div style={{ position: 'absolute', left: '15%', height: '100%', width: '1px', borderLeft: '2px dashed rgba(255,255,255,0.2)' }} />
                                        <div style={{ position: 'absolute', right: '15%', height: '100%', width: '1px', borderRight: '2px dashed rgba(255,255,255,0.2)' }} />
                                    </div>
                                </div>

                                {/* Players on Pitch */}
                                {starters.map((p, i) => {
                                    const posStyle = positions[i + 1] || { top: '50%', left: '50%' };
                                    const depthZ = 100 + parseInt(posStyle.top.replace('%', ''));
                                    // Scale down players that are "further back" (higher on screen)
                                    // Range: Top (15%) -> Small, Bottom (85%) -> Large
                                    const yVal = parseInt(posStyle.top.replace('%', ''));

                                    // Adjusted scale: minimum 0.75, maximum 1.15 to avoid getting overly large or overlapping heavily
                                    const scale = 0.75 + Math.pow((yVal / 100), 1.2) * 0.4;

                                    return (
                                        <div key={i} style={{
                                            position: 'absolute',
                                            top: posStyle.top, left: posStyle.left,
                                            transform: `translate(-50%, -50%) scale(${scale})`,
                                            display: 'flex', flexDirection: 'column', alignItems: 'center',
                                            width: '180px',
                                            zIndex: depthZ,
                                            pointerEvents: 'none' // Let clicks pass through if needed
                                        }}>
                                            {/* 3D Player Model */}
                                            <div style={{
                                                position: 'relative',
                                                width: '90px', // Slightly wider base
                                                height: '120px',
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                marginBottom: '-15px',
                                                zIndex: 1,
                                                filter: 'drop-shadow(0 15px 10px rgba(0,0,0,0.5))', // Better shadow methodology
                                            }}>
                                                {/* Colored Jersey using Canvas Bake */}
                                                <img
                                                    src={recoloredJersey || player3dImg}
                                                    alt=""
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        objectFit: 'contain',
                                                    }}
                                                />

                                                <div style={{
                                                    position: 'absolute',
                                                    top: '32%', // Adjusted slightly
                                                    left: '50%',
                                                    transform: 'translate(-50%, -50%)',
                                                    fontSize: '32px', // Much larger number
                                                    fontWeight: 900,
                                                    color: '#ffffff', // White number
                                                    textShadow: '0 2px 5px rgba(0,0,0,0.9), 0 0 12px rgba(0,0,0,0.8), -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000', // Strong outline/shadow
                                                    fontFamily: sHeadingFont,
                                                    zIndex: 2,
                                                    opacity: 1
                                                }}>
                                                    {p.num}
                                                </div>
                                            </div>

                                            <div style={{
                                                background: darkMode ? 'rgba(7, 12, 23, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                                                border: `1px solid ${darkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)'}`,
                                                borderLeft: `4px solid ${primary}`, // Uses primary color to highlight team
                                                padding: '4px 10px',
                                                borderRadius: '6px',
                                                boxShadow: `0 4px 15px rgba(0,0,0,0.5)`,
                                                width: 'auto',
                                                maxWidth: '220px',
                                                minWidth: '80px',
                                                textAlign: 'center',
                                                transform: 'translateY(-2px)',
                                                backdropFilter: 'blur(8px)',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                            }}>
                                                <div style={{
                                                    color: darkMode ? '#ffffff' : '#000000',
                                                    fontWeight: 800,
                                                    fontSize: '13px',
                                                    textTransform: 'uppercase',
                                                    lineHeight: '1.2',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
                                                    fontFamily: sBodyFont,
                                                    letterSpacing: '0.5px',
                                                    whiteSpace: 'nowrap',
                                                    textShadow: darkMode ? '0 1px 2px rgba(0,0,0,0.8)' : 'none',
                                                }}>
                                                    {(() => {
                                                        if (!p.name) return '...';
                                                        return (
                                                            <>
                                                                {p.name}
                                                                {p.isCaptain && (
                                                                    <span style={{ color: secondary, fontSize: '12px' }}>★</span>
                                                                )}
                                                            </>
                                                        );
                                                    })()}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* FINISHERS (Right Column) */}
                            <div style={{
                                padding: '19px',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'flex-start',
                                background: darkMode
                                    ? `rgba(0,0,0,0.5)`
                                    : `rgba(255,255,255,0.2)`,
                                borderLeft: `1px solid ${freshTeam.colorTertiary ? tertiary : secondary}30`,
                            }}>

                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    marginBottom: '13px',
                                    paddingBottom: '8px',
                                    borderBottom: `2px solid ${secondary}`,
                                    width: 'fit-content'
                                }}>
                                    <span style={{
                                        fontSize: '14px',
                                        fontWeight: 900,
                                        textTransform: 'uppercase',
                                        color: secondary,
                                        fontFamily: sHeadingFont,
                                        letterSpacing: '2px'
                                    }}>
                                        🏉 FINISSEURS
                                    </span>
                                </div>

                                <div style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '6px',
                                    flex: 1,
                                    overflowY: 'hidden',
                                }}>
                                    {finishers.map((p, i) => (
                                        <div key={i} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            background: p.isCaptain
                                                ? `linear-gradient(90deg, ${secondary}15 0%, transparent 100%)`
                                                : 'linear-gradient(90deg, rgba(255,255,255,0.04) 0%, transparent 100%)',
                                            padding: '7px 10px',
                                            borderRadius: '8px',
                                            border: `1px solid ${p.isCaptain ? secondary + '30' : 'rgba(255,255,255,0.06)'}`,
                                            position: 'relative',
                                            overflow: 'hidden'
                                        }}>
                                            {/* Jersey Number Box */}
                                            <div style={{
                                                width: '30px',
                                                height: '30px',
                                                background: p.isCaptain
                                                    ? `linear-gradient(135deg, ${secondary}, ${secondary}cc)`
                                                    : `linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.06))`,
                                                color: p.isCaptain ? primary : '#ffffff',
                                                borderRadius: '6px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontWeight: 800,
                                                fontSize: '14px',
                                                fontFamily: sHeadingFont,
                                                flexShrink: 0,
                                                boxShadow: p.isCaptain ? `0 2px 8px ${secondary}40` : 'none',
                                                border: !p.isCaptain && freshTeam.colorTertiary ? `1px solid ${tertiary}40` : 'none'
                                            }}>
                                                {p.num}
                                            </div>

                                            {/* Name */}
                                            <div style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                flex: 1,
                                                minWidth: 0
                                            }}>
                                                <span style={{
                                                    color: '#ffffff',
                                                    fontWeight: 700,
                                                    fontSize: '15px', // Increased from 13px
                                                    textTransform: 'uppercase',
                                                    fontFamily: sBodyFont,
                                                    letterSpacing: '0.5px',
                                                    whiteSpace: 'nowrap',
                                                }}>
                                                    {p.name}{p.isCaptain && ' ★'}
                                                </span>
                                                {p.pos && (
                                                    <span style={{
                                                        color: 'rgba(255,255,255,0.6)', // Increased opacity from 0.45
                                                        fontSize: '11px', // Increased from 10px
                                                        fontWeight: 600,
                                                        textTransform: 'uppercase',
                                                        letterSpacing: '0.5px',
                                                    }}>
                                                        {p.pos}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>


                            </div>

                        </div>
                        {/* End Main Content Grid */}

                        {/* --- FOOTER --- */}
                        <div style={{
                            height: '80px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '0 48px',
                            background: `linear-gradient(90deg, ${primary}40 0%, #020617 30%, #020617 70%, ${freshTeam.colorTertiary ? tertiary : primary}40 100%)`,
                            borderTop: `1px solid ${secondary}20`,
                            zIndex: 50,
                            position: 'relative'
                        }}>
                            {/* Accent line top */}
                            <div style={{ position: 'absolute', top: 0, left: '5%', right: '5%', height: '2px', background: `linear-gradient(90deg, transparent, ${secondary}60, transparent)` }} />

                            <div style={{
                                color: secondary,
                                fontWeight: 900,
                                letterSpacing: '2px',
                                textTransform: 'uppercase',
                                fontSize: '18px',
                                fontFamily: sHeadingFont,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '13px',
                                zIndex: 51
                            }}>
                                <span style={{ color: '#ffffff', fontWeight: 600 }}>
                                    {new Date(matchDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()} • {new Date(matchDate).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', 'H')}
                                </span>
                                <span style={{ width: '6px', height: '6px', background: `linear-gradient(135deg, ${secondary}, ${secondary}80)`, borderRadius: '50%', boxShadow: `0 0 8px ${secondary}60` }} />
                                <span style={{ color: secondary }}>{tournamentName}</span>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', zIndex: 51 }}>
                                <DecorativeElements.LogoWatermark color={secondary} size={50} opacity={0.8} />
                            </div>
                        </div>
                    </div>
                </PosterPreviewWrapper>
            </div>
        </div>
    );
};

export default MatchSquadExport;
