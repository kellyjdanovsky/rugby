/**
 * Export Design System - Professional Rugby Tournament Exports
 * Centralized design constants and helpers for all export components
 */

// ============================================
// COLOR PALETTE
// ============================================
export const colors = {
    // Base colors
    navy: {
        900: '#020617',
        800: '#0f172a',
        700: '#1e293b',
        600: '#334155',
    },
    slate: {
        50: '#f8fafc',
        100: '#f1f5f9',
        200: '#e2e8f0',
        300: '#cbd5e1',
        400: '#94a3b8',
        500: '#64748b',
    },
    // Accent colors
    amber: {
        400: '#fbbf24',
        500: '#f59e0b',
        600: '#d97706',
    },
    sky: {
        400: '#38bdf8',
        500: '#0ea5e9',
    },
    emerald: {
        400: '#34d399',
        500: '#10b981',
    },
    rose: {
        400: '#fb7185',
        500: '#f43f5e',
    },
    // Podium colors
    gold: '#facc15',
    silver: '#e2e8f0',
    bronze: '#d97706',
};

// ============================================
// TYPOGRAPHY
// ============================================
export const fonts = {
    heading: "'Outfit', sans-serif",
    body: "'Inter', sans-serif",
};

// ============================================
// GRADIENTS
// ============================================
export const gradients = {
    // Premium glass gradient
    glass: (opacity = 0.1) => `rgba(255, 255, 255, ${opacity})`,

    // Team color gradient
    teamGradient: (primary, secondary, darkMode = true) => ({
        background: `
            radial-gradient(ellipse at 0% 0%, ${primary}60 0%, transparent 50%),
            radial-gradient(ellipse at 100% 100%, ${secondary}40 0%, transparent 50%),
            radial-gradient(ellipse at 50% 50%, ${darkMode ? '#0f172a' : '#f8fafc'} 0%, ${darkMode ? '#020617' : '#ffffff'} 100%)
        `,
    }),

    // Mesh gradient for backgrounds
    meshGradient: (color1, color2, darkMode = true) => `
        radial-gradient(circle at 10% 10%, ${color1} 0%, transparent 60%),
        radial-gradient(circle at 90% 80%, ${color2} 0%, transparent 50%),
        radial-gradient(circle at 50% 50%, ${color1} 0%, transparent 70%),
        radial-gradient(circle at 20% 90%, ${color2} 0%, transparent 50%),
        radial-gradient(circle at 80% 10%, ${color1} 0%, transparent 50%)
    `,

    // Header fade
    headerFade: (darkMode = true) =>
        `linear-gradient(to bottom, ${darkMode ? 'rgba(2,6,23,0.95)' : 'rgba(255,255,255,0.95)'}, transparent)`,

    // Footer fade
    footerFade: (darkMode = true) =>
        `linear-gradient(to top, ${darkMode ? 'rgba(2,6,23,0.98)' : 'rgba(255,255,255,0.98)'}, transparent)`,
};

// ============================================
// SHADOWS & EFFECTS
// ============================================
export const shadows = {
    // Card shadows
    card: '0 8px 32px rgba(0, 0, 0, 0.3)',
    cardHover: '0 16px 48px rgba(0, 0, 0, 0.4)',

    // Glow effects
    glow: (color) => `0 0 30px ${color}60, 0 0 60px ${color}30`,
    glowSoft: (color) => `0 0 20px ${color}40`,

    // Text shadows
    textHero: '0 4px 20px rgba(0, 0, 0, 0.8)',
    textSubtle: '0 2px 4px rgba(0, 0, 0, 0.5)',

    // Logo shadows
    logo: 'drop-shadow(0 10px 20px rgba(0, 0, 0, 0.5))',

    // 3D effect
    depth3D: '0 20px 40px rgba(0, 0, 0, 0.4), 0 10px 20px rgba(0, 0, 0, 0.3)',
};

// ============================================
// NOISE TEXTURE SVG
// ============================================
export const noiseTexture = (opacity = 0.12) =>
    `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='${opacity}'/%3E%3C/svg%3E")`;

