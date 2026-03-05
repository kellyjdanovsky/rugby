/**
 * Export Styles System - 13 Professional Visual Styles for Rugby Tournament Exports
 * 
 * STYLES:
 * 1. HYBRID - Moderne, abstrait + typographie (recommandé)
 * 2. TYPOGRAPHIC - Identité forte sans photos
 * 3. GEOMETRIC - Formes dynamiques et mouvement
 * 4. MINIMAL - Épuré, premium, élégant
 * 5. PAPERCUT - Vagues en couches, institutionnel & moderne
 * 6. RUGBY - Style sportif premium, esprit rugby
 * 7. MINIMAL_LUXE - White & Gold, très premium
 * 8. GRADIENT_SOFT - Moderne Instagram, dégradé doux
 * 9. TYPO_IMPACT - Typographie forte, style poster agence
 * 10. GEO_FUTURISTE - Géométrique futuriste, tendance 2026
 * 11. STREET_MODERNE - Street moderne propre, urbain light
 * 12. CORPORATE_SPORT - Corporate sport, professionnel A3
 * 13. VECTEUR_STOCK - Vecteur stock illustrator, flat design rugby
 */

import React from 'react';
import { colors, fonts, shadows, adjustColor, getContrastColor } from './exportDesign';

// ============================================
// STYLE DEFINITIONS
// ============================================
export const EXPORT_STYLES = {
    HYBRID: {
        id: 'hybrid',
        name: 'Hybride Moderne',
        description: 'Abstrait + typographie moderne (RECOMMANDÉ)',
        icon: '🌟',
        impact: 4,
        modernite: 5,
        identite: 'Unique',
        usage: ['Communication officielle', 'Réseaux sociaux', 'Club structuré'],
        fonts: {
            heading: "'Poppins', 'Montserrat', sans-serif",
            body: "'Inter', 'Roboto', sans-serif",
            accent: "'Poppins', sans-serif",
        },
        colorRatio: { club: 60, secondary: 30, neutral: 10 },
    },
    TYPOGRAPHIC: {
        id: 'typographic',
        name: 'Typographique',
        description: 'Force du logo et de la typographie',
        icon: '🔤',
        impact: 3,
        modernite: 4,
        identite: 'Forte',
        usage: ['Affichage urbain', 'Communication rapide', 'Clubs sans photos'],
        fonts: {
            heading: "'Anton', 'League Spartan', sans-serif",
            body: "'Inter', 'Roboto', sans-serif",
            accent: "'Anton', sans-serif",
        },
        colorRatio: { club: 70, neutral: 30 },
    },
    GEOMETRIC: {
        id: 'geometric',
        name: 'Géométrique Dynamique',
        description: 'Formes fortes & mouvement',
        icon: '🔷',
        impact: 4,
        modernite: 4,
        identite: 'Dynamique',
        usage: ['Tournois', 'Championnats', 'Compétitions jeunes'],
        fonts: {
            heading: "'Oswald', 'Bebas Neue', sans-serif",
            body: "'Inter', 'Roboto Condensed', sans-serif",
            accent: "'Oswald', sans-serif",
        },
        colorRatio: { club: 65, accent: 25, neutral: 10 },
    },
    MINIMAL: {
        id: 'minimal',
        name: 'Minimal Premium',
        description: 'Épuré, élégant, très moderne',
        icon: '✨',
        impact: 2,
        modernite: 5,
        identite: 'Premium',
        usage: ['Écrans LED', 'Communication institutionnelle', 'Image haut de gamme'],
        fonts: {
            heading: "'Inter', 'Helvetica Neue', sans-serif",
            body: "'Inter', 'Roboto', sans-serif",
            accent: "'Inter', sans-serif",
        },
        colorRatio: { club: 30, neutral: 70 },
    },
    PAPERCUT: {
        id: 'papercut',
        name: 'Abstract Layered',
        description: 'Vagues en couches (Papercut Design)',
        icon: '🌊',
        impact: 3,
        modernite: 5,
        identite: 'Institutionnel',
        usage: ['Calendrier de matchs', 'Programme hebdomadaire', 'Communication officielle'],
        fonts: {
            heading: "'Poppins', 'Montserrat', sans-serif",
            body: "'Inter', 'Roboto', sans-serif",
            accent: "'Poppins', sans-serif",
        },
        colorRatio: { club: 50, secondary: 30, neutral: 20 },
    },
    RUGBY: {
        id: 'rugby',
        name: 'Rugby Championship',
        description: 'Style sportif premium, esprit rugby',
        icon: '🏉',
        impact: 5,
        modernite: 4,
        identite: 'Sportif',
        usage: ['Tournois officiels', 'Championnats', 'Affiches de match'],
        fonts: {
            heading: "'Montserrat', 'Impact', sans-serif",
            body: "'Inter', 'Roboto', sans-serif",
            accent: "'Bebas Neue', 'Anton', sans-serif",
        },
        colorRatio: { club: 50, accent: 35, neutral: 15 },
    },
    MINIMAL_LUXE: {
        id: 'minimal_luxe',
        name: 'Minimal Luxe',
        description: 'White & Gold — très premium, élégant',
        icon: '👑',
        impact: 3,
        modernite: 5,
        identite: 'Luxe',
        usage: ['Communication haut de gamme', 'Impression qualité', 'Sponsors premium'],
        fonts: {
            heading: "'Playfair Display', 'Georgia', serif",
            body: "'Inter', 'Helvetica Neue', sans-serif",
            accent: "'Playfair Display', serif",
        },
        colorRatio: { club: 20, neutral: 70, accent: 10 },
    },
    GRADIENT_SOFT: {
        id: 'gradient_soft',
        name: 'Gradient Soft',
        description: 'Dégradé doux, moderne Instagram',
        icon: '🌿',
        impact: 3,
        modernite: 5,
        identite: 'Jeune & Dynamique',
        usage: ['Réseaux sociaux', 'Instagram stories', 'Communication jeune'],
        fonts: {
            heading: "'Outfit', 'Poppins', sans-serif",
            body: "'Inter', 'Roboto', sans-serif",
            accent: "'Outfit', sans-serif",
        },
        colorRatio: { club: 40, secondary: 40, neutral: 20 },
    },
    TYPO_IMPACT: {
        id: 'typo_impact',
        name: 'Typo Impact',
        description: 'Typographie extra bold, style poster créatif',
        icon: '🔥',
        impact: 5,
        modernite: 5,
        identite: 'Agence Créative',
        usage: ['Affiches', 'Communication visuelle', 'Posters grand format'],
        fonts: {
            heading: "'Anton', 'Bebas Neue', sans-serif",
            body: "'Inter', 'Roboto', sans-serif",
            accent: "'Bebas Neue', 'Anton', sans-serif",
        },
        colorRatio: { club: 60, neutral: 35, accent: 5 },
    },
    GEO_FUTURISTE: {
        id: 'geo_futuriste',
        name: 'Géo Futuriste',
        description: 'Géométrique futuriste, tendance 2026',
        icon: '💎',
        impact: 4,
        modernite: 5,
        identite: 'Futuriste',
        usage: ['Events modernes', 'Communication tech', 'Design tendance'],
        fonts: {
            heading: "'Space Grotesk', 'Outfit', sans-serif",
            body: "'Inter', 'Roboto', sans-serif",
            accent: "'Space Grotesk', sans-serif",
        },
        colorRatio: { club: 45, secondary: 30, neutral: 25 },
    },
    STREET_MODERNE: {
        id: 'street_moderne',
        name: 'Street Moderne',
        description: 'Urbain propre, énergique light mode',
        icon: '🎨',
        impact: 4,
        modernite: 5,
        identite: 'Urbain',
        usage: ['Jeune public', 'Events festifs', 'Communication urbaine'],
        fonts: {
            heading: "'Permanent Marker', 'Anton', cursive",
            body: "'Inter', 'Roboto', sans-serif",
            accent: "'Permanent Marker', cursive",
        },
        colorRatio: { club: 50, accent: 30, neutral: 20 },
    },
    CORPORATE_SPORT: {
        id: 'corporate_sport',
        name: 'Corporate Sport',
        description: 'Professionnel, lisible, impression A3',
        icon: '📋',
        impact: 3,
        modernite: 4,
        identite: 'Professionnel',
        usage: ['Organisation officielle', 'Impression A3/A4', 'Documentation'],
        fonts: {
            heading: "'Montserrat', 'Arial', sans-serif",
            body: "'Inter', 'Roboto', sans-serif",
            accent: "'Montserrat', sans-serif",
        },
        colorRatio: { club: 40, neutral: 50, accent: 10 },
    },
    VECTEUR_STOCK: {
        id: 'vecteur_stock',
        name: 'Vecteur Stock',
        description: 'Style illustrator flat design, silhouettes rugby',
        icon: '✏️',
        impact: 4,
        modernite: 4,
        identite: 'Illustration',
        usage: ['Supports imprimés', 'Communication visuelle', 'Merchandising', 'Programmes officiels'],
        fonts: {
            heading: "'Outfit', 'Poppins', sans-serif",
            body: "'Inter', 'Roboto', sans-serif",
            accent: "'Caveat', 'Outfit', cursive",
        },
        colorRatio: { club: 45, secondary: 30, neutral: 25 },
    },
};

// ============================================
// BACKGROUND COMPONENTS FOR EACH STYLE
// ============================================

/**
 * HYBRID MODERN BACKGROUND
 * Vagues abstraites, formes géométriques douces, ombres légères
 */
export const HybridBackground = ({
    primaryColor,
    secondaryColor,
    tertiaryColor,
    darkMode = true,
}) => {
    const mainColor = primaryColor || '#1e40af';
    const accentColor = secondaryColor || '#60a5fa';
    const bgBase = darkMode ? colors.navy[900] : colors.slate[50];

    // Generate unique IDs for gradients to prevent collisions during export
    const wave1Id = `wave1_${Math.random().toString(36).substr(2, 9)}`;
    const wave2Id = `wave2_${Math.random().toString(36).substr(2, 9)}`;

    return (
        <>
            {/* Base */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: bgBase,
                zIndex: 0,
            }} />

            {/* Soft abstract waves */}
            <svg style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '100%',
                height: '60%',
                zIndex: 1,
            }} viewBox="0 0 1440 600" preserveAspectRatio="none" width="100%" height="60%">
                <defs>
                    <linearGradient id={wave1Id} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={mainColor} stopOpacity={darkMode ? "0.3" : "0.15"} />
                        <stop offset="100%" stopColor={accentColor} stopOpacity={darkMode ? "0.1" : "0.05"} />
                    </linearGradient>
                    <linearGradient id={wave2Id} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={accentColor} stopOpacity={darkMode ? "0.2" : "0.1"} />
                        <stop offset="100%" stopColor={mainColor} stopOpacity={darkMode ? "0.15" : "0.08"} />
                    </linearGradient>
                </defs>
                <path d="M0,300 C320,400 640,200 960,300 C1280,400 1440,250 1440,250 L1440,600 L0,600 Z" fill={`url(#${wave1Id})`} />
                <path d="M0,400 C240,350 480,450 720,380 C960,310 1200,420 1440,350 L1440,600 L0,600 Z" fill={`url(#${wave2Id})`} />
            </svg>

            {/* Floating circles */}
            <div style={{
                position: 'absolute',
                top: '10%',
                right: '15%',
                width: '300px',
                height: '300px',
                background: `radial-gradient(circle, ${mainColor}${darkMode ? '25' : '15'} 0%, transparent 70%)`,
                borderRadius: '50%',
                filter: 'blur(60px)',
                zIndex: 1,
            }} />
            <div style={{
                position: 'absolute',
                bottom: '20%',
                left: '10%',
                width: '200px',
                height: '200px',
                background: `radial-gradient(circle, ${accentColor}${darkMode ? '20' : '10'} 0%, transparent 70%)`,
                borderRadius: '50%',
                filter: 'blur(40px)',
                zIndex: 1,
            }} />

            {/* Subtle grid pattern - REMOVED for stability */}

            {/* Accent line */}
            <div style={{
                position: 'absolute',
                top: '30%',
                left: 0,
                width: '100%',
                height: '3px',
                background: `linear-gradient(90deg, transparent 0%, ${mainColor}50 30%, ${accentColor}50 70%, transparent 100%)`,
                zIndex: 3,
            }} />
        </>
    );
};

/**
 * TYPOGRAPHIC POWER BACKGROUND
 * Fond épuré, focus sur la typographie
 */