// ============================================
// COMMON STYLE OBJECTS
// ============================================
export const commonStyles = {
    // Export container base
    exportContainer: (darkMode = true) => ({
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.95)',
        backdropFilter: 'blur(20px)',
        zIndex: 2000,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        overflowY: 'auto',
        overflowX: 'auto', // Allow horizontal scroll if zoomed in
        padding: '1rem',
    }),

    // Toolbar
    toolbar: {
        padding: '1rem 1.5rem',
        display: 'flex',
        gap: '1rem',
        alignItems: 'center',
        zIndex: 3000,
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
        borderRadius: '16px',
        marginBottom: '1.5rem',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        flexWrap: 'wrap',
        justifyContent: 'center',
    },

    // Card base (the export image container)
    cardBase: (width, minHeight, darkMode = true) => ({
        width,
        minHeight,
        background: darkMode ? colors.navy[900] : colors.slate[50],
        color: darkMode ? '#ffffff' : colors.navy[800],
        fontFamily: fonts.body,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 0 100px rgba(0, 0, 0, 0.8)',
    }),

    // Glass card effect
    glassCard: (darkMode = true) => ({
        background: darkMode
            ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(15, 23, 42, 0.6) 100%)'
            : 'linear-gradient(135deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.88) 100%)',
        backdropFilter: 'blur(16px)',
        border: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.6)'}`,
        borderRadius: '16px',
        boxShadow: darkMode ? shadows.card : '0 15px 35px rgba(0, 0, 0, 0.12), inset 0 2px 3px rgba(255,255,255,0.5)',
    }),

    // Header section
    header: (darkMode = true) => ({
        padding: '3rem',
        background: gradients.headerFade(darkMode),
        position: 'relative',
        zIndex: 10,
    }),

    // Footer section
    footer: (darkMode = true) => ({
        padding: '2rem 3rem',
        background: darkMode ? 'rgba(2, 6, 23, 0.98)' : 'rgba(255, 255, 255, 0.98)',
        backdropFilter: 'blur(10px)',
        borderTop: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 'auto',
        zIndex: 20,
    }),
};

// ============================================
// BACKGROUND LAYERS
// ============================================
export const BackgroundLayers = ({ darkMode = true, primaryColor, secondaryColor, showNoise = true }) => (
    <>
        {/* Base Layer */}
        <div style={{
            position: 'absolute',
            inset: 0,
            background: darkMode ? colors.navy[900] : colors.slate[50],
            zIndex: 0,
        }} />

        {/* Mesh Gradient Layer */}
        <div style={{
            position: 'absolute',
            inset: 0,
            background: gradients.meshGradient(primaryColor, secondaryColor, darkMode),
            opacity: darkMode ? 0.7 : 0.5,
            filter: 'contrast(1.1) saturate(1.2)',
            zIndex: 0,
        }} />

        {/* Texture Pattern Layer */}
        <div style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `
                repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.02) 10px, rgba(255,255,255,0.02) 11px),
                repeating-linear-gradient(-45deg, transparent, transparent 10px, rgba(0,0,0,0.03) 10px, rgba(0,0,0,0.03) 11px)
            `,
            zIndex: 0,
            mixBlendMode: 'overlay',
        }} />

        {/* Noise Layer */}
        {showNoise && (
            <div style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: noiseTexture(darkMode ? 0.12 : 0.05),
                opacity: 0.5,
                pointerEvents: 'none',
                zIndex: 0,
                mixBlendMode: darkMode ? 'overlay' : 'multiply',
            }} />
        )}

        {/* Vignette */}
        <div style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.4) 100%)',
            zIndex: 0,
            pointerEvents: 'none',
        }} />
    </>
);