export const TypographicBackground = ({
    primaryColor,
    secondaryColor,
    darkMode = true,
    teamAName,
    teamBName,
}) => {
    const mainColor = primaryColor || '#1e40af';
    const accentColor = secondaryColor || '#60a5fa';
    const bgColor = darkMode ? colors.navy[900] : colors.slate[50];
    const textBgColor = darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';

    return (
        <>
            {/* Solid base */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: `linear-gradient(135deg, ${bgColor} 0%, ${darkenColor(bgColor, darkMode ? 10 : 5)} 100%)`,
                zIndex: 0,
            }} />

            {/* Diagonal separator */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                background: `linear-gradient(135deg, ${mainColor}${darkMode ? '15' : '10'} 0%, transparent 50%)`,
                zIndex: 1,
            }} />
            <div style={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: '100%',
                height: '100%',
                background: `linear-gradient(225deg, ${accentColor}${darkMode ? '10' : '08'} 0%, transparent 50%)`,
                zIndex: 1,
            }} />

            {/* Large watermark text */}
            {teamAName && (
                <div style={{
                    position: 'absolute',
                    top: '10%',
                    left: '-5%',
                    fontSize: '15rem',
                    fontWeight: 900,
                    color: textBgColor,
                    fontFamily: "'Anton', sans-serif",
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                    letterSpacing: '-0.05em',
                    zIndex: 1,
                    lineHeight: 0.9,
                }}>
                    {teamAName}
                </div>
            )}
            {teamBName && (
                <div style={{
                    position: 'absolute',
                    bottom: '10%',
                    right: '-5%',
                    fontSize: '12rem',
                    fontWeight: 900,
                    color: textBgColor,
                    fontFamily: "'Anton', sans-serif",
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                    letterSpacing: '-0.05em',
                    zIndex: 1,
                    lineHeight: 0.9,
                    textAlign: 'right',
                }}>
                    {teamBName}
                </div>
            )}

            {/* Central VS line */}
            <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%) rotate(-45deg)',
                width: '200%',
                height: '3px',
                background: `linear-gradient(90deg, transparent 0%, ${mainColor}60 30%, ${accentColor}60 70%, transparent 100%)`,
                zIndex: 2,
            }} />

            {/* Accent corners */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '150px',
                height: '150px',
                borderLeft: `4px solid ${mainColor}`,
                borderTop: `4px solid ${mainColor}`,
                zIndex: 3,
            }} />
            <div style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: '150px',
                height: '150px',
                borderRight: `4px solid ${accentColor}`,
                borderBottom: `4px solid ${accentColor}`,
                zIndex: 3,
            }} />
        </>
    );
};

// Helper for TypographicBackground
const darkenColor = (color, amount) => {
    if (!color || !color.startsWith('#')) return color;
    return adjustColor(color, -amount);
};

/**
 * GEOMETRIC DYNAMIC BACKGROUND
 * Triangles, diagonales, blocs puissants
 */
export const GeometricBackground = ({
    primaryColor,
    secondaryColor,
    tertiaryColor,
    darkMode = true,
}) => {
    const mainColor = primaryColor || '#1e40af';
    const accentColor = secondaryColor || '#60a5fa';
    const thirdColor = tertiaryColor || adjustColor(mainColor, -40);
    const bgBase = darkMode ? colors.navy[900] : colors.slate[50];

    // Unique IDs
    const geo1Id = `geo1_${Math.random().toString(36).substr(2, 9)}`;
    const geo2Id = `geo2_${Math.random().toString(36).substr(2, 9)}`;

    return (
        <>
            {/* Base */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: bgBase,
                zIndex: 0,
            }} />

            {/* Large diagonal blocks */}
            <svg style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 1,
            }} viewBox="0 0 1000 1000" preserveAspectRatio="none" width="100%" height="100%">
                <defs>
                    <linearGradient id={geo1Id} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={mainColor} stopOpacity={darkMode ? "0.4" : "0.2"} />
                        <stop offset="100%" stopColor={mainColor} stopOpacity={darkMode ? "0.1" : "0.05"} />
                    </linearGradient>
                    <linearGradient id={geo2Id} x1="100%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={accentColor} stopOpacity={darkMode ? "0.3" : "0.15"} />
                        <stop offset="100%" stopColor={accentColor} stopOpacity="0.05" />
                    </linearGradient>
                </defs>
                {/* Main triangle top-left */}
                <polygon points="0,0 600,0 0,500" fill={`url(#${geo1Id})`} />
                {/* Secondary triangle bottom-right */}
                <polygon points="1000,1000 400,1000 1000,500" fill={`url(#${geo2Id})`} />
                {/* Accent triangle */}
                <polygon points="0,700 300,1000 0,1000" fill={`${thirdColor}${darkMode ? '30' : '20'}`} />
                <polygon points="1000,0 1000,300 700,0" fill={`${thirdColor}${darkMode ? '20' : '10'}`} />
            </svg>

            {/* Dynamic diagonal lines - REMOVED for stability */}

            {/* Glowing shapes */}
            <div style={{
                position: 'absolute',
                top: '20%',
                left: '10%',
                width: '200px',
                height: '200px',
                background: `linear-gradient(45deg, ${mainColor}${darkMode ? '40' : '20'}, transparent)`,
                clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
                filter: 'blur(20px)',
                zIndex: 2,
            }} />
            <div style={{
                position: 'absolute',
                bottom: '15%',
                right: '15%',
                width: '180px',
                height: '180px',
                background: `linear-gradient(225deg, ${accentColor}${darkMode ? '30' : '15'}, transparent)`,
                clipPath: 'polygon(50% 100%, 100% 0%, 0% 0%)',
                filter: 'blur(15px)',
                zIndex: 2,
            }} />

            {/* Corner accents */}
            <div style={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: 0,
                height: 0,
                borderStyle: 'solid',
                borderWidth: '0 120px 120px 0',
                borderColor: `transparent ${mainColor}50 transparent transparent`,
                zIndex: 3,
            }} />
            <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: 0,
                height: 0,
                borderStyle: 'solid',
                borderWidth: '100px 0 0 100px',
                borderColor: `transparent transparent transparent ${accentColor}40`,
                zIndex: 3,
            }} />
        </>
    );
};

/**
 * MINIMAL PREMIUM BACKGROUND
 * Épuré, espace vide, très élégant
 */
export const MinimalBackground = ({
    primaryColor,
    secondaryColor,
    darkMode = true,
}) => {
    const mainColor = primaryColor || '#1e40af';
    const bgBase = darkMode ? colors.navy[900] : '#ffffff';
    const lineColor = darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)';

    return (
        <>
            {/* Pure base */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: bgBase,
                zIndex: 0,
            }} />

            {/* Very subtle gradient */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: `radial-gradient(ellipse at 50% 0%, ${mainColor}${darkMode ? '08' : '05'} 0%, transparent 50%)`,
                zIndex: 1,
            }} />

            {/* Single accent line */}
            <div style={{
                position: 'absolute',
                top: '50%',
                left: '5%',
                width: '20%',
                height: '2px',
                background: mainColor,
                zIndex: 2,
            }} />

            {/* Corner dot accent */}
            <div style={{
                position: 'absolute',
                bottom: '40px',
                right: '40px',
                width: '8px',
                height: '8px',
                background: mainColor,
                borderRadius: '50%',
                zIndex: 2,
            }} />

            {/* Minimal border frame */}
            <div style={{
                position: 'absolute',
                top: '30px',
                left: '30px',
                right: '30px',
                bottom: '30px',
                border: `1px solid ${lineColor}`,
                zIndex: 2,
                pointerEvents: 'none',
            }} />
        </>
    );
};

/**
 * PAPERCUT / ABSTRACT LAYERED BACKGROUND
 * Vagues en couches superposées, design institutionnel & moderne
 * Idéal pour calendriers, programmes, communication officielle
 */
export const PapercutBackground = ({
    primaryColor,
    secondaryColor,
    tertiaryColor,
    darkMode = true,
}) => {
    const mainColor = primaryColor || '#1e40af';
    const accentColor = secondaryColor || '#60a5fa';
    const thirdColor = tertiaryColor || adjustColor(mainColor, -40);
    const bgBase = darkMode ? colors.navy[900] : '#f8fafc';

    // Create smooth wave layers with different shades
    const waveColors = [
        { color: adjustColor(mainColor, darkMode ? -20 : 20), opacity: 0.9 },
        { color: mainColor, opacity: 0.7 },
        { color: adjustColor(mainColor, darkMode ? 30 : -10), opacity: 0.5 },
        { color: accentColor, opacity: 0.4 },
        { color: adjustColor(accentColor, darkMode ? 20 : -20), opacity: 0.25 },
    ];

    // Unique IDs
    const idSuffix = Math.random().toString(36).substr(2, 9);
    const p1 = `papercut1_${idSuffix}`;
    const p2 = `papercut2_${idSuffix}`;
    const p3 = `papercut3_${idSuffix}`;
    const p4 = `papercut4_${idSuffix}`;
    const p5 = `papercut5_${idSuffix}`;
    const topId = `topAccent_${idSuffix}`;

    return (
        <>
            {/* Base background */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: darkMode
                    ? `linear-gradient(180deg, ${colors.navy[900]} 0%, ${adjustColor(colors.navy[900], -10)} 100%)`
                    : `linear-gradient(180deg, #ffffff 0%, ${colors.slate[100]} 100%)`,
                zIndex: 0,
            }} />

            {/* Wave Layer 1 - Deepest/Bottom */}
            <svg style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '100%',
                height: '70%',
                zIndex: 1,
            }} viewBox="0 0 1440 600" preserveAspectRatio="none" width="100%" height="70%">
                <defs>
                    <linearGradient id={p1} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={waveColors[0].color} stopOpacity={waveColors[0].opacity} />
                        <stop offset="100%" stopColor={adjustColor(waveColors[0].color, -30)} stopOpacity={waveColors[0].opacity - 0.1} />
                    </linearGradient>
                </defs>
                <path
                    d="M0,100 C240,180 480,50 720,120 C960,190 1200,80 1440,140 L1440,600 L0,600 Z"
                    fill={`url(#${p1})`}
                />
            </svg>

            {/* Wave Layer 2 */}
            <svg style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '100%',
                height: '55%',
                zIndex: 2,
            }} viewBox="0 0 1440 500" preserveAspectRatio="none" width="100%" height="55%">
                <defs>
                    <linearGradient id={p2} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={waveColors[1].color} stopOpacity={waveColors[1].opacity} />
                        <stop offset="100%" stopColor={adjustColor(waveColors[1].color, -20)} stopOpacity={waveColors[1].opacity - 0.1} />
                    </linearGradient>
                </defs>
                <path
                    d="M0,150 C180,80 360,200 540,130 C720,60 900,180 1080,110 C1260,40 1350,160 1440,100 L1440,500 L0,500 Z"
                    fill={`url(#${p2})`}
                />
            </svg>

            {/* Wave Layer 3 */}
            <svg style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '100%',
                height: '42%',
                zIndex: 3,
            }} viewBox="0 0 1440 400" preserveAspectRatio="none" width="100%" height="42%">
                <defs>
                    <linearGradient id={p3} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={waveColors[2].color} stopOpacity={waveColors[2].opacity} />
                        <stop offset="100%" stopColor={adjustColor(waveColors[2].color, -15)} stopOpacity={waveColors[2].opacity} />
                    </linearGradient>
                </defs>
                <path
                    d="M0,80 C300,150 600,30 900,100 C1200,170 1350,60 1440,120 L1440,400 L0,400 Z"
                    fill={`url(#${p3})`}
                />
            </svg>

            {/* Wave Layer 4 */}
            <svg style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '100%',
                height: '30%',
                zIndex: 4,
            }} viewBox="0 0 1440 300" preserveAspectRatio="none" width="100%" height="30%">
                <defs>
                    <linearGradient id={p4} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={waveColors[3].color} stopOpacity={waveColors[3].opacity} />
                        <stop offset="100%" stopColor={adjustColor(waveColors[3].color, -10)} stopOpacity={waveColors[3].opacity} />
                    </linearGradient>
                </defs>
                <path
                    d="M0,120 C200,60 400,140 600,80 C800,20 1000,100 1200,60 C1320,35 1380,90 1440,70 L1440,300 L0,300 Z"
                    fill={`url(#${p4})`}
                />
            </svg>

            {/* Wave Layer 5 - Topmost/Foreground */}
            <svg style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '100%',
                height: '18%',
                zIndex: 5,
            }} viewBox="0 0 1440 180" preserveAspectRatio="none" width="100%" height="18%">
                <defs>
                    <linearGradient id={p5} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={waveColors[4].color} stopOpacity={waveColors[4].opacity} />
                        <stop offset="100%" stopColor={adjustColor(waveColors[4].color, -5)} stopOpacity={waveColors[4].opacity + 0.1} />
                    </linearGradient>
                </defs>
                <path
                    d="M0,60 C240,100 480,30 720,70 C960,110 1200,40 1440,80 L1440,180 L0,180 Z"
                    fill={`url(#${p5})`}
                />
            </svg>

            {/* Subtle top accent - curved header area */}
            <svg style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '25%',
                zIndex: 1,
            }} viewBox="0 0 1440 250" preserveAspectRatio="none" width="100%" height="25%">
                <defs>
                    <linearGradient id={topId} x1="0%" y1="100%" x2="0%" y2="0%">
                        <stop offset="0%" stopColor={mainColor} stopOpacity="0" />
                        <stop offset="100%" stopColor={mainColor} stopOpacity={darkMode ? "0.15" : "0.08"} />
                    </linearGradient>
                </defs>
                <path
                    d="M0,0 L1440,0 L1440,200 C1200,250 960,180 720,220 C480,260 240,190 0,230 Z"
                    fill={`url(#${topId})`}
                />
            </svg>

            {/* Floating accent circles for depth */}
            <div style={{
                position: 'absolute',
                top: '15%',
                right: '10%',
                width: '150px',
                height: '150px',
                background: `radial-gradient(circle, ${accentColor}${darkMode ? '15' : '10'} 0%, transparent 70%)`,
                borderRadius: '50%',
                filter: 'blur(30px)',
                zIndex: 1,
            }} />
            <div style={{
                position: 'absolute',
                top: '25%',
                left: '8%',
                width: '100px',
                height: '100px',
                background: `radial-gradient(circle, ${mainColor}${darkMode ? '12' : '08'} 0%, transparent 70%)`,
                borderRadius: '50%',
                filter: 'blur(20px)',
                zIndex: 1,
            }} />

            {/* Subtle grain texture for premium feel */}
            <div style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: 'none',
                backgroundColor: 'transparent',
                zIndex: 6,
                pointerEvents: 'none',
            }} />
        </>
    );
};