// ============================================
// DECORATIVE ELEMENTS
// ============================================
export const DecorativeElements = ({ primaryColor, secondaryColor, variant = 'default' }) => (
    <>
        {/* Top-left glow */}
        <div style={{
            position: 'absolute',
            top: '-15%',
            left: '-10%',
            width: '600px',
            height: '600px',
            background: `radial-gradient(circle, ${primaryColor}50 0%, transparent 60%)`,
            filter: 'blur(80px)',
            opacity: 0.6,
            zIndex: 0,
            pointerEvents: 'none',
        }} />

        {/* Bottom-right glow */}
        <div style={{
            position: 'absolute',
            bottom: '-15%',
            right: '-10%',
            width: '700px',
            height: '700px',
            background: `radial-gradient(circle, ${secondaryColor}40 0%, transparent 60%)`,
            filter: 'blur(100px)',
            opacity: 0.6,
            zIndex: 0,
            pointerEvents: 'none',
        }} />

        {/* Diagonal lines */}
        {variant === 'lines' && (
            <div style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `
                    repeating-linear-gradient(
                        -45deg,
                        transparent,
                        transparent 80px,
                        ${primaryColor}08 80px,
                        ${primaryColor}08 82px
                    )
                `,
                zIndex: 0,
                pointerEvents: 'none',
            }} />
        )}
    </>
);

DecorativeElements.LogoWatermark = ({ color, size = 50, opacity = 0.5 }) => (
    <div style={{
        width: `${size}px`,
        height: `${size}px`,
        opacity: opacity,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: `3px solid ${color}`,
        borderRadius: '50%',
        color: color,
        fontSize: `${size * 0.4}px`,
        fontWeight: 900,
        boxShadow: `0 0 20px ${color}40`,
        fontFamily: "'Outfit', sans-serif"
    }}>
        AC
    </div>
);

// ============================================
// PODIUM STYLES (for rankings)
// ============================================
export const podiumStyles = {
    gold: {
        background: 'linear-gradient(135deg, rgba(250, 204, 21, 0.2) 0%, rgba(250, 204, 21, 0.05) 100%)',
        border: '2px solid #facc15',
        boxShadow: '0 0 30px rgba(250, 204, 21, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
    },
    silver: {
        background: 'linear-gradient(135deg, rgba(226, 232, 240, 0.15) 0%, rgba(226, 232, 240, 0.05) 100%)',
        border: '1px solid #cbd5e1',
        boxShadow: '0 0 20px rgba(226, 232, 240, 0.2)',
    },
    bronze: {
        background: 'linear-gradient(135deg, rgba(217, 119, 6, 0.15) 0%, rgba(217, 119, 6, 0.05) 100%)',
        border: '1px solid #d97706',
        boxShadow: '0 0 20px rgba(217, 119, 6, 0.2)',
    },
};

// ============================================
// RANK BADGE COMPONENT
// ============================================
export const RankBadge = ({ rank, size = 'medium' }) => {
    const sizes = {
        small: { width: '32px', height: '32px', fontSize: '1rem' },
        medium: { width: '48px', height: '48px', fontSize: '1.5rem' },
        large: { width: '64px', height: '64px', fontSize: '2rem' },
    };

    const getColor = () => {
        if (rank === 1) return { bg: colors.gold, text: '#000' };
        if (rank === 2) return { bg: colors.silver, text: '#000' };
        if (rank === 3) return { bg: colors.bronze, text: '#fff' };
        return { bg: colors.slate[500], text: '#fff' };
    };

    const colorScheme = getColor();
    const sizeConfig = sizes[size];

    return (
        <div style={{
            ...sizeConfig,
            background: `linear-gradient(135deg, ${colorScheme.bg} 0%, ${colorScheme.bg}cc 100%)`,
            color: colorScheme.text,
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 900,
            fontFamily: fonts.heading,
            boxShadow: rank <= 3 ? shadows.glowSoft(colorScheme.bg) : 'none',
        }}>
            {rank}
        </div>
    );
};