/**
 * RUGBY CHAMPIONSHIP BACKGROUND
 * Style sportif premium avec éléments de terrain de rugby
 * Parfait pour les affiches de match et classements officiels
 */
export const RugbyBackground = ({
    primaryColor,
    secondaryColor,
    tertiaryColor,
    darkMode = true,
}) => {
    const mainColor = primaryColor || '#1F8A70';
    const accentColor = secondaryColor || '#fbbf24';
    const thirdColor = tertiaryColor || '#dc2626';

    // Rugby field green shades
    const fieldGreen = darkMode ? '#0d4a2b' : '#16a34a';
    const fieldGreenLight = darkMode ? '#166534' : '#22c55e';
    const fieldGreenDark = darkMode ? '#052e19' : '#15803d';

    const bgBase = darkMode ? '#0a1929' : '#f8fafc';

    // Unique IDs
    const stripe1Id = `rugbyStripe1_${Math.random().toString(36).substr(2, 9)}`;
    const stripe2Id = `rugbyStripe2_${Math.random().toString(36).substr(2, 9)}`;

    return (
        <>
            {/* Base gradient - Stadium atmosphere */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: darkMode
                    ? `linear-gradient(180deg, ${bgBase} 0%, ${fieldGreenDark} 100%)`
                    : `linear-gradient(180deg, #ffffff 0%, ${fieldGreenLight}30 100%)`,
                zIndex: 0,
            }} />

            {/* Stadium lights effect */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: '120%',
                height: '50%',
                background: darkMode
                    ? `radial-gradient(ellipse at center top, ${accentColor}15 0%, transparent 60%)`
                    : `radial-gradient(ellipse at center top, ${accentColor}10 0%, transparent 50%)`,
                zIndex: 1,
            }} />

            {/* Dynamic diagonal stripes - Team colors */}
            <svg style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 2,
            }} viewBox="0 0 1000 1000" preserveAspectRatio="none" width="100%" height="100%">
                <defs>
                    <linearGradient id={stripe1Id} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={mainColor} stopOpacity={darkMode ? "0.25" : "0.15"} />
                        <stop offset="100%" stopColor={mainColor} stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id={stripe2Id} x1="100%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={accentColor} stopOpacity={darkMode ? "0.2" : "0.12"} />
                        <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
                    </linearGradient>
                </defs>
                {/* Left diagonal stripe */}
                <polygon points="0,0 400,0 0,600" fill={`url(#${stripe1Id})`} />
                {/* Right diagonal stripe */}
                <polygon points="1000,400 1000,1000 600,1000" fill={`url(#${stripe2Id})`} />
            </svg>

            {/* Rugby field lines overlay */}
            <svg style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '100%',
                height: '40%',
                zIndex: 3,
                opacity: darkMode ? 0.3 : 0.2,
            }} viewBox="0 0 1000 400" preserveAspectRatio="none">
                {/* Field base */}
                <rect x="0" y="0" width="1000" height="400" fill={fieldGreen} fillOpacity="0.3" />
                {/* Field lines */}
                <line x1="0" y1="50" x2="1000" y2="50" stroke="#fff" strokeWidth="2" strokeOpacity="0.4" />
                <line x1="0" y1="150" x2="1000" y2="150" stroke="#fff" strokeWidth="2" strokeOpacity="0.4" />
                <line x1="0" y1="250" x2="1000" y2="250" stroke="#fff" strokeWidth="2" strokeOpacity="0.4" />
                <line x1="0" y1="350" x2="1000" y2="350" stroke="#fff" strokeWidth="2" strokeOpacity="0.4" />
                {/* Try line markers */}
                <line x1="100" y1="0" x2="100" y2="400" stroke="#fff" strokeWidth="3" strokeOpacity="0.5" />
                <line x1="900" y1="0" x2="900" y2="400" stroke="#fff" strokeWidth="3" strokeOpacity="0.5" />
                {/* Center line */}
                <line x1="500" y1="0" x2="500" y2="400" stroke="#fff" strokeWidth="4" strokeOpacity="0.6" />
                {/* Center circle hint */}
                <circle cx="500" cy="200" r="80" fill="none" stroke="#fff" strokeWidth="2" strokeOpacity="0.4" />
            </svg>

            {/* Goal posts silhouette */}
            <svg style={{
                position: 'absolute',
                bottom: '5%',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '200px',
                height: '150px',
                zIndex: 4,
                opacity: darkMode ? 0.15 : 0.1,
            }} viewBox="0 0 200 150">
                {/* Posts */}
                <rect x="85" y="0" width="6" height="150" fill="#fff" />
                <rect x="109" y="0" width="6" height="150" fill="#fff" />
                {/* Crossbar */}
                <rect x="70" y="40" width="60" height="5" fill="#fff" />
            </svg>

            {/* Accent corner badges */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '120px',
                height: '120px',
                background: `linear-gradient(135deg, ${mainColor}60 0%, transparent 70%)`,
                zIndex: 5,
            }} />
            <div style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: '120px',
                height: '120px',
                background: `linear-gradient(315deg, ${accentColor}40 0%, transparent 70%)`,
                zIndex: 5,
            }} />

            {/* Championship badge circle */}
            <div style={{
                position: 'absolute',
                top: '15%',
                right: '8%',
                width: '100px',
                height: '100px',
                border: `3px solid ${accentColor}40`,
                borderRadius: '50%',
                zIndex: 5,
            }}>
                <div style={{
                    position: 'absolute',
                    inset: '10px',
                    border: `2px solid ${accentColor}25`,
                    borderRadius: '50%',
                }} />
            </div>

            {/* Floating particles / grass effect */}
            <div style={{
                position: 'absolute',
                top: '30%',
                left: '15%',
                width: '8px',
                height: '8px',
                background: fieldGreenLight,
                borderRadius: '50%',
                filter: 'blur(4px)',
                opacity: 0.6,
                zIndex: 5,
            }} />
            <div style={{
                position: 'absolute',
                top: '60%',
                right: '20%',
                width: '6px',
                height: '6px',
                background: accentColor,
                borderRadius: '50%',
                filter: 'blur(3px)',
                opacity: 0.5,
                zIndex: 5,
            }} />
            <div style={{
                position: 'absolute',
                bottom: '25%',
                left: '25%',
                width: '10px',
                height: '10px',
                background: mainColor,
                borderRadius: '50%',
                filter: 'blur(5px)',
                opacity: 0.4,
                zIndex: 5,
            }} />
        </>
    );
};


/**
 * MINIMAL LUXE BACKGROUND - White & Gold
 * Fond blanc cassé, accents or, lignes fines, ultra premium
 */
export const MinimalLuxeBackground = ({
    primaryColor,
    secondaryColor,
    darkMode = true,
}) => {
    const goldColor = '#c9a84c';
    const goldLight = '#e8d48b';
    const bgBase = darkMode ? '#1a1a1a' : '#faf8f5';
    const lineColor = darkMode ? 'rgba(201,168,76,0.15)' : 'rgba(201,168,76,0.12)';
    const idSuffix = Math.random().toString(36).substr(2, 9);

    return (
        <>
            {/* Cream/dark base */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: bgBase,
                zIndex: 0,
            }} />

            {/* Very subtle warm radial */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: darkMode
                    ? `radial-gradient(ellipse at 50% 30%, rgba(201,168,76,0.06) 0%, transparent 60%)`
                    : `radial-gradient(ellipse at 50% 30%, rgba(201,168,76,0.04) 0%, transparent 60%)`,
                zIndex: 1,
            }} />

            {/* Thin gold horizontal line - center */}
            <div style={{
                position: 'absolute',
                top: '45%',
                left: '10%',
                width: '80%',
                height: '1px',
                background: `linear-gradient(90deg, transparent 0%, ${goldColor}60 20%, ${goldColor}80 50%, ${goldColor}60 80%, transparent 100%)`,
                zIndex: 2,
            }} />

            {/* Corner gold frame - top left */}
            <svg style={{
                position: 'absolute',
                top: '30px',
                left: '30px',
                width: '120px',
                height: '120px',
                zIndex: 2,
            }} viewBox="0 0 120 120">
                <line x1="0" y1="0" x2="120" y2="0" stroke={goldColor} strokeWidth="1.5" strokeOpacity="0.4" />
                <line x1="0" y1="0" x2="0" y2="120" stroke={goldColor} strokeWidth="1.5" strokeOpacity="0.4" />
            </svg>

            {/* Corner gold frame - bottom right */}
            <svg style={{
                position: 'absolute',
                bottom: '30px',
                right: '30px',
                width: '120px',
                height: '120px',
                zIndex: 2,
            }} viewBox="0 0 120 120">
                <line x1="0" y1="120" x2="120" y2="120" stroke={goldColor} strokeWidth="1.5" strokeOpacity="0.4" />
                <line x1="120" y1="0" x2="120" y2="120" stroke={goldColor} strokeWidth="1.5" strokeOpacity="0.4" />
            </svg>

            {/* Gold dot accents */}
            <div style={{
                position: 'absolute',
                top: '30px',
                right: '30px',
                width: '6px',
                height: '6px',
                background: goldColor,
                borderRadius: '50%',
                opacity: 0.5,
                zIndex: 2,
            }} />
            <div style={{
                position: 'absolute',
                bottom: '30px',
                left: '30px',
                width: '6px',
                height: '6px',
                background: goldColor,
                borderRadius: '50%',
                opacity: 0.5,
                zIndex: 2,
            }} />

            {/* Minimal rugby ball outline - bottom center */}
            <svg style={{
                position: 'absolute',
                bottom: '60px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '60px',
                height: '40px',
                zIndex: 2,
                opacity: darkMode ? 0.15 : 0.1,
            }} viewBox="0 0 60 40">
                <ellipse cx="30" cy="20" rx="28" ry="16" fill="none" stroke={goldColor} strokeWidth="1.5" />
                <line x1="30" y1="4" x2="30" y2="36" stroke={goldColor} strokeWidth="0.8" />
            </svg>
        </>
    );
};

/**
 * GRADIENT SOFT BACKGROUND - Instagram Modern
 * Dégradé très doux blanc → vert pâle → jaune léger, cartes blanches
 */
export const GradientSoftBackground = ({
    primaryColor,
    secondaryColor,
    darkMode = true,
}) => {
    const mainColor = primaryColor || '#22c55e';
    const accentColor = secondaryColor || '#fbbf24';
    const greenPale = darkMode ? '#0a2e1a' : '#ecfdf5';
    const yellowPale = darkMode ? '#1a1a0a' : '#fefce8';
    const idSuffix = Math.random().toString(36).substr(2, 9);
    const gradId = `gradSoft_${idSuffix}`;

    return (
        <>
            {/* Soft gradient base */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: darkMode
                    ? `linear-gradient(160deg, #0f172a 0%, ${greenPale} 50%, #1a1608 100%)`
                    : `linear-gradient(160deg, #ffffff 0%, ${greenPale} 50%, ${yellowPale} 100%)`,
                zIndex: 0,
            }} />

            {/* Soft colored blobs */}
            <div style={{
                position: 'absolute',
                top: '10%',
                right: '5%',
                width: '400px',
                height: '400px',
                background: `radial-gradient(circle, ${mainColor}${darkMode ? '12' : '08'} 0%, transparent 70%)`,
                borderRadius: '50%',
                filter: 'blur(60px)',
                zIndex: 1,
            }} />
            <div style={{
                position: 'absolute',
                bottom: '15%',
                left: '10%',
                width: '350px',
                height: '350px',
                background: `radial-gradient(circle, ${accentColor}${darkMode ? '10' : '06'} 0%, transparent 70%)`,
                borderRadius: '50%',
                filter: 'blur(50px)',
                zIndex: 1,
            }} />

            {/* Silhouette joueur flat design */}
            <svg style={{
                position: 'absolute',
                bottom: '5%',
                right: '8%',
                width: '180px',
                height: '220px',
                zIndex: 2,
                opacity: darkMode ? 0.08 : 0.05,
            }} viewBox="0 0 180 220">
                {/* Simple rugby player silhouette */}
                <ellipse cx="90" cy="30" rx="22" ry="26" fill={mainColor} />
                <path d="M60,65 Q90,55 120,65 L130,140 Q90,150 50,140 Z" fill={mainColor} />
                <rect x="55" y="140" width="30" height="70" rx="8" fill={mainColor} />
                <rect x="95" y="140" width="30" height="70" rx="8" fill={mainColor} />
                {/* Ball */}
                <ellipse cx="145" cy="90" rx="18" ry="12" fill={accentColor} transform="rotate(-30, 145, 90)" />
            </svg>

            {/* Soft rounded decorative shapes */}
            <div style={{
                position: 'absolute',
                top: '20%',
                left: '5%',
                width: '80px',
                height: '80px',
                borderRadius: '24px',
                border: `2px solid ${mainColor}${darkMode ? '15' : '10'}`,
                transform: 'rotate(15deg)',
                zIndex: 2,
            }} />
            <div style={{
                position: 'absolute',
                top: '60%',
                right: '12%',
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                border: `2px solid ${accentColor}${darkMode ? '15' : '10'}`,
                zIndex: 2,
            }} />
        </>
    );
};

/**
 * TYPO IMPACT BACKGROUND - Strong Typography Poster
 * Fond blanc pur, typographie énorme en superposition
 */
export const TypoImpactBackground = ({
    primaryColor,
    secondaryColor,
    darkMode = true,
    teamAName,
}) => {
    const mainColor = primaryColor || '#1e40af';
    const bgBase = darkMode ? '#0a0a0a' : '#ffffff';
    const textOverlay = darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';
    const textOverlay2 = darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)';

    return (
        <>
            {/* Pure white/black base */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: bgBase,
                zIndex: 0,
            }} />

            {/* Giant "25" outline text */}
            <div style={{
                position: 'absolute',
                top: '5%',
                right: '-5%',
                fontSize: '40rem',
                fontWeight: 900,
                fontFamily: "'Anton', 'Bebas Neue', sans-serif",
                color: 'transparent',
                WebkitTextStroke: darkMode ? `3px rgba(255,255,255,0.04)` : `3px rgba(0,0,0,0.04)`,
                zIndex: 1,
                lineHeight: 0.8,
                userSelect: 'none',
                pointerEvents: 'none',
            }}>
                25
            </div>

            {/* Club name huge overlay */}
            <div style={{
                position: 'absolute',
                top: '35%',
                left: '-3%',
                fontSize: '12rem',
                fontWeight: 900,
                fontFamily: "'Anton', sans-serif",
                color: textOverlay,
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                letterSpacing: '-0.05em',
                zIndex: 1,
                lineHeight: 0.85,
                userSelect: 'none',
                pointerEvents: 'none',
            }}>
                ANTSIRABE
            </div>

            {/* "RUGBY CLUB" outline */}
            <div style={{
                position: 'absolute',
                bottom: '15%',
                left: '5%',
                fontSize: '8rem',
                fontWeight: 900,
                fontFamily: "'Anton', sans-serif",
                color: 'transparent',
                WebkitTextStroke: darkMode ? `2px rgba(255,255,255,0.03)` : `2px rgba(0,0,0,0.03)`,
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                letterSpacing: '0.1em',
                zIndex: 1,
                userSelect: 'none',
                pointerEvents: 'none',
            }}>
                RUGBY CLUB
            </div>

            {/* Accent color strip */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: '8%',
                width: '4px',
                height: '100%',
                background: `linear-gradient(180deg, transparent 0%, ${mainColor}60 30%, ${mainColor}60 70%, transparent 100%)`,
                zIndex: 2,
            }} />
        </>
    );
};

/**
 * GEO FUTURISTE BACKGROUND - Geometric Futuristic 2026
 * Cercles coupés, lignes diagonales fines, dégradés subtils
 */
export const GeoFuturisteBackground = ({
    primaryColor,
    secondaryColor,
    darkMode = true,
}) => {
    const mainColor = primaryColor || '#22c55e';
    const accentColor = secondaryColor || '#06b6d4';
    const bgBase = darkMode ? '#0a0f1a' : '#ffffff';
    const idSuffix = Math.random().toString(36).substr(2, 9);
    const gfGrad1 = `gf1_${idSuffix}`;
    const gfGrad2 = `gf2_${idSuffix}`;

    return (
        <>
            {/* Base */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: bgBase,
                zIndex: 0,
            }} />

            {/* Geometric shapes SVG */}
            <svg style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 1,
            }} viewBox="0 0 1000 1000" preserveAspectRatio="none" width="100%" height="100%">
                <defs>
                    <linearGradient id={gfGrad1} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={mainColor} stopOpacity={darkMode ? "0.15" : "0.08"} />
                        <stop offset="100%" stopColor={mainColor} stopOpacity="0.02" />
                    </linearGradient>
                    <linearGradient id={gfGrad2} x1="100%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={accentColor} stopOpacity={darkMode ? "0.12" : "0.06"} />
                        <stop offset="100%" stopColor={accentColor} stopOpacity="0.01" />
                    </linearGradient>
                </defs>

                {/* Large clipped circle - top right */}
                <clipPath id={`clip1_${idSuffix}`}>
                    <rect x="500" y="0" width="500" height="500" />
                </clipPath>
                <circle cx="700" cy="200" r="300" fill={`url(#${gfGrad1})`} clipPath={`url(#clip1_${idSuffix})`} />

                {/* Half circle - bottom left */}
                <clipPath id={`clip2_${idSuffix}`}>
                    <rect x="0" y="500" width="400" height="500" />
                </clipPath>
                <circle cx="200" cy="800" r="250" fill={`url(#${gfGrad2})`} clipPath={`url(#clip2_${idSuffix})`} />

                {/* Fine diagonal lines */}
                <line x1="200" y1="0" x2="1000" y2="800" stroke={mainColor} strokeWidth="0.8" strokeOpacity={darkMode ? "0.12" : "0.06"} />
                <line x1="0" y1="200" x2="800" y2="1000" stroke={mainColor} strokeWidth="0.8" strokeOpacity={darkMode ? "0.08" : "0.04"} />
                <line x1="400" y1="0" x2="1000" y2="600" stroke={accentColor} strokeWidth="0.5" strokeOpacity={darkMode ? "0.1" : "0.05"} />

                {/* Small geometric accents */}
                <rect x="50" y="150" width="60" height="60" fill="none" stroke={mainColor} strokeWidth="1" strokeOpacity={darkMode ? "0.15" : "0.08"} transform="rotate(45, 80, 180)" />
                <circle cx="900" cy="700" r="40" fill="none" stroke={accentColor} strokeWidth="1" strokeOpacity={darkMode ? "0.12" : "0.06"} />
                <polygon points="850,100 880,160 820,160" fill="none" stroke={mainColor} strokeWidth="1" strokeOpacity={darkMode ? "0.1" : "0.05"} />
            </svg>

            {/* Transparent gradient overlay */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: darkMode
                    ? `linear-gradient(135deg, rgba(34,197,94,0.03) 0%, transparent 40%, rgba(6,182,212,0.02) 100%)`
                    : `linear-gradient(135deg, rgba(34,197,94,0.02) 0%, transparent 40%, rgba(6,182,212,0.015) 100%)`,
                zIndex: 2,
            }} />

            {/* Subtle dot grid */}
            <svg style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 1,
                opacity: darkMode ? 0.06 : 0.04,
            }} viewBox="0 0 100 100" preserveAspectRatio="none">
                {[20, 40, 60, 80].map(x =>
                    [20, 40, 60, 80].map(y =>
                        <circle key={`${x}_${y}`} cx={x} cy={y} r="0.5" fill={mainColor} />
                    )
                )}
            </svg>
        </>
    );
};

/**
 * STREET MODERNE PROPRE BACKGROUND - Clean Urban
 * Fond blanc texturé léger, splash contrôlé, brush propre
 */
export const StreetModerneBackground = ({
    primaryColor,
    secondaryColor,
    darkMode = true,
}) => {
    const mainColor = primaryColor || '#22c55e';
    const accentColor = secondaryColor || '#fbbf24';
    const bgBase = darkMode ? '#111111' : '#f9f9f7';
    const idSuffix = Math.random().toString(36).substr(2, 9);

    return (
        <>
            {/* Textured base */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: bgBase,
                zIndex: 0,
            }} />

            {/* Subtle canvas texture pattern via SVG */}
            <svg style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                zIndex: 1,
                opacity: darkMode ? 0.08 : 0.05,
            }} width="100%" height="100%">
                <defs>
                    <pattern id={`texture_${idSuffix}`} x="0" y="0" width="4" height="4" patternUnits="userSpaceOnUse">
                        <rect x="0" y="0" width="1" height="1" fill={darkMode ? '#fff' : '#000'} opacity="0.3" />
                        <rect x="2" y="2" width="1" height="1" fill={darkMode ? '#fff' : '#000'} opacity="0.2" />
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill={`url(#texture_${idSuffix})`} />
            </svg>

            {/* Controlled spray splash - green */}
            <svg style={{
                position: 'absolute',
                top: '5%',
                right: '5%',
                width: '300px',
                height: '300px',
                zIndex: 2,
                opacity: darkMode ? 0.12 : 0.07,
            }} viewBox="0 0 300 300">
                <circle cx="150" cy="130" r="80" fill={mainColor} opacity="0.3" />
                <circle cx="180" cy="160" r="50" fill={mainColor} opacity="0.2" />
                <circle cx="120" cy="170" r="35" fill={mainColor} opacity="0.25" />
                {/* Spray dots */}
                {[
                    [100, 100, 4], [200, 90, 3], [250, 150, 5], [80, 180, 3],
                    [220, 200, 4], [130, 80, 3], [170, 220, 4], [90, 140, 2],
                    [240, 120, 3], [160, 250, 3], [60, 200, 2], [190, 60, 3],
                ].map(([cx, cy, r], i) =>
                    <circle key={i} cx={cx} cy={cy} r={r} fill={mainColor} opacity={0.15 + Math.random() * 0.15} />
                )}
            </svg>

            {/* Controlled splash - accent */}
            <svg style={{
                position: 'absolute',
                bottom: '10%',
                left: '8%',
                width: '200px',
                height: '200px',
                zIndex: 2,
                opacity: darkMode ? 0.1 : 0.06,
            }} viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="50" fill={accentColor} opacity="0.25" />
                <circle cx="80" cy="120" r="30" fill={accentColor} opacity="0.2" />
                {[
                    [60, 70, 3], [140, 60, 4], [150, 140, 3], [50, 150, 3],
                    [130, 170, 2], [70, 40, 3], [160, 100, 2],
                ].map(([cx, cy, r], i) =>
                    <circle key={i} cx={cx} cy={cy} r={r} fill={accentColor} opacity={0.12 + Math.random() * 0.12} />
                )}
            </svg>

            {/* Diagonal energy lines */}
            <div style={{
                position: 'absolute',
                top: '30%',
                left: 0,
                width: '100%',
                height: '2px',
                background: `linear-gradient(90deg, transparent 0%, ${mainColor}30 20%, ${mainColor}50 50%, ${mainColor}30 80%, transparent 100%)`,
                transform: 'rotate(-2deg)',
                zIndex: 3,
            }} />
            <div style={{
                position: 'absolute',
                top: '31%',
                left: 0,
                width: '60%',
                height: '1px',
                background: `linear-gradient(90deg, transparent 0%, ${accentColor}25 30%, ${accentColor}40 50%, transparent 100%)`,
                transform: 'rotate(-2deg)',
                zIndex: 3,
            }} />
        </>
    );
};

/**
 * CORPORATE SPORT BACKGROUND - Professional A3
 * Fond blanc, bande verte verticale, style tableau moderne
 */
export const CorporateSportBackground = ({
    primaryColor,
    secondaryColor,
    darkMode = true,
}) => {
    const mainColor = primaryColor || '#166534';
    const accentColor = secondaryColor || '#fbbf24';
    const bgBase = darkMode ? '#0f172a' : '#ffffff';

    return (
        <>
            {/* Clean white/dark base */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: bgBase,
                zIndex: 0,
            }} />

            {/* Vertical green stripe - left */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '60px',
                height: '100%',
                background: darkMode
                    ? `linear-gradient(180deg, ${mainColor} 0%, ${adjustColor(mainColor, -20)} 100%)`
                    : `linear-gradient(180deg, ${mainColor} 0%, ${adjustColor(mainColor, 15)} 100%)`,
                zIndex: 2,
            }} />

            {/* Thin accent line next to stripe */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: '60px',
                width: '3px',
                height: '100%',
                background: accentColor,
                zIndex: 2,
            }} />

            {/* Subtle horizontal grid lines */}
            {[20, 40, 60, 80].map(pct => (
                <div key={pct} style={{
                    position: 'absolute',
                    top: `${pct}%`,
                    left: '80px',
                    width: 'calc(100% - 100px)',
                    height: '1px',
                    background: darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
                    zIndex: 1,
                }} />
            ))}

            {/* Top bar accent */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '4px',
                background: `linear-gradient(90deg, ${mainColor} 0%, ${mainColor} 60px, ${accentColor} 60px, ${accentColor} 63px, transparent 63px)`,
                zIndex: 3,
            }} />

            {/* Bottom bar */}
            <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '100%',
                height: '4px',
                background: `linear-gradient(90deg, ${mainColor} 0%, ${mainColor} 60px, ${accentColor} 60px, ${accentColor} 63px, ${darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} 63px)`,
                zIndex: 3,
            }} />

            {/* "Rugby is My Life" watermark */}
            <div style={{
                position: 'absolute',
                bottom: '30px',
                right: '30px',
                fontFamily: "'Inter', sans-serif",
                fontSize: '1rem',
                fontStyle: 'italic',
                fontWeight: 300,
                color: darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
                letterSpacing: '0.1em',
                zIndex: 2,
                userSelect: 'none',
                pointerEvents: 'none',
            }}>
                Rugby is My Life
            </div>

            {/* Subtle corner logo area */}
            <div style={{
                position: 'absolute',
                top: '15px',
                left: '15px',
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.9)',
                zIndex: 3,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}>
                <div style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    background: mainColor,
                }} />
            </div>
        </>
    );
};

/**
 * VECTEUR STOCK ILLUSTRATOR BACKGROUND
 * Flat design rugby silhouettes, courbes dynamiques, mesh gradient,
 * long shadows, formes arrondies, grain léger
 */