// ============================================
// LOGO DISPLAY COMPONENT
// ============================================
export const LogoDisplay = ({ src, size = 100, glow = false, glowColor = '#fbbf24' }) => (
    <div style={{
        width: `${size}px`,
        height: `${size}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        filter: glow
            ? `drop-shadow(0 0 20px ${glowColor}40) drop-shadow(0 10px 20px rgba(0,0,0,0.4))`
            : 'drop-shadow(0 10px 20px rgba(0,0,0,0.4))',
    }}>
        {src && (
            <img
                src={src}
                alt="Logo"
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain'
                }}
            />
        )}
    </div>
);

// ============================================
// STAT BAR COMPONENT
// ============================================
export const StatBar = ({ value, max, color = colors.sky[400], height = 8 }) => (
    <div style={{
        width: '100%',
        height: `${height}px`,
        background: 'rgba(255, 255, 255, 0.1)',
        borderRadius: `${height / 2}px`,
        overflow: 'hidden',
    }}>
        <div style={{
            width: `${Math.min((value / max) * 100, 100)}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${color} 0%, ${color}cc 100%)`,
            borderRadius: `${height / 2}px`,
            boxShadow: `0 0 10px ${color}60`,
            transition: 'width 0.3s ease',
        }} />
    </div>
);

// ============================================
// DIVIDER COMPONENT
// ============================================
export const Divider = ({ color = 'rgba(255,255,255,0.1)', margin = '1.5rem' }) => (
    <div style={{
        width: '100%',
        height: '1px',
        background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
        margin: `${margin} 0`,
    }} />
);

// ============================================
// HELPER FUNCTIONS
// ============================================

// Get contrasting text color
export const getContrastColor = (hexColor) => {
    if (!hexColor) return '#ffffff';
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
};

// Darken/Lighten color
export const adjustColor = (color, amount) => {
    const clamp = (val) => Math.min(255, Math.max(0, val));
    const hex = color.replace('#', '');
    const r = clamp(parseInt(hex.substr(0, 2), 16) + amount);
    const g = clamp(parseInt(hex.substr(2, 2), 16) + amount);
    const b = clamp(parseInt(hex.substr(4, 2), 16) + amount);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
};

// Calculate match day
// Calculate match day based on match completion status OR specific date
export const getMatchDay = (targetDate = null, startDate = '2026-03-01') => {
    // If a specific date is provided, calculate the match day number for that date
    if (targetDate) {
        const start = new Date(startDate);
        const target = new Date(targetDate);
        const diffTime = target - start;

        // If date is before start, it's day 1 (or pre-season)
        if (diffTime < 0) return 1;

        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const weekIndex = Math.floor(diffDays / 7) + 1;
        return weekIndex > 0 ? weekIndex : 1;
    }

    // Otherwise, calculate "Current Tournament Day" based on finished matches
    try {
        // Use dynamic import to avoid circular dependency issues
        const matchesJson = localStorage.getItem('rugby_manager_matches');

        // Fallback to time-based if no data and no target date
        if (!matchesJson) {
            const start = new Date(startDate);
            const now = new Date();
            const diffTime = now - start;
            if (diffTime < 0) return 1;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const weekIndex = Math.floor(diffDays / 7) + 1;
            return weekIndex > 0 ? weekIndex : 1;
        }

        const matches = JSON.parse(matchesJson);
        if (!matches || matches.length === 0) return 1;

        // Group matches by date
        const matchesByDate = {};
        matches.forEach(m => {
            // Normalize date strings to ensure correct grouping
            const dateKey = new Date(m.date).toDateString();
            if (!matchesByDate[dateKey]) matchesByDate[dateKey] = [];
            matchesByDate[dateKey].push(m);
        });

        // Get sorted unique dates
        const dates = Object.keys(matchesByDate).sort((a, b) => new Date(a) - new Date(b));

        // Find first day with unfinished matches
        for (let i = 0; i < dates.length; i++) {
            const date = dates[i];
            const dayMatches = matchesByDate[date];

            // A day is considered "passed" only if ALL matches are finished
            // Note: We check if there are 4 matches usually, but let's just check 'every'
            const allFinished = dayMatches.length > 0 && dayMatches.every(m => m.status === 'finished');

            if (!allFinished) {
                return i + 1; // This is the current active day (1-indexed)
            }
        }

        // If all days processed are finished, return next logical day number
        return dates.length > 0 ? dates.length + 1 : 1;

    } catch (e) {
        console.error("Error calculating match day from storage:", e);
        // Fallback
        return 1;
    }
};

// Format ordinal (French)
export const formatOrdinal = (n) => n === 1 ? 'ère' : 'ème';

export default {
    colors,
    fonts,
    gradients,
    shadows,
    noiseTexture,
    commonStyles,
    podiumStyles,
    BackgroundLayers,
    DecorativeElements,
    RankBadge,
    LogoDisplay,
    StatBar,
    Divider,
    getContrastColor,
    adjustColor,
    getMatchDay,
    formatOrdinal,
};