export const VecteurStockBackground = ({ primaryColor = '#166534', secondaryColor = '#f59e0b', darkMode = true, width = '100%', height = '100%' }) => {
    const mainColor = primaryColor || '#166534';
    const accentColor = secondaryColor || '#f59e0b';
    const bgBase = darkMode ? '#1e293b' : '#f8fafc';
    const bgSecondary = darkMode ? '#0f172a' : '#e2e8f0';
    const textMuted = darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)';

    return (
        <>
            {/* Base with subtle mesh gradient */}
            <div style={{
                position: 'absolute',
                inset: 0,
                background: `
                    radial-gradient(ellipse at 20% 30%, ${mainColor}18 0%, transparent 55%),
                    radial-gradient(ellipse at 80% 70%, ${accentColor}12 0%, transparent 50%),
                    radial-gradient(ellipse at 50% 50%, ${darkMode ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)'} 0%, transparent 70%),
                    ${bgBase}
                `,
            }} />

            {/* Dynamic curved lines — sweeping arcs */}
            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 1 }} viewBox="0 0 1200 1600" preserveAspectRatio="none">
                {/* Main sweeping curve */}
                <path
                    d="M -50 400 Q 300 200 600 500 T 1250 350"
                    fill="none"
                    stroke={mainColor}
                    strokeWidth="3"
                    opacity="0.15"
                />
                {/* Secondary curve */}
                <path
                    d="M -50 600 Q 400 350 700 650 T 1250 550"
                    fill="none"
                    stroke={accentColor}
                    strokeWidth="2"
                    opacity="0.12"
                />
                {/* Third subtle curve */}
                <path
                    d="M -50 900 Q 250 700 500 950 T 1250 800"
                    fill="none"
                    stroke={mainColor}
                    strokeWidth="2"
                    opacity="0.08"
                />
                {/* Bottom sweep */}
                <path
                    d="M -50 1200 Q 350 1050 650 1250 T 1250 1100"
                    fill="none"
                    stroke={accentColor}
                    strokeWidth="2.5"
                    opacity="0.1"
                />
            </svg>

            {/* Rounded geometric shapes with long shadows */}
            {/* Large circle top-right */}
            <div style={{
                position: 'absolute',
                top: '-60px',
                right: '-40px',
                width: '280px',
                height: '280px',
                borderRadius: '50%',
                background: `${mainColor}12`,
                border: `2px solid ${mainColor}15`,
                zIndex: 1,
            }} />
            {/* Shadow of the circle — long shadow effect */}
            <div style={{
                position: 'absolute',
                top: '-45px',
                right: '-55px',
                width: '280px',
                height: '280px',
                borderRadius: '50%',
                background: `${mainColor}06`,
                zIndex: 0,
            }} />

            {/* Medium rounded rectangle bottom-left */}
            <div style={{
                position: 'absolute',
                bottom: '120px',
                left: '-30px',
                width: '200px',
                height: '140px',
                borderRadius: '30px',
                background: `${accentColor}10`,
                border: `2px solid ${accentColor}12`,
                transform: 'rotate(-12deg)',
                zIndex: 1,
            }} />
            {/* Long shadow for rounded rect */}
            <div style={{
                position: 'absolute',
                bottom: '105px',
                left: '-15px',
                width: '200px',
                height: '140px',
                borderRadius: '30px',
                background: `${accentColor}05`,
                transform: 'rotate(-12deg)',
                zIndex: 0,
            }} />

            {/* Small circle mid-left */}
            <div style={{
                position: 'absolute',
                top: '45%',
                left: '8%',
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                border: `2px solid ${mainColor}12`,
                zIndex: 1,
            }} />

            {/* Small rounded square top-left */}
            <div style={{
                position: 'absolute',
                top: '15%',
                left: '5%',
                width: '50px',
                height: '50px',
                borderRadius: '12px',
                background: `${accentColor}08`,
                border: `1.5px solid ${accentColor}10`,
                transform: 'rotate(25deg)',
                zIndex: 1,
            }} />

            {/* Rugby ball silhouette — flat design minimal */}
            <svg style={{ position: 'absolute', bottom: '40px', right: '50px', width: '120px', height: '80px', zIndex: 2, opacity: 0.06 }} viewBox="0 0 120 80">
                <ellipse cx="60" cy="40" rx="55" ry="35" fill={mainColor} />
                {/* Seam lines */}
                <line x1="60" y1="5" x2="60" y2="75" stroke={darkMode ? '#fff' : bgBase} strokeWidth="2" opacity="0.4" />
                <path d="M 30 15 Q 60 35 90 15" fill="none" stroke={darkMode ? '#fff' : bgBase} strokeWidth="1.5" opacity="0.3" />
                <path d="M 30 65 Q 60 45 90 65" fill="none" stroke={darkMode ? '#fff' : bgBase} strokeWidth="1.5" opacity="0.3" />
            </svg>
            {/* Long shadow of rugby ball */}
            <svg style={{ position: 'absolute', bottom: '28px', right: '35px', width: '120px', height: '80px', zIndex: 1, opacity: 0.03 }} viewBox="0 0 120 80">
                <ellipse cx="60" cy="40" rx="55" ry="35" fill={mainColor} />
            </svg>

            {/* Rugby player silhouette — flat running pose */}
            <svg style={{ position: 'absolute', top: '60%', right: '6%', width: '150px', height: '200px', zIndex: 2, opacity: 0.04 }} viewBox="0 0 150 200">
                {/* Head */}
                <circle cx="75" cy="25" r="18" fill={mainColor} />
                {/* Body */}
                <rect x="60" y="43" width="30" height="55" rx="10" fill={mainColor} />
                {/* Left arm with ball */}
                <rect x="30" y="48" width="35" height="14" rx="7" fill={mainColor} transform="rotate(-20 47.5 55)" />
                {/* Right arm */}
                <rect x="85" y="55" width="35" height="12" rx="6" fill={mainColor} transform="rotate(15 102 61)" />
                {/* Left leg */}
                <rect x="55" y="95" width="16" height="60" rx="8" fill={mainColor} transform="rotate(-15 63 125)" />
                {/* Right leg */}
                <rect x="75" y="95" width="16" height="60" rx="8" fill={mainColor} transform="rotate(20 83 125)" />
                {/* Ball in hand */}
                <ellipse cx="25" cy="42" rx="14" ry="9" fill={accentColor} opacity="0.7" />
            </svg>
            {/* Player long shadow */}
            <svg style={{ position: 'absolute', top: 'calc(60% + 15px)', right: 'calc(6% - 12px)', width: '150px', height: '200px', zIndex: 1, opacity: 0.02 }} viewBox="0 0 150 200">
                <circle cx="75" cy="25" r="18" fill={mainColor} />
                <rect x="60" y="43" width="30" height="55" rx="10" fill={mainColor} />
                <rect x="55" y="95" width="16" height="60" rx="8" fill={mainColor} transform="rotate(-15 63 125)" />
                <rect x="75" y="95" width="16" height="60" rx="8" fill={mainColor} transform="rotate(20 83 125)" />
            </svg>

            {/* Subtle dots pattern — grain replacement */}
            <div style={{
                position: 'absolute',
                inset: 0,
                opacity: 0.3,
                background: `radial-gradient(circle, ${textMuted} 1px, transparent 1px)`,
                backgroundSize: '20px 20px',
                zIndex: 1,
                pointerEvents: 'none',
            }} />

            {/* Mesh accent glow bottom corner */}
            <div style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: '50%',
                height: '40%',
                background: `radial-gradient(ellipse at 100% 100%, ${accentColor}08 0%, transparent 60%)`,
                zIndex: 1,
                pointerEvents: 'none',
            }} />

            {/* Top accent stripe */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '5px',
                background: `linear-gradient(90deg, ${mainColor} 0%, ${accentColor} 50%, ${mainColor} 100%)`,
                opacity: 0.6,
                zIndex: 3,
            }} />
        </>
    );
};


// ============================================
// STYLE SELECTOR COMPONENT
// ============================================
export const ExportStyleSelector = ({
    currentStyle,
    onStyleChange,
    compact = false,
}) => {
    const styles = Object.values(EXPORT_STYLES);

    if (compact) {
        return (
            <select
                value={currentStyle}
                onChange={(e) => onStyleChange(e.target.value)}
                style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '8px',
                    border: '1px solid rgba(255,255,255,0.2)',
                    background: 'rgba(255,255,255,0.1)',
                    color: '#fff',
                    fontFamily: fonts.body,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                }}
            >
                {styles.map(style => (
                    <option key={style.id} value={style.id} style={{ background: '#1e293b', color: '#fff' }}>
                        {style.icon} {style.name}
                    </option>
                ))}
            </select>
        );
    }

    return (
        <div style={{
            display: 'flex',
            gap: '0.5rem',
            flexWrap: 'wrap',
        }}>
            {styles.map(style => (
                <button
                    key={style.id}
                    onClick={() => onStyleChange(style.id)}
                    style={{
                        padding: '0.6rem 1rem',
                        borderRadius: '10px',
                        border: currentStyle === style.id
                            ? '2px solid #fbbf24'
                            : '1px solid rgba(255,255,255,0.2)',
                        background: currentStyle === style.id
                            ? 'linear-gradient(135deg, rgba(251,191,36,0.2) 0%, rgba(251,191,36,0.05) 100%)'
                            : 'rgba(255,255,255,0.05)',
                        color: currentStyle === style.id ? '#fbbf24' : '#fff',
                        fontFamily: fonts.body,
                        fontSize: '0.85rem',
                        fontWeight: currentStyle === style.id ? 700 : 500,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                    }}
                    title={style.description}
                >
                    <span style={{ fontSize: '1.1rem' }}>{style.icon}</span>
                    {style.name}
                    {style.id === 'hybrid' && (
                        <span style={{
                            fontSize: '0.65rem',
                            background: '#10b981',
                            color: '#fff',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            fontWeight: 700,
                        }}>
                            PRO
                        </span>
                    )}
                    {style.id === 'rugby' && (
                        <span style={{
                            fontSize: '0.65rem',
                            background: 'linear-gradient(135deg, #f59e0b 0%, #dc2626 100%)',
                            color: '#fff',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            fontWeight: 700,
                        }}>
                            NEW
                        </span>
                    )}
                </button>
            ))}
        </div>
    );
};

// ============================================
// GET BACKGROUND BY STYLE
// ============================================
export const getBackgroundByStyle = (styleId, props) => {
    switch (styleId) {
        case 'hybrid':
        case 'cinematic': // Redirect to hybrid (cinematic removed)
            return <HybridBackground {...props} />;
        case 'typographic':
            return <TypographicBackground {...props} />;
        case 'geometric':
            return <GeometricBackground {...props} />;
        case 'minimal':
            return <MinimalBackground {...props} />;
        case 'papercut':
            return <PapercutBackground {...props} />;
        case 'rugby':
            return <RugbyBackground {...props} />;
        case 'minimal_luxe':
            return <MinimalLuxeBackground {...props} />;
        case 'gradient_soft':
            return <GradientSoftBackground {...props} />;
        case 'typo_impact':
            return <TypoImpactBackground {...props} />;
        case 'geo_futuriste':
            return <GeoFuturisteBackground {...props} />;
        case 'street_moderne':
            return <StreetModerneBackground {...props} />;
        case 'corporate_sport':
            return <CorporateSportBackground {...props} />;
        case 'vecteur_stock':
            return <VecteurStockBackground {...props} />;
        default:
            return <HybridBackground {...props} />;
    }
};

// ============================================
// GET STYLE CONFIG
// ============================================
export const getStyleConfig = (styleId) => {
    // Handle underscore-separated IDs (e.g., minimal_luxe -> MINIMAL_LUXE)
    const normalizedId = styleId.toUpperCase();
    return EXPORT_STYLES[normalizedId] || EXPORT_STYLES.HYBRID;
};

// ============================================
// STYLE-SPECIFIC TYPOGRAPHY HELPERS
// ============================================
export const getStyleTypography = (styleId, element = 'heading') => {
    const config = getStyleConfig(styleId);
    return config.fonts[element] || fonts.heading;
};

// ============================================
// VS SEPARATOR COMPONENTS PER STYLE
// ============================================
export const getVsSeparator = (styleId, primaryColor, secondaryColor) => {
    const styles = {
        cinematic: {
            fontSize: '4rem',
            fontWeight: 900,
            color: '#fff',
            textShadow: `0 0 40px ${primaryColor}, 0 0 80px ${secondaryColor}`,
            WebkitTextStroke: `2px ${secondaryColor}`,
            fontFamily: "'Bebas Neue', sans-serif",
        },
        hybrid: {
            fontSize: '2.5rem',
            fontWeight: 700,
            color: primaryColor,
            background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            fontFamily: "'Poppins', sans-serif",
        },
        typographic: {
            fontSize: '8rem',
            fontWeight: 900,
            color: 'transparent',
            WebkitTextStroke: `3px ${primaryColor}`,
            fontFamily: "'Anton', sans-serif",
            letterSpacing: '0.1em',
        },
        geometric: {
            fontSize: '3rem',
            fontWeight: 800,
            color: '#fff',
            background: primaryColor,
            padding: '0.5rem 1.5rem',
            clipPath: 'polygon(10% 0%, 100% 0%, 90% 100%, 0% 100%)',
            fontFamily: "'Oswald', sans-serif",
        },
        minimal: {
            fontSize: '1.2rem',
            fontWeight: 500,
            color: primaryColor,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            fontFamily: "'Inter', sans-serif",
        },
        papercut: {
            fontSize: '2.2rem',
            fontWeight: 600,
            color: '#fff',
            background: `linear-gradient(135deg, ${primaryColor}ee 0%, ${secondaryColor}dd 100%)`,
            padding: '0.6rem 2rem',
            borderRadius: '30px',
            fontFamily: "'Poppins', sans-serif",
            boxShadow: `0 8px 24px ${primaryColor}40`,
        },
        rugby: {
            fontSize: '3.5rem',
            fontWeight: 900,
            color: '#fff',
            background: `linear-gradient(135deg, #166534 0%, ${primaryColor} 50%, #166534 100%)`,
            padding: '0.8rem 2.5rem',
            borderRadius: '12px',
            fontFamily: "'Montserrat', 'Impact', sans-serif",
            textShadow: '0 4px 8px rgba(0,0,0,0.3)',
            border: '3px solid rgba(255,255,255,0.3)',
            boxShadow: `0 12px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.2)`,
        },
        minimal_luxe: {
            fontSize: '1.5rem',
            fontWeight: 600,
            color: '#c9a84c',
            fontFamily: "'Playfair Display', serif",
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
        },
        gradient_soft: {
            fontSize: '2rem',
            fontWeight: 600,
            color: primaryColor,
            background: `linear-gradient(135deg, ${primaryColor}15 0%, ${secondaryColor}15 100%)`,
            padding: '0.5rem 1.8rem',
            borderRadius: '30px',
            fontFamily: "'Outfit', sans-serif",
            border: `2px solid ${primaryColor}30`,
        },
        typo_impact: {
            fontSize: '10rem',
            fontWeight: 900,
            color: 'transparent',
            WebkitTextStroke: `4px ${primaryColor}`,
            fontFamily: "'Anton', 'Bebas Neue', sans-serif",
            letterSpacing: '-0.02em',
        },
        geo_futuriste: {
            fontSize: '2.5rem',
            fontWeight: 700,
            color: '#fff',
            background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
            padding: '0.6rem 2rem',
            borderRadius: '4px',
            fontFamily: "'Space Grotesk', sans-serif",
            clipPath: 'polygon(5% 0%, 100% 0%, 95% 100%, 0% 100%)',
        },
        street_moderne: {
            fontSize: '3rem',
            fontWeight: 700,
            color: primaryColor,
            fontFamily: "'Permanent Marker', cursive",
            textShadow: `3px 3px 0px ${primaryColor}20`,
            transform: 'rotate(-2deg)',
        },
        corporate_sport: {
            fontSize: '2rem',
            fontWeight: 800,
            color: '#fff',
            background: primaryColor,
            padding: '0.5rem 2rem',
            borderRadius: '4px',
            fontFamily: "'Montserrat', sans-serif",
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
        },
        vecteur_stock: {
            fontSize: '2.2rem',
            fontWeight: 700,
            color: '#fff',
            background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
            padding: '0.6rem 2rem',
            borderRadius: '20px',
            fontFamily: "'Outfit', sans-serif",
            boxShadow: `4px 4px 0px ${primaryColor}30`,
        },
    };

    return styles[styleId] || styles.hybrid;
};

// ============================================
// COMPREHENSIVE STYLE LAYOUT SYSTEM
// ============================================

/**
 * Get complete typography configuration for a style
 * Returns font families, sizes, weights, and decorations
 */
export const getStyleLayout = (styleId, darkMode = true) => {
    const layouts = {
        cinematic: {
            // Typography
            typography: {
                heading: {
                    fontFamily: "'Bebas Neue', 'Anton', 'Oswald', sans-serif",
                    fontSize: '4.5rem',
                    fontWeight: 400,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    lineHeight: 0.95,
                },
                title: {
                    fontFamily: "'Bebas Neue', 'Anton', sans-serif",
                    fontSize: '3rem',
                    fontWeight: 400,
                    letterSpacing: '0.03em',
                    textTransform: 'uppercase',
                },
                subtitle: {
                    fontFamily: "'Montserrat', 'Inter', sans-serif",
                    fontSize: '1.4rem',
                    fontWeight: 600,
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                },
                body: {
                    fontFamily: "'Montserrat', 'Inter', sans-serif",
                    fontSize: '1.1rem',
                    fontWeight: 500,
                    lineHeight: 1.5,
                },
                accent: {
                    fontFamily: "'Caveat', cursive",
                    fontSize: '2rem',
                    fontWeight: 700,
                    fontStyle: 'italic',
                },
                score: {
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: '8rem',
                    fontWeight: 400,
                    letterSpacing: '-0.02em',
                },
            },
            // Layout positioning
            layout: {
                headerPadding: '3rem 4rem',
                contentPadding: '2rem 4rem',
                footerPadding: '1.5rem 4rem',
                elementGap: '2rem',
                cardBorderRadius: '0',
                teamNamePosition: 'center',
                logoSize: '180px',
                headerAlignment: 'center',
            },
            // Visual effects
            effects: {
                textShadow: '0 4px 20px rgba(0,0,0,0.8)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
                useGlow: true,
                useVignette: true,
                useGrain: true,
            },
        },
        hybrid: {
            typography: {
                heading: {
                    fontFamily: "'Poppins', 'Montserrat', sans-serif",
                    fontSize: '3.5rem',
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    textTransform: 'uppercase',
                    lineHeight: 1,
                },
                title: {
                    fontFamily: "'Poppins', 'Montserrat', sans-serif",
                    fontSize: '2.5rem',
                    fontWeight: 600,
                    letterSpacing: '-0.01em',
                    textTransform: 'uppercase',
                },
                subtitle: {
                    fontFamily: "'Inter', 'Roboto', sans-serif",
                    fontSize: '1.2rem',
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                },
                body: {
                    fontFamily: "'Inter', 'Roboto', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 400,
                    lineHeight: 1.6,
                },
                accent: {
                    fontFamily: "'Poppins', sans-serif",
                    fontSize: '1.4rem',
                    fontWeight: 600,
                },
                score: {
                    fontFamily: "'Poppins', sans-serif",
                    fontSize: '6rem',
                    fontWeight: 700,
                    letterSpacing: '-0.03em',
                },
            },
            layout: {
                headerPadding: '2.5rem 3rem',
                contentPadding: '2rem 3rem',
                footerPadding: '1.5rem 3rem',
                elementGap: '1.5rem',
                cardBorderRadius: '20px',
                teamNamePosition: 'left',
                logoSize: '140px',
                headerAlignment: 'space-between',
            },
            effects: {
                textShadow: darkMode ? '0 2px 10px rgba(0,0,0,0.5)' : 'none',
                boxShadow: '0 12px 40px rgba(0,0,0,0.3)',
                useGlow: true,
                useVignette: false,
                useGrain: false,
            },
        },
        typographic: {
            typography: {
                heading: {
                    fontFamily: "'Anton', 'League Spartan', sans-serif",
                    fontSize: '5rem',
                    fontWeight: 400,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    lineHeight: 0.9,
                },
                title: {
                    fontFamily: "'Anton', sans-serif",
                    fontSize: '3.5rem',
                    fontWeight: 400,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                },
                subtitle: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 700,
                    letterSpacing: '0.25em',
                    textTransform: 'uppercase',
                },
                body: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 400,
                    lineHeight: 1.5,
                },
                accent: {
                    fontFamily: "'Anton', sans-serif",
                    fontSize: '2rem',
                    fontWeight: 400,
                    letterSpacing: '0.1em',
                },
                score: {
                    fontFamily: "'Anton', sans-serif",
                    fontSize: '10rem',
                    fontWeight: 400,
                    letterSpacing: '0.02em',
                },
            },
            layout: {
                headerPadding: '4rem 4rem 2rem',
                contentPadding: '0 4rem',
                footerPadding: '2rem 4rem',
                elementGap: '1rem',
                cardBorderRadius: '0',
                teamNamePosition: 'left',
                logoSize: '100px',
                headerAlignment: 'flex-start',
            },
            effects: {
                textShadow: 'none',
                boxShadow: 'none',
                useGlow: false,
                useVignette: false,
                useGrain: false,
            },
        },
        geometric: {
            typography: {
                heading: {
                    fontFamily: "'Oswald', 'Bebas Neue', sans-serif",
                    fontSize: '4rem',
                    fontWeight: 700,
                    letterSpacing: '0.02em',
                    textTransform: 'uppercase',
                    lineHeight: 0.95,
                },
                title: {
                    fontFamily: "'Oswald', sans-serif",
                    fontSize: '2.8rem',
                    fontWeight: 600,
                    letterSpacing: '0.02em',
                    textTransform: 'uppercase',
                },
                subtitle: {
                    fontFamily: "'Roboto Condensed', 'Inter', sans-serif",
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                },
                body: {
                    fontFamily: "'Inter', 'Roboto Condensed', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 400,
                    lineHeight: 1.5,
                },
                accent: {
                    fontFamily: "'Oswald', sans-serif",
                    fontSize: '1.5rem',
                    fontWeight: 600,
                },
                score: {
                    fontFamily: "'Oswald', sans-serif",
                    fontSize: '7rem',
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                },
            },
            layout: {
                headerPadding: '2.5rem 3rem',
                contentPadding: '2rem 3rem',
                footerPadding: '1.5rem 3rem',
                elementGap: '1.5rem',
                cardBorderRadius: '0',
                teamNamePosition: 'left',
                logoSize: '130px',
                headerAlignment: 'space-between',
                useDiagonalClip: true,
            },
            effects: {
                textShadow: '0 2px 8px rgba(0,0,0,0.4)',
                boxShadow: '0 15px 50px rgba(0,0,0,0.4)',
                useGlow: true,
                useVignette: false,
                useGrain: false,
            },
        },
        minimal: {
            typography: {
                heading: {
                    fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
                    fontSize: '2.8rem',
                    fontWeight: 600,
                    letterSpacing: '-0.02em',
                    textTransform: 'none',
                    lineHeight: 1.1,
                },
                title: {
                    fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
                    fontSize: '2rem',
                    fontWeight: 500,
                    letterSpacing: '-0.01em',
                    textTransform: 'none',
                },
                subtitle: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                },
                body: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 400,
                    lineHeight: 1.7,
                },
                accent: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 600,
                    letterSpacing: '0.05em',
                },
                score: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '5rem',
                    fontWeight: 300,
                    letterSpacing: '-0.03em',
                },
            },
            layout: {
                headerPadding: '4rem 5rem',
                contentPadding: '3rem 5rem',
                footerPadding: '2rem 5rem',
                elementGap: '2rem',
                cardBorderRadius: '0',
                teamNamePosition: 'center',
                logoSize: '80px',
                headerAlignment: 'center',
                useSpaciousLayout: true,
            },
            effects: {
                textShadow: 'none',
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                useGlow: false,
                useVignette: false,
                useGrain: false,
            },
        },
        papercut: {
            typography: {
                heading: {
                    fontFamily: "'Poppins', 'Montserrat', sans-serif",
                    fontSize: '3.2rem',
                    fontWeight: 700,
                    letterSpacing: '-0.01em',
                    textTransform: 'uppercase',
                    lineHeight: 1,
                },
                title: {
                    fontFamily: "'Poppins', 'Montserrat', sans-serif",
                    fontSize: '2.2rem',
                    fontWeight: 600,
                    letterSpacing: '0',
                    textTransform: 'uppercase',
                },
                subtitle: {
                    fontFamily: "'Inter', 'Roboto', sans-serif",
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                },
                body: {
                    fontFamily: "'Inter', 'Roboto', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 400,
                    lineHeight: 1.6,
                },
                accent: {
                    fontFamily: "'Poppins', sans-serif",
                    fontSize: '1.3rem',
                    fontWeight: 600,
                },
                score: {
                    fontFamily: "'Poppins', sans-serif",
                    fontSize: '5.5rem',
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                },
            },
            layout: {
                headerPadding: '2.5rem 3.5rem',
                contentPadding: '2rem 3.5rem',
                footerPadding: '1.5rem 3.5rem',
                elementGap: '1.5rem',
                cardBorderRadius: '24px',
                teamNamePosition: 'left',
                logoSize: '120px',
                headerAlignment: 'space-between',
            },
            effects: {
                textShadow: darkMode ? '0 2px 12px rgba(0,0,0,0.4)' : 'none',
                boxShadow: '0 16px 48px rgba(0,0,0,0.25)',
                useGlow: true,
                useVignette: false,
                useGrain: true,
            },
        },
        minimal_luxe: {
            typography: {
                heading: {
                    fontFamily: "'Playfair Display', 'Georgia', serif",
                    fontSize: '3rem',
                    fontWeight: 700,
                    letterSpacing: '0.02em',
                    textTransform: 'uppercase',
                    lineHeight: 1,
                },
                title: {
                    fontFamily: "'Playfair Display', serif",
                    fontSize: '2rem',
                    fontWeight: 600,
                    letterSpacing: '0.02em',
                },
                subtitle: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    letterSpacing: '0.25em',
                    textTransform: 'uppercase',
                },
                body: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 400,
                    lineHeight: 1.7,
                },
                accent: {
                    fontFamily: "'Playfair Display', serif",
                    fontSize: '1.2rem',
                    fontWeight: 600,
                    fontStyle: 'italic',
                },
                score: {
                    fontFamily: "'Playfair Display', serif",
                    fontSize: '5rem',
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                },
            },
            layout: {
                headerPadding: '4rem 5rem',
                contentPadding: '3rem 5rem',
                footerPadding: '2rem 5rem',
                elementGap: '2.5rem',
                cardBorderRadius: '0',
                teamNamePosition: 'center',
                logoSize: '90px',
                headerAlignment: 'center',
                useSpaciousLayout: true,
            },
            effects: {
                textShadow: 'none',
                boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
                useGlow: false,
                useVignette: false,
                useGrain: false,
            },
        },
        gradient_soft: {
            typography: {
                heading: {
                    fontFamily: "'Outfit', 'Poppins', sans-serif",
                    fontSize: '3rem',
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    textTransform: 'uppercase',
                    lineHeight: 1,
                },
                title: {
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: '2.2rem',
                    fontWeight: 600,
                    letterSpacing: '-0.01em',
                },
                subtitle: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                },
                body: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 400,
                    lineHeight: 1.6,
                },
                accent: {
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: '1.3rem',
                    fontWeight: 600,
                },
                score: {
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: '5rem',
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                },
            },
            layout: {
                headerPadding: '2.5rem 3rem',
                contentPadding: '2rem 3rem',
                footerPadding: '1.5rem 3rem',
                elementGap: '1.5rem',
                cardBorderRadius: '24px',
                teamNamePosition: 'left',
                logoSize: '120px',
                headerAlignment: 'space-between',
            },
            effects: {
                textShadow: darkMode ? '0 2px 8px rgba(0,0,0,0.3)' : 'none',
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                useGlow: false,
                useVignette: false,
                useGrain: false,
            },
        },
        typo_impact: {
            typography: {
                heading: {
                    fontFamily: "'Anton', 'Bebas Neue', sans-serif",
                    fontSize: '6rem',
                    fontWeight: 400,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    lineHeight: 0.85,
                },
                title: {
                    fontFamily: "'Anton', sans-serif",
                    fontSize: '4rem',
                    fontWeight: 400,
                    letterSpacing: '0.03em',
                    textTransform: 'uppercase',
                },
                subtitle: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 700,
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                },
                body: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 400,
                    lineHeight: 1.5,
                },
                accent: {
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: '2.5rem',
                    fontWeight: 400,
                    letterSpacing: '0.08em',
                },
                score: {
                    fontFamily: "'Anton', sans-serif",
                    fontSize: '12rem',
                    fontWeight: 400,
                    letterSpacing: '-0.02em',
                },
            },
            layout: {
                headerPadding: '3rem 4rem',
                contentPadding: '1rem 4rem',
                footerPadding: '2rem 4rem',
                elementGap: '0.5rem',
                cardBorderRadius: '0',
                teamNamePosition: 'left',
                logoSize: '80px',
                headerAlignment: 'flex-start',
            },
            effects: {
                textShadow: 'none',
                boxShadow: 'none',
                useGlow: false,
                useVignette: false,
                useGrain: false,
            },
        },
        geo_futuriste: {
            typography: {
                heading: {
                    fontFamily: "'Space Grotesk', 'Outfit', sans-serif",
                    fontSize: '3.5rem',
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    textTransform: 'uppercase',
                    lineHeight: 0.95,
                },
                title: {
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: '2.5rem',
                    fontWeight: 600,
                    letterSpacing: '-0.01em',
                    textTransform: 'uppercase',
                },
                subtitle: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 600,
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                },
                body: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 400,
                    lineHeight: 1.6,
                },
                accent: {
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: '1.3rem',
                    fontWeight: 600,
                },
                score: {
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: '6rem',
                    fontWeight: 700,
                    letterSpacing: '-0.03em',
                },
            },
            layout: {
                headerPadding: '2.5rem 3rem',
                contentPadding: '2rem 3rem',
                footerPadding: '1.5rem 3rem',
                elementGap: '1.5rem',
                cardBorderRadius: '12px',
                teamNamePosition: 'left',
                logoSize: '120px',
                headerAlignment: 'space-between',
                useDiagonalClip: true,
            },
            effects: {
                textShadow: darkMode ? '0 2px 8px rgba(0,0,0,0.3)' : 'none',
                boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
                useGlow: true,
                useVignette: false,
                useGrain: false,
            },
        },
        street_moderne: {
            typography: {
                heading: {
                    fontFamily: "'Permanent Marker', 'Anton', cursive",
                    fontSize: '3.5rem',
                    fontWeight: 400,
                    letterSpacing: '0',
                    textTransform: 'uppercase',
                    lineHeight: 1,
                },
                title: {
                    fontFamily: "'Permanent Marker', cursive",
                    fontSize: '2.5rem',
                    fontWeight: 400,
                    letterSpacing: '0',
                },
                subtitle: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                },
                body: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 400,
                    lineHeight: 1.5,
                },
                accent: {
                    fontFamily: "'Permanent Marker', cursive",
                    fontSize: '1.5rem',
                    fontWeight: 400,
                },
                score: {
                    fontFamily: "'Permanent Marker', cursive",
                    fontSize: '6rem',
                    fontWeight: 400,
                },
            },
            layout: {
                headerPadding: '2.5rem 3rem',
                contentPadding: '2rem 3rem',
                footerPadding: '1.5rem 3rem',
                elementGap: '1.5rem',
                cardBorderRadius: '16px',
                teamNamePosition: 'left',
                logoSize: '110px',
                headerAlignment: 'space-between',
            },
            effects: {
                textShadow: darkMode ? '3px 3px 0px rgba(0,0,0,0.15)' : '2px 2px 0px rgba(0,0,0,0.08)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                useGlow: false,
                useVignette: false,
                useGrain: true,
            },
        },
        corporate_sport: {
            typography: {
                heading: {
                    fontFamily: "'Montserrat', 'Arial', sans-serif",
                    fontSize: '3rem',
                    fontWeight: 800,
                    letterSpacing: '0',
                    textTransform: 'uppercase',
                    lineHeight: 1,
                },
                title: {
                    fontFamily: "'Montserrat', sans-serif",
                    fontSize: '2.2rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                },
                subtitle: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                },
                body: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 400,
                    lineHeight: 1.6,
                },
                accent: {
                    fontFamily: "'Montserrat', sans-serif",
                    fontSize: '1.2rem',
                    fontWeight: 700,
                    fontStyle: 'italic',
                },
                score: {
                    fontFamily: "'Montserrat', sans-serif",
                    fontSize: '5rem',
                    fontWeight: 800,
                    letterSpacing: '-0.02em',
                },
            },
            layout: {
                headerPadding: '2rem 3rem 2rem 5rem',
                contentPadding: '2rem 3rem 2rem 5rem',
                footerPadding: '1.5rem 3rem 1.5rem 5rem',
                elementGap: '1rem',
                cardBorderRadius: '8px',
                teamNamePosition: 'left',
                logoSize: '100px',
                headerAlignment: 'space-between',
            },
            effects: {
                textShadow: 'none',
                boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                useGlow: false,
                useVignette: false,
                useGrain: false,
            },
        },
        vecteur_stock: {
            typography: {
                heading: {
                    fontFamily: "'Outfit', 'Poppins', sans-serif",
                    fontSize: '3.5rem',
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    textTransform: 'uppercase',
                    lineHeight: 1,
                },
                title: {
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: '2.5rem',
                    fontWeight: 600,
                    letterSpacing: '-0.01em',
                },
                subtitle: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                },
                body: {
                    fontFamily: "'Inter', sans-serif",
                    fontSize: '1rem',
                    fontWeight: 400,
                    lineHeight: 1.6,
                },
                accent: {
                    fontFamily: "'Caveat', cursive",
                    fontSize: '1.8rem',
                    fontWeight: 700,
                },
                score: {
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: '6rem',
                    fontWeight: 700,
                    letterSpacing: '-0.03em',
                },
            },
            layout: {
                headerPadding: '2.5rem 3rem',
                contentPadding: '2rem 3rem',
                footerPadding: '1.5rem 3rem',
                elementGap: '1.5rem',
                cardBorderRadius: '20px',
                teamNamePosition: 'left',
                logoSize: '120px',
                headerAlignment: 'space-between',
            },
            effects: {
                textShadow: darkMode ? '2px 2px 0px rgba(0,0,0,0.1)' : '2px 2px 0px rgba(0,0,0,0.05)',
                boxShadow: '4px 4px 0px rgba(0,0,0,0.08)',
                useGlow: false,
                useVignette: false,
                useGrain: true,
                useLongShadow: true,
            },
        },
    };

    return layouts[styleId] || layouts.hybrid;
};

/**
 * Get specific text style for an element based on style ID
 */
export const getTextStyle = (styleId, element, darkMode = true, primaryColor = null) => {
    const layout = getStyleLayout(styleId, darkMode);
    const baseStyle = layout.typography[element] || layout.typography.body;

    return {
        ...baseStyle,
        textShadow: darkMode
            ? layout.effects.textShadow
            : (layout.effects.textShadow !== 'none' ? '0 1px 3px rgba(255,255,255,0.9), 0 0 5px rgba(255,255,255,0.5)' : 'none'),
        color: darkMode ? '#ffffff' : '#0f172a',
    };
};

/**
 * Get header style configuration
 */
export const getHeaderStyle = (styleId, darkMode = true, primaryColor, secondaryColor) => {
    const layout = getStyleLayout(styleId, darkMode);

    return {
        padding: layout.layout.headerPadding,
        display: 'flex',
        alignItems: 'center',
        justifyContent: layout.layout.headerAlignment,
        gap: layout.layout.elementGap,
        zIndex: 20,
    };
};

/**
 * Get card/container style configuration
 */
export const getCardStyle = (styleId, darkMode = true, primaryColor) => {
    const layout = getStyleLayout(styleId, darkMode);

    return {
        borderRadius: layout.layout.cardBorderRadius,
        boxShadow: layout.effects.boxShadow,
        overflow: 'hidden',
    };
};

/**
 * Get badge/tag style based on style
 */
export const getBadgeStyle = (styleId, primaryColor, secondaryColor, darkMode = true) => {
    const badges = {
        cinematic: {
            background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
            color: '#fff',
            padding: '0.6rem 1.5rem',
            borderRadius: '0',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            boxShadow: `0 4px 20px ${primaryColor}60`,
        },
        hybrid: {
            background: `linear-gradient(135deg, ${secondaryColor}20 0%, ${secondaryColor}05 100%)`,
            border: `2px solid ${secondaryColor}60`,
            color: secondaryColor,
            padding: '0.5rem 1.2rem',
            borderRadius: '50px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
        },
        typographic: {
            background: 'transparent',
            border: `3px solid ${primaryColor}`,
            color: primaryColor,
            padding: '0.4rem 1.5rem',
            borderRadius: '0',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.15em',
        },
        geometric: {
            background: primaryColor,
            color: '#fff',
            padding: '0.5rem 1.5rem',
            borderRadius: '0',
            clipPath: 'polygon(8% 0%, 100% 0%, 92% 100%, 0% 100%)',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
        },
        minimal: {
            background: 'transparent',
            border: `1px solid ${darkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)'}`,
            color: primaryColor,
            padding: '0.4rem 1rem',
            borderRadius: '4px',
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: '0.2em',
            fontSize: '0.85rem',
        },
        papercut: {
            background: `linear-gradient(135deg, ${primaryColor}ee 0%, ${primaryColor}cc 100%)`,
            color: '#fff',
            padding: '0.5rem 1.5rem',
            borderRadius: '12px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            boxShadow: `0 4px 12px ${primaryColor}40`,
        },
        minimal_luxe: {
            background: 'transparent',
            border: '1px solid #c9a84c',
            color: '#c9a84c',
            padding: '0.4rem 1.2rem',
            borderRadius: '0',
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: '0.2em',
            fontSize: '0.85rem',
            fontFamily: "'Playfair Display', serif",
        },
        gradient_soft: {
            background: `linear-gradient(135deg, ${primaryColor}15 0%, ${secondaryColor}15 100%)`,
            border: `2px solid ${primaryColor}30`,
            color: primaryColor,
            padding: '0.5rem 1.2rem',
            borderRadius: '50px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
        },
        typo_impact: {
            background: 'transparent',
            border: `4px solid ${primaryColor}`,
            color: primaryColor,
            padding: '0.5rem 2rem',
            borderRadius: '0',
            fontWeight: 900,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            fontFamily: "'Anton', sans-serif",
        },
        geo_futuriste: {
            background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
            color: '#fff',
            padding: '0.5rem 1.5rem',
            borderRadius: '4px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            clipPath: 'polygon(5% 0%, 100% 0%, 95% 100%, 0% 100%)',
        },
        street_moderne: {
            background: primaryColor,
            color: '#fff',
            padding: '0.5rem 1.5rem',
            borderRadius: '8px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            transform: 'rotate(-1deg)',
            boxShadow: `3px 3px 0px ${primaryColor}40`,
        },
        corporate_sport: {
            background: primaryColor,
            color: '#fff',
            padding: '0.4rem 1rem',
            borderRadius: '4px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            fontSize: '0.85rem',
            borderLeft: `3px solid ${secondaryColor}`,
        },
        vecteur_stock: {
            background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
            color: '#fff',
            padding: '0.5rem 1.4rem',
            borderRadius: '50px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            boxShadow: `3px 3px 0px ${primaryColor}25`,
            fontFamily: "'Outfit', sans-serif",
        },
    };

    return badges[styleId] || badges.hybrid;
};

/**
 * Get team name display style based on style
 */
export const getTeamNameStyle = (styleId, darkMode = true, isHome = true) => {
    const layout = getStyleLayout(styleId, darkMode);
    const headingStyle = layout.typography.heading;

    const variations = {
        cinematic: {
            ...headingStyle,
            textAlign: 'center',
            textShadow: '0 4px 30px rgba(0,0,0,0.8), 0 0 60px rgba(255,255,255,0.1)',
        },
        hybrid: {
            ...headingStyle,
            textAlign: isHome ? 'left' : 'right',
        },
        typographic: {
            ...headingStyle,
            textAlign: 'left',
            WebkitTextStroke: darkMode ? '1px rgba(255,255,255,0.3)' : '1px rgba(0,0,0,0.1)',
        },
        geometric: {
            ...headingStyle,
            textAlign: isHome ? 'left' : 'right',
            transform: 'skewX(-3deg)',
        },
        minimal: {
            ...headingStyle,
            textAlign: 'center',
            fontWeight: 400,
        },
        papercut: {
            ...headingStyle,
            textAlign: isHome ? 'left' : 'right',
        },
        minimal_luxe: {
            ...headingStyle,
            textAlign: 'center',
            fontWeight: 700,
            color: darkMode ? '#c9a84c' : '#1a1a1a',
        },
        gradient_soft: {
            ...headingStyle,
            textAlign: isHome ? 'left' : 'right',
        },
        typo_impact: {
            ...headingStyle,
            textAlign: 'left',
            fontSize: '5rem',
        },
        geo_futuriste: {
            ...headingStyle,
            textAlign: isHome ? 'left' : 'right',
        },
        street_moderne: {
            ...headingStyle,
            textAlign: isHome ? 'left' : 'right',
            transform: 'rotate(-1deg)',
        },
        corporate_sport: {
            ...headingStyle,
            textAlign: 'left',
        },
        vecteur_stock: {
            ...headingStyle,
            textAlign: isHome ? 'left' : 'right',
        },
    };

    return variations[styleId] || variations.hybrid;
};

export default {
    EXPORT_STYLES,
    HybridBackground,
    TypographicBackground,
    GeometricBackground,
    MinimalBackground,
    PapercutBackground,
    RugbyBackground,
    MinimalLuxeBackground,
    GradientSoftBackground,
    TypoImpactBackground,
    GeoFuturisteBackground,
    StreetModerneBackground,
    CorporateSportBackground,
    VecteurStockBackground,
    ExportStyleSelector,
    getBackgroundByStyle,
    getStyleConfig,
    getStyleTypography,
    getVsSeparator,
    getStyleLayout,
    getTextStyle,
    getHeaderStyle,
    getCardStyle,
    getBadgeStyle,
    getTeamNameStyle,
};

// ============================================
// TOURNAMENT HEADER COMPONENT
// ============================================

/**
 * Reusable Tournament Header for all exports
 * Displays: Malagasy Rugby logo | Tournament Title | Tournament Logo
 */
export const TournamentHeader = ({
    darkMode = true,
    primaryColor = colors.navy[800],
    secondaryColor = colors.amber[400],
    styleId = 'hybrid',
    logoTournoi,
    logoMalagasy,
    compact = false, // New prop
}) => {
    const themeText = darkMode ? '#ffffff' : colors.navy[800];

    const logoSize = compact ? '120px' : '160px';
    const padding = compact ? '1rem 2rem' : '2rem 3rem';

    // Scale factors for fonts
    const titleScale = compact ? 0.7 : 1;

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: padding,
            background: darkMode
                ? 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, transparent 100%)'
                : 'linear-gradient(180deg, rgba(255,255,255,0.9) 0%, transparent 100%)',
            zIndex: 20,
            position: 'relative',
        }}>
            {/* Logo Malagasy Rugby - LEFT - Bigger */}
            <div style={{
                width: logoSize,
                height: logoSize,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                filter: 'none',
                boxShadow: '0 8px 16px rgba(0,0,0,0.5)',
                borderRadius: '50%',
            }}>
                {logoMalagasy ? (
                    <img
                        src={logoMalagasy}
                        alt="Malagasy Rugby"
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain'
                        }}
                    />
                ) : (
                    <div style={{
                        width: compact ? '90px' : '120px',
                        height: compact ? '90px' : '120px',
                        borderRadius: '50%',
                        background: '#228b22',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.9rem',
                        color: '#fff',
                        fontWeight: 700,
                        textAlign: 'center',
                    }}>
                        MALAGASY<br />RUGBY
                    </div>
                )}
            </div>

            {/* Tournament Title - CENTER */}
            <div style={{
                flex: 1,
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.2rem',
            }}>
                {/* Top Line */}
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.2rem',
                    marginBottom: '0.5rem',
                }}>
                    <div style={{
                        fontFamily: fonts.body,
                        fontSize: compact ? '0.9rem' : '1.2rem',
                        fontWeight: 800,
                        color: '#fff',
                        textTransform: 'uppercase',
                        letterSpacing: '4px',
                        padding: '0.2rem 1.5rem',
                        background: primaryColor,
                        borderRadius: '4px 4px 0 0',
                        boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                        textShadow: 'none',
                        borderTop: `1px solid ${secondaryColor}`,
                        borderLeft: `1px solid ${secondaryColor}`,
                        borderRight: `1px solid ${secondaryColor}`,
                        borderBottom: 'none',
                        width: 'fit-content',
                    }}>
                        MALAGASY RUGBY
                    </div>
                    <div style={{
                        fontFamily: fonts.body,
                        fontSize: compact ? '1rem' : '1.4rem',
                        fontWeight: 800,
                        color: primaryColor, // Invert colors for contrast or keep coherent
                        backgroundColor: '#fff',
                        textTransform: 'uppercase',
                        letterSpacing: '4px',
                        padding: '0.2rem 1.5rem',
                        borderRadius: '0 0 4px 4px',
                        boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                        textShadow: 'none',
                        borderBottom: `1px solid ${secondaryColor}`,
                        borderLeft: `1px solid ${secondaryColor}`,
                        borderRight: `1px solid ${secondaryColor}`,
                        borderTop: 'none',
                        width: 'fit-content',
                        whiteSpace: 'nowrap',
                    }}>
                        LIGUE RUGBY VAKINANKARATRA
                    </div>
                </div>

                {/* Anniversary */}
                <div style={{
                    fontFamily: fonts.heading,
                    fontSize: compact ? '1.8rem' : '2.5rem',
                    fontWeight: 800,
                    color: secondaryColor,
                    textTransform: 'uppercase',
                    letterSpacing: '5px',
                    textShadow: '0 4px 15px rgba(0,0,0,0.8)',
                    lineHeight: 1,
                    marginTop: '0.5rem',
                }}>
                    25<sup style={{ fontSize: '0.6em' }}>ème</sup> ANNIVERSAIRE
                </div>

                {/* Club Name - HUGE */}
                <div style={{
                    fontFamily: fonts.heading,
                    fontSize: compact ? '3rem' : '4.5rem',
                    fontWeight: 900,
                    color: themeText,
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    textShadow: '0 5px 20px rgba(0,0,0,0.9)',
                    lineHeight: 0.9,
                    margin: '0.5rem 0',
                }}>
                    ANTSIRABE RUGBY CLUB
                </div>
            </div>

            {/* Logo Tournoi - RIGHT - Bigger */}
            <div style={{
                width: logoSize,
                height: logoSize,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                filter: 'none',
                boxShadow: '0 8px 16px rgba(0,0,0,0.5)',
                borderRadius: '16px',
            }}>
                {logoTournoi ? (
                    <img
                        src={logoTournoi}
                        alt="Tournoi"
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                            borderRadius: '16px',
                        }}
                    />
                ) : (
                    <div style={{
                        width: compact ? '90px' : '120px',
                        height: compact ? '90px' : '120px',
                        borderRadius: '16px',
                        background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.9rem',
                        color: '#fff',
                        fontWeight: 700,
                        textAlign: 'center',
                    }}>
                        TOURNOI<br />LOGO
                    </div>
                )}
            </div>
        </div>
    );
};

// ============================================
// EXPORT FORMAT PRESETS
// ============================================
export const EXPORT_FORMATS = {
    DEFAULT: { id: 'default', name: 'Standard', width: 1200, height: 1200, label: '1:1' },
    STORY: { id: 'story', name: 'Story Instagram', width: 1080, height: 1920, label: '9:16' },
    POST_SQUARE: { id: 'post_square', name: 'Post Carré', width: 1080, height: 1080, label: '1:1' },
    COVER_FB: { id: 'cover_fb', name: 'Cover Facebook', width: 1200, height: 630, label: '1.91:1' },
    PRINT_A4: { id: 'print_a4', name: 'Print A4', width: 2480, height: 3508, label: 'A4' },
};

/**
 * Format selector for exports
 */
export const ExportFormatSelector = ({ currentFormat, onFormatChange }) => {
    const formats = Object.values(EXPORT_FORMATS);

    return (
        <div style={{
            display: 'flex',
            gap: '0.4rem',
            flexWrap: 'wrap',
        }}>
            {formats.map(format => (
                <button
                    key={format.id}
                    onClick={() => onFormatChange(format.id)}
                    style={{
                        padding: '0.4rem 0.8rem',
                        borderRadius: '8px',
                        border: currentFormat === format.id
                            ? '2px solid #60a5fa'
                            : '1px solid rgba(255,255,255,0.2)',
                        background: currentFormat === format.id
                            ? 'rgba(96, 165, 250, 0.2)'
                            : 'rgba(255,255,255,0.05)',
                        color: currentFormat === format.id ? '#60a5fa' : '#fff',
                        fontSize: '0.75rem',
                        fontWeight: currentFormat === format.id ? 700 : 500,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                    }}
                >
                    {format.label}
                </button>
            ))}
        </div>
    );
};

// ============================================
// GLASSMORPHISM CARD COMPONENT
// ============================================
export const GlassCard = ({ children, style = {}, intensity = 'medium' }) => {
    const intensities = {
        light: { bg: 'rgba(255,255,255,0.05)', blur: '8px', border: 'rgba(255,255,255,0.1)' },
        medium: { bg: 'rgba(255,255,255,0.1)', blur: '12px', border: 'rgba(255,255,255,0.2)' },
        strong: { bg: 'rgba(255,255,255,0.15)', blur: '16px', border: 'rgba(255,255,255,0.3)' },
    };

    const config = intensities[intensity] || intensities.medium;

    return (
        <div style={{
            background: config.bg,
            backdropFilter: `blur(${config.blur})`,
            WebkitBackdropFilter: `blur(${config.blur})`,
            border: `1px solid ${config.border}`,
            borderRadius: '16px',
            ...style,
        }}>
            {children}
        </div>
    );
};

// ============================================
// QUALIFICATION/RELEGATION BADGE COMPONENT
// ============================================
export const QualificationBadge = ({ type, compact = false }) => {
    const badges = {
        champion: {
            label: compact ? '🏆' : '🏆 Champion',
            bg: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)',
            color: '#fff',
            shadow: 'rgba(251, 191, 36, 0.4)',
        },
        qualification: {
            label: compact ? '✓' : '✓ Qualifié',
            bg: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: '#fff',
            shadow: 'rgba(16, 185, 129, 0.4)',
        },
        playoffs: {
            label: compact ? '⚡' : '⚡ Playoffs',
            bg: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
            color: '#fff',
            shadow: 'rgba(59, 130, 246, 0.4)',
        },
        relegation: {
            label: compact ? '▼' : '▼ Relég.',
            bg: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
            color: '#fff',
            shadow: 'rgba(239, 68, 68, 0.4)',
        },
    };

    const badge = badges[type];
    if (!badge) return null;

    return (
        <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: compact ? '2px 6px' : '4px 10px',
            borderRadius: '6px',
            background: badge.bg,
            color: badge.color,
            fontSize: compact ? '0.65rem' : '0.75rem',
            fontWeight: 700,
            boxShadow: `0 4px 12px ${badge.shadow}`,
        }}>
            {badge.label}
        </span>
    );
};

// ============================================
// FORM/STREAK INDICATOR COMPONENT
// ============================================
export const FormIndicator = ({ results = [], size = 'medium' }) => {
    // results should be array of 'W', 'L', 'D' (Win, Loss, Draw)
    const sizes = {
        small: { dot: '12px', gap: '2px', font: '8px' },
        medium: { dot: '18px', gap: '3px', font: '10px' },
        large: { dot: '24px', gap: '4px', font: '12px' },
    };

    const config = sizes[size] || sizes.medium;

    const resultStyles = {
        W: { bg: '#10b981', label: 'V' },
        L: { bg: '#ef4444', label: 'D' },
        D: { bg: '#6b7280', label: 'N' },
    };

    return (
        <div style={{
            display: 'flex',
            gap: config.gap,
            alignItems: 'center',
        }}>
            {results.slice(-5).map((result, index) => {
                const style = resultStyles[result] || resultStyles.D;
                return (
                    <div
                        key={index}
                        style={{
                            width: config.dot,
                            height: config.dot,
                            borderRadius: '50%',
                            background: style.bg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: config.font,
                            fontWeight: 700,
                            color: '#fff',
                        }}
                    >
                        {style.label}
                    </div>
                );
            })}
        </div>
    );
};
