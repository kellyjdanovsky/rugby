import React, { useRef, useState, useEffect } from 'react';
import { PosterPreviewWrapper } from '../../components/export/PosterPreviewWrapper';
import { ErrorBoundary } from '../../components/export/ErrorBoundary';
import tournamentLogo from '../../assets/logo_tournoi.jpg';
import malagasyLogo from '../../assets/malagasy_rugby.png';
import storage from '../../services/storage';
import {
    getMatchDay,
    formatOrdinal,
} from '../../services/exportDesign';
import {
    colors,
    fonts,
    shadows,
    commonStyles,
    adjustColor as adjustColorUtil,
} from '../../services/exportDesign';
import {
    EXPORT_STYLES,
    ExportStyleSelector,
    getBackgroundByStyle,
    getStyleConfig,
    getStyleTypography,
    getVsSeparator,
    getStyleLayout,
    getTextStyle,
    getBadgeStyle,
    TournamentHeader,
} from '../../services/exportStyles';

// Design variants for each mode
const MATCHDAY_DESIGNS = {
    gameday: { name: 'Game Day', icon: '🏈', description: 'Hero Player Focus' },
    classic: { name: 'Classic', icon: '🏆', description: 'Clean & Professional' },
    neon: { name: 'Neon Glow', icon: '✨', description: 'Vibrant & Modern' },
    stadium: { name: 'Stadium', icon: '🏟️', description: 'Bold & Dynamic' },
    minimal: { name: 'Minimal', icon: '◻️', description: 'Simple & Elegant' },
    nextmatch: { name: 'Next Match', icon: '🔥', description: 'Poster Pro Style' },
    overlay: { name: 'Overlay Pro', icon: '🎭', description: 'Typographie Transparente' },
};

const DUEL_DESIGNS = {
    clash: { name: 'Clash', icon: '💥', description: 'Game Day Pro' },
    impact: { name: 'Impact', icon: '⚡', description: 'High Energy' },
    split: { name: 'Split', icon: '🔀', description: 'Classic Split' },
    versus: { name: 'Versus', icon: '⚔️', description: 'Battle Ready' },
    fire: { name: 'Inferno', icon: '🔥', description: 'Intense Heat' },
};

const MatchPosterExport = ({ match: initialMatch, onClose }) => {
    const [match, setMatch] = useState(initialMatch);
    const [activeTab, setActiveTab] = useState('A'); // Used for Focus Mode target
    const [playerPhotoA, setPlayerPhotoA] = useState(null);
    const [playerPhotoB, setPlayerPhotoB] = useState(null);
    const [teamPhotoA, setTeamPhotoA] = useState(null); // Collective team photo A
    const [teamPhotoB, setTeamPhotoB] = useState(null); // Collective team photo B
    const [photoType, setPhotoType] = useState('individual'); // 'individual' or 'collective'
    const [darkMode, setDarkMode] = useState(true);
    const [exportStyle, setExportStyle] = useState('HYBRID');
    const [visualMode, setVisualMode] = useState('duel'); // 'duel', 'matchday', or 'single'
    const [matchdayDesign, setMatchdayDesign] = useState('gameday');
    const [duelDesign, setDuelDesign] = useState('clash');

    // Make local copies of teams that sync with match state
    const [latestTeamA, setLatestTeamA] = useState(match.teamA);
    const [latestTeamB, setLatestTeamB] = useState(match.teamB);

    // Re-sync when match state changes
    useEffect(() => {
        setLatestTeamA(match.teamA);
        setLatestTeamB(match.teamB);
    }, [match.teamA, match.teamB]);

    const cardRef = useRef(null);
    const fileInputRefA = useRef(null);
    const fileInputRefB = useRef(null);
    const teamFileInputRefA = useRef(null);
    const teamFileInputRefB = useRef(null);

    useEffect(() => {
        if (match.isAmical) return; // Skip lookup for amical matches
        const teams = storage.getTeams();
        if (teams.length > 0) {
            const freshA = teams.find(t => t.name === initialMatch.teamA.name) || initialMatch.teamA;
            const freshB = teams.find(t => t.name === initialMatch.teamB.name) || initialMatch.teamB;
            setMatch(prev => ({ ...prev, teamA: freshA, teamB: freshB }));
        }
    }, [initialMatch]);

    // Active Team logic depends on visualMode and activeTab
    const activeTeam = activeTab === 'A' ? latestTeamA : latestTeamB;
    const opponentTeam = activeTab === 'A' ? latestTeamB : latestTeamA;
    const activePhoto = activeTab === 'A' ? playerPhotoA : playerPhotoB;

    // Tournament name from settings
    const tournamentName = storage.getSettings()?.tournamentName || '25ème Anniversaire ARC';

    // Colors
    const activeColor = activeTeam.colorPrimary || '#1e40af';
    const activeSecondary = activeTeam.colorSecondary || '#60a5fa';
    const activeTertiary = activeTeam.colorTertiary || '#0f172a';



    const handleImageUpload = (e, team) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                if (team === 'A') setPlayerPhotoA(ev.target.result);
                else setPlayerPhotoB(ev.target.result);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleTeamImageUpload = (e, team) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                if (team === 'A') setTeamPhotoA(ev.target.result);
                else setTeamPhotoB(ev.target.result);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleLogoUpload = (e, teamId) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                setMatch(prev => ({
                    ...prev,
                    [teamId]: { ...prev[teamId], logo: ev.target.result }
                }));
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    // Compute Journée number from match dates in planning
    const computeJourneeNum = () => {
        try {
            const allMatches = storage.getMatches() || [];
            const dateSet = new Set(allMatches.map(m => m.date).filter(Boolean));
            const sortedDates = [...dateSet].sort((a, b) => new Date(a) - new Date(b));
            const idx = sortedDates.indexOf(match.date);
            return idx >= 0 ? idx + 1 : getMatchDay(match.date);
        } catch {
            return getMatchDay(match.date);
        }
    };
    const journeeNum = match.isAmical ? 'Amicale' : computeJourneeNum();

    const handleClone = (clonedDoc) => {
        const images = clonedDoc.querySelectorAll('img');
        images.forEach(img => {
            img.style.display = 'block';
            img.style.visibility = 'visible';
            img.style.opacity = '1';
        });
    };

    const formattedDate = new Date(match.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    const formattedTime = match.startTime || '15H00';

    // === STYLE-DERIVED DESIGN SYSTEM ===
    const styleLayout = getStyleLayout(exportStyle, darkMode);
    const headingStyle = getTextStyle(exportStyle, 'heading', darkMode);
    const titleStyle = getTextStyle(exportStyle, 'title', darkMode);
    const subtitleStyle = getTextStyle(exportStyle, 'subtitle', darkMode);
    const bodyTextStyle = getTextStyle(exportStyle, 'body', darkMode);
    const scoreStyle = getTextStyle(exportStyle, 'score', darkMode);
    const accentStyle = getTextStyle(exportStyle, 'accent', darkMode);
    const badgeStyle = getBadgeStyle(exportStyle, activeColor, activeSecondary, darkMode);
    const vsStyle = getVsSeparator(exportStyle, activeColor, activeSecondary);

    // Derived fonts for easy access
    const sHeadingFont = styleLayout.typography.heading.fontFamily;
    const sBodyFont = styleLayout.typography.body.fontFamily;
    const sAccentFont = styleLayout.typography.accent?.fontFamily || sHeadingFont;
    const sScoreFont = styleLayout.typography.score?.fontFamily || sHeadingFont;
    const sCardRadius = styleLayout.layout.cardBorderRadius;
    const sEffects = styleLayout.effects;

    return (
        <ErrorBoundary>
            <div style={commonStyles.exportContainer(darkMode)}>

                {/* Toolbar */}
                <div style={{ ...commonStyles.toolbar, flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ width: '100%' }}>
                        <ExportStyleSelector
                            currentStyle={exportStyle}
                            onStyleChange={setExportStyle}
                        />

                        {match.isAmical && (
                            <div style={{ display: 'flex', gap: '8px', background: 'rgba(255,255,255,0.08)', padding: '12px', borderRadius: '12px', flexWrap: 'wrap', marginTop: '1rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff', fontWeight: 600, width: '100%' }}>
                                    <span>🤝 Mode Amical - Édition Rapide</span>
                                </div>
                                <div style={{ display: 'flex', gap: '8px', flex: 1, minWidth: '200px' }}>
                                    <input type="text" placeholder="Équipe Domicile" value={match.teamA.name} onChange={e => setMatch({ ...match, teamA: { ...match.teamA, name: e.target.value, abbreviation: e.target.value.substring(0, 3).toUpperCase() } })} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: 'none', background: 'rgba(0,0,0,0.3)', color: '#fff', outline: 'none' }} />
                                    <label style={{ padding: '8px', borderRadius: '8px', background: 'rgba(0,0,0,0.5)', color: '#fff', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center' }} title="Changer le Logo">
                                        📸 Logo
                                        <input type="file" accept="image/*" onChange={e => handleLogoUpload(e, 'teamA')} style={{ display: 'none' }} />
                                    </label>
                                </div>
                                <span style={{ color: 'rgba(255,255,255,0.5)', alignSelf: 'center' }}>VS</span>
                                <div style={{ display: 'flex', gap: '8px', flex: 1, minWidth: '200px' }}>
                                    <input type="text" placeholder="Équipe Extérieure" value={match.teamB.name} onChange={e => setMatch({ ...match, teamB: { ...match.teamB, name: e.target.value, abbreviation: e.target.value.substring(0, 3).toUpperCase() } })} style={{ flex: 1, padding: '8px', borderRadius: '8px', border: 'none', background: 'rgba(0,0,0,0.3)', color: '#fff', outline: 'none' }} />
                                    <label style={{ padding: '8px', borderRadius: '8px', background: 'rgba(0,0,0,0.5)', color: '#fff', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center' }} title="Changer le Logo">
                                        📸 Logo
                                        <input type="file" accept="image/*" onChange={e => handleLogoUpload(e, 'teamB')} style={{ display: 'none' }} />
                                    </label>
                                </div>

                                <input type="color" value={match.teamA.colorPrimary} onChange={e => setMatch({ ...match, teamA: { ...match.teamA, colorPrimary: e.target.value } })} style={{ width: '40px', padding: '0', border: 'none', borderRadius: '8px', cursor: 'pointer', background: 'none' }} title="Couleur DOM" />
                                <input type="color" value={match.teamB.colorPrimary} onChange={e => setMatch({ ...match, teamB: { ...match.teamB, colorPrimary: e.target.value } })} style={{ width: '40px', padding: '0', border: 'none', borderRadius: '8px', cursor: 'pointer', background: 'none' }} title="Couleur EXT" />

                                <input type="date" value={match.date} onChange={e => setMatch({ ...match, date: e.target.value })} style={{ width: '130px', padding: '8px', borderRadius: '8px', border: 'none', background: 'rgba(0,0,0,0.3)', color: '#fff', outline: 'none' }} />
                                <input type="time" value={match.startTime} onChange={e => setMatch({ ...match, startTime: e.target.value })} style={{ width: '100px', padding: '8px', borderRadius: '8px', border: 'none', background: 'rgba(0,0,0,0.3)', color: '#fff', outline: 'none' }} />
                                <input type="text" placeholder="Lieu (ex: Lara Vatofotsy)" value={match.venue} onChange={e => setMatch({ ...match, venue: e.target.value })} style={{ flex: 1, minWidth: '150px', padding: '8px', borderRadius: '8px', border: 'none', background: 'rgba(0,0,0,0.3)', color: '#fff', outline: 'none' }} />
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
                        <button className="btn btn-secondary" onClick={onClose}>Fermer</button>

                        {/* MODE SELECTOR */}
                        <div style={{ display: 'flex', backgroundColor: colors.slate[800], borderRadius: '8px', padding: '4px', gap: '4px' }}>
                            <button
                                onClick={() => setVisualMode('matchday')}
                                style={{
                                    padding: '0.5rem 1rem',
                                    backgroundColor: visualMode === 'matchday' ? colors.gold : 'transparent',
                                    borderRadius: '6px',
                                    border: 'none',
                                    color: visualMode === 'matchday' ? '#000' : '#94a3b8',
                                    cursor: 'pointer',
                                    fontWeight: 700,
                                    display: 'flex', alignItems: 'center', gap: '6px'
                                }}>
                                🔥 Jour de Match
                            </button>
                            <button
                                onClick={() => setVisualMode('duel')}
                                style={{
                                    padding: '0.5rem 1rem',
                                    backgroundColor: visualMode === 'duel' ? '#9333ea' : 'transparent',
                                    borderRadius: '6px',
                                    border: 'none',
                                    color: visualMode === 'duel' ? '#fff' : '#94a3b8',
                                    cursor: 'pointer',
                                    fontWeight: 700
                                }}>
                                ⚔️ Duel VS
                            </button>
                            <button
                                onClick={() => { setVisualMode('single'); setActiveTab('A'); }}
                                style={{
                                    padding: '0.5rem 1rem',
                                    backgroundColor: visualMode === 'single' ? colors.slate[600] : 'transparent',
                                    borderRadius: '6px',
                                    border: 'none',
                                    color: visualMode === 'single' ? '#fff' : '#94a3b8',
                                    cursor: 'pointer',
                                    fontWeight: 700
                                }}>
                                👤 Focus Joueur
                            </button>
                        </div>

                        {/* DESIGN VARIANT SELECTOR */}
                        {visualMode === 'matchday' && (
                            <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '6px', borderRadius: '12px' }}>
                                {Object.entries(MATCHDAY_DESIGNS).map(([key, design]) => (
                                    <button
                                        key={key}
                                        onClick={() => setMatchdayDesign(key)}
                                        style={{
                                            padding: '0.5rem 1rem',
                                            backgroundColor: matchdayDesign === key ? colors.gold : 'transparent',
                                            borderRadius: '8px',
                                            border: matchdayDesign === key ? 'none' : '1px solid rgba(255,255,255,0.1)',
                                            color: matchdayDesign === key ? '#000' : '#94a3b8',
                                            cursor: 'pointer',
                                            fontWeight: 600,
                                            fontSize: '0.85rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            transition: 'all 0.2s ease'
                                        }}
                                        title={design.description}
                                    >
                                        <span>{design.icon}</span>
                                        <span>{design.name}</span>
                                    </button>
                                ))}
                            </div>
                        )}

                        {visualMode === 'duel' && (
                            <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '6px', borderRadius: '12px' }}>
                                {Object.entries(DUEL_DESIGNS).map(([key, design]) => (
                                    <button
                                        key={key}
                                        onClick={() => setDuelDesign(key)}
                                        style={{
                                            padding: '0.5rem 1rem',
                                            backgroundColor: duelDesign === key ? '#9333ea' : 'transparent',
                                            borderRadius: '8px',
                                            border: duelDesign === key ? 'none' : '1px solid rgba(255,255,255,0.1)',
                                            color: duelDesign === key ? '#fff' : '#94a3b8',
                                            cursor: 'pointer',
                                            fontWeight: 600,
                                            fontSize: '0.85rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            transition: 'all 0.2s ease'
                                        }}
                                        title={design.description}
                                    >
                                        <span>{design.icon}</span>
                                        <span>{design.name}</span>
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* THEME SELECTOR (Visible only in matchday) */}
                        {visualMode === 'matchday' && (
                            <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '8px' }}>
                                <button
                                    onClick={() => setActiveTab('A')}
                                    style={{
                                        padding: '0.4rem 0.8rem',
                                        backgroundColor: activeTab === 'A' ? latestTeamA.colorPrimary : 'transparent',
                                        border: `1px solid ${latestTeamA.colorPrimary}`,
                                        borderRadius: '4px',
                                        color: '#fff', cursor: 'pointer', fontSize: '13px', fontWeight: 600
                                    }}>
                                    Thème {latestTeamA.abbreviation || 'A'}
                                </button>
                                <button
                                    onClick={() => setActiveTab('B')}
                                    style={{
                                        padding: '0.4rem 0.8rem',
                                        backgroundColor: activeTab === 'B' ? latestTeamB.colorPrimary : 'transparent',
                                        border: `1px solid ${latestTeamB.colorPrimary}`,
                                        borderRadius: '4px',
                                        color: '#fff', cursor: 'pointer', fontSize: '13px', fontWeight: 600
                                    }}>
                                    Thème {latestTeamB.abbreviation || 'B'}
                                </button>
                            </div>
                        )}

                        {/* Photo Type Toggle */}
                        <div style={{ display: 'flex', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '8px', padding: '3px', gap: '3px' }}>
                            <button
                                onClick={() => setPhotoType('individual')}
                                style={{
                                    padding: '0.4rem 0.8rem', borderRadius: '6px', border: 'none',
                                    background: photoType === 'individual' ? '#6366f1' : 'transparent',
                                    color: photoType === 'individual' ? '#fff' : '#94a3b8',
                                    cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem',
                                    display: 'flex', alignItems: 'center', gap: '5px'
                                }}>
                                👤 Joueur
                            </button>
                            <button
                                onClick={() => setPhotoType('collective')}
                                style={{
                                    padding: '0.4rem 0.8rem', borderRadius: '6px', border: 'none',
                                    background: photoType === 'collective' ? '#6366f1' : 'transparent',
                                    color: photoType === 'collective' ? '#fff' : '#94a3b8',
                                    cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem',
                                    display: 'flex', alignItems: 'center', gap: '5px'
                                }}>
                                👥 Équipe
                            </button>
                        </div>

                        {/* Upload Buttons */}
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                                className="btn btn-secondary"
                                onClick={() => photoType === 'collective' ? teamFileInputRefA.current.click() : fileInputRefA.current.click()}
                                style={{
                                    border: `2px solid ${latestTeamA.colorPrimary}`, color: '#fff',
                                    display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600
                                }}
                            >
                                {photoType === 'collective' ? '👥' : '👤'} {latestTeamA.abbreviation || 'A'}
                                {photoType === 'individual' && playerPhotoA && <span style={{ color: '#22c55e' }}>✓</span>}
                                {photoType === 'collective' && teamPhotoA && <span style={{ color: '#22c55e' }}>✓</span>}
                            </button>
                            <button
                                className="btn btn-secondary"
                                onClick={() => photoType === 'collective' ? teamFileInputRefB.current.click() : fileInputRefB.current.click()}
                                style={{
                                    border: `2px solid ${latestTeamB.colorPrimary}`, color: '#fff',
                                    display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600
                                }}
                            >
                                {photoType === 'collective' ? '👥' : '👤'} {latestTeamB.abbreviation || 'B'}
                                {photoType === 'individual' && playerPhotoB && <span style={{ color: '#22c55e' }}>✓</span>}
                                {photoType === 'collective' && teamPhotoB && <span style={{ color: '#22c55e' }}>✓</span>}
                            </button>
                        </div>

                        {/* Journée Badge */}
                        <div style={{
                            background: 'rgba(255,255,255,0.08)', padding: '6px 14px',
                            borderRadius: '8px', color: '#fff', fontWeight: 700, fontSize: '0.85rem',
                            display: 'flex', alignItems: 'center', gap: '6px',
                            border: '1px solid rgba(255,255,255,0.15)'
                        }}>
                            📋 J{journeeNum}
                        </div>

                        <input type="file" ref={fileInputRefA} onChange={(e) => handleImageUpload(e, 'A')} style={{ display: 'none' }} accept="image/*" />
                        <input type="file" ref={fileInputRefB} onChange={(e) => handleImageUpload(e, 'B')} style={{ display: 'none' }} accept="image/*" />
                        <input type="file" ref={teamFileInputRefA} onChange={(e) => handleTeamImageUpload(e, 'A')} style={{ display: 'none' }} accept="image/*" />
                        <input type="file" ref={teamFileInputRefB} onChange={(e) => handleTeamImageUpload(e, 'B')} style={{ display: 'none' }} accept="image/*" />
                    </div>
                </div>

                {/* Poster Preview */}
                <div style={{ flex: 1, overflow: 'auto', padding: '2rem', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', background: colors.navy[800], width: '100%' }}>
                    <PosterPreviewWrapper
                        width={(visualMode === 'matchday' && (matchdayDesign === 'gameday' || matchdayDesign === 'overlay')) ? 900 : (visualMode === 'matchday' ? 1200 : 900)}
                        height={(visualMode === 'matchday' && (matchdayDesign === 'gameday' || matchdayDesign === 'overlay')) ? 1200 : 1080}
                        containerWidth={window.innerWidth * 0.6} // Responsive container
                        containerHeight={window.innerHeight * 0.8}
                        filename={`Affiche_${match.teamA.name}_vs_${match.teamB.name}`}
                        onClone={handleClone}
                    >
                        <div
                            style={{
                                width: '100%',
                                height: (visualMode === 'matchday' && (matchdayDesign === 'gameday' || matchdayDesign === 'overlay')) ? '1200px' : '1080px',
                                minHeight: (visualMode === 'matchday' && (matchdayDesign === 'gameday' || matchdayDesign === 'overlay')) ? '1200px' : '1080px',
                                position: 'relative',
                                fontFamily: sBodyFont,
                                overflow: 'hidden',
                                backgroundColor: '#020617',
                            }}
                        >
                            {/* =================================================================================
                        MODE: MATCH DAY - Multiple Premium Designs
                       ================================================================================= */}
                            {visualMode === 'matchday' && (
                                <>
                                    {/* ======================== GAME DAY DESIGN (Hero Player Focus) ======================== */}
                                    {matchdayDesign === 'gameday' && (
                                        <>
                                            {/* --- DARK BASE --- */}
                                            <div style={{ position: 'absolute', inset: 0, backgroundColor: '#0a0a0f', zIndex: 0, overflow: 'hidden' }}>
                                                {/* Subtle textured noise */}
                                                <div style={{
                                                    position: 'absolute', inset: 0, opacity: 0.03,
                                                    backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(255,255,255,0.2) 1px, transparent 1px)',
                                                    backgroundSize: '30px 30px'
                                                }} />
                                            </div>

                                            {/* --- GEOMETRIC WHITE DIAGONAL SHAPES --- */}
                                            {/* Right-side large white triangle */}
                                            <div style={{
                                                position: 'absolute', top: 0, right: 0, width: '100%', height: '100%', zIndex: 1,
                                                clipPath: 'polygon(65% 0, 100% 0, 100% 100%, 45% 100%)',
                                                background: 'linear-gradient(160deg, #f5f5f5 0%, #e8e8e8 60%, #d4d4d4 100%)'
                                            }} />
                                            {/* Inner dark triangle cutting through */}
                                            <div style={{
                                                position: 'absolute', top: 0, right: 0, width: '100%', height: '100%', zIndex: 2,
                                                clipPath: 'polygon(72% 0, 100% 0, 100% 65%, 52% 100%, 50% 100%)',
                                                background: 'linear-gradient(160deg, #1a1a24 0%, #141420 100%)'
                                            }} />
                                            {/* Small accent triangle */}
                                            <div style={{
                                                position: 'absolute', bottom: 0, right: 0, width: '100%', height: '100%', zIndex: 2,
                                                clipPath: 'polygon(100% 70%, 100% 100%, 55% 100%)',
                                                background: '#f0f0f0'
                                            }} />

                                            {/* Team primary color accent line */}
                                            <div style={{
                                                position: 'absolute', top: 0, left: 0, width: '6px', height: '100%', zIndex: 10,
                                                background: `linear-gradient(180deg, ${activeColor}, ${activeColor}00)`
                                            }} />

                                            {/* --- HERO PLAYER PHOTO --- */}
                                            <div style={{ position: 'absolute', inset: 0, zIndex: 5 }}>
                                                {(playerPhotoA || teamPhotoA) ? (
                                                    <div style={{
                                                        position: 'absolute', bottom: 0, left: '5%', width: '65%', height: '95%',
                                                        filter: 'drop-shadow(20px 10px 40px rgba(0,0,0,0.7))'
                                                    }}>
                                                        <img src={teamPhotoA || playerPhotoA} style={{
                                                            width: '100%', height: '100%',
                                                            objectFit: teamPhotoA ? 'cover' : 'contain',
                                                            objectPosition: teamPhotoA ? 'center top' : 'bottom center',
                                                        }} />
                                                    </div>
                                                ) : (
                                                    /* Placeholder silhouette when no photo */
                                                    <div style={{
                                                        position: 'absolute', bottom: '15%', left: '15%', width: '40%', height: '70%',
                                                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                                        opacity: 0.15
                                                    }}>
                                                        <div style={{ fontSize: '200px' }}>🏉</div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* --- GRADIENT OVERLAY FOR TEXT READABILITY --- */}
                                            <div style={{
                                                position: 'absolute', inset: 0, zIndex: 6,
                                                background: 'linear-gradient(to top, rgba(10,10,15,0.95) 0%, rgba(10,10,15,0.4) 25%, transparent 50%)',
                                                pointerEvents: 'none'
                                            }} />
                                            <div style={{
                                                position: 'absolute', inset: 0, zIndex: 6,
                                                background: 'linear-gradient(to right, rgba(10,10,15,0.3) 0%, transparent 30%)',
                                                pointerEvents: 'none'
                                            }} />

                                            {/* === CONTENT OVERLAY === */}
                                            <div style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', flexDirection: 'column', padding: '48px' }}>

                                                {/* --- TOP BAR: Logos + Date --- */}
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                    {/* Left: Team logos */}
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                        {latestTeamA.logo && (
                                                            <img src={latestTeamA.logo} style={{
                                                                width: '50px', height: '50px', objectFit: 'contain',
                                                                filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))'
                                                            }} />
                                                        )}
                                                        <div style={{ width: '1px', height: '30px', background: 'rgba(255,255,255,0.2)' }} />
                                                        {latestTeamB.logo && (
                                                            <img src={latestTeamB.logo} style={{
                                                                width: '50px', height: '50px', objectFit: 'contain',
                                                                filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))'
                                                            }} />
                                                        )}
                                                    </div>

                                                    {/* Right: Date badge */}
                                                    <div style={{
                                                        background: activeColor || '#e11d48',
                                                        padding: '12px 20px', borderRadius: '8px',
                                                        textAlign: 'center',
                                                        boxShadow: `0 8px 24px ${activeColor}60`
                                                    }}>
                                                        <div style={{ fontSize: '28px', fontWeight: 900, color: '#fff', lineHeight: 1 }}>
                                                            {new Date(match.date).getDate()}
                                                        </div>
                                                        <div style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.9)', textTransform: 'uppercase', letterSpacing: '2px', marginTop: '2px' }}>
                                                            {new Date(match.date).toLocaleDateString('fr-FR', { month: 'short' })}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* --- TEAM NAMES (left side, upper area) --- */}
                                                <div style={{ marginTop: '32px' }}>
                                                    <div style={{
                                                        fontSize: '18px', fontWeight: 800, color: '#fff', textTransform: 'uppercase',
                                                        letterSpacing: '3px', lineHeight: 1.4
                                                    }}>
                                                        {latestTeamA.name}
                                                    </div>
                                                    <div style={{
                                                        fontSize: '18px', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase',
                                                        letterSpacing: '3px', lineHeight: 1.4
                                                    }}>
                                                        {latestTeamB.name}
                                                    </div>
                                                </div>

                                                {/* --- SPACER --- */}
                                                <div style={{ flex: 1 }} />

                                                {/* --- GIANT "GAME Day" TYPOGRAPHY --- */}
                                                <div style={{ position: 'relative', marginBottom: '24px' }}>
                                                    {/* GAME - Bold uppercase */}
                                                    <div style={{
                                                        fontSize: '160px', fontWeight: 900, color: '#fff', lineHeight: 0.85,
                                                        textTransform: 'uppercase', letterSpacing: '-4px',
                                                        fontFamily: sHeadingFont,
                                                        textShadow: '4px 4px 20px rgba(0,0,0,0.5)'
                                                    }}>
                                                        MATCH
                                                    </div>
                                                    {/* Day - Script/italic style in team color */}
                                                    <div style={{
                                                        fontSize: '120px', fontStyle: 'italic', fontWeight: 300,
                                                        color: activeColor || '#e11d48',
                                                        lineHeight: 0.7, marginTop: '-20px', marginLeft: '180px',
                                                        fontFamily: 'Georgia, "Times New Roman", serif',
                                                        textShadow: `0 4px 20px ${activeColor}40`
                                                    }}>
                                                        Day
                                                    </div>
                                                </div>

                                                {/* --- BOTTOM INFO BAR --- */}
                                                <div style={{
                                                    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
                                                    paddingTop: '24px',
                                                    borderTop: '1px solid rgba(255,255,255,0.1)'
                                                }}>
                                                    {/* Left: Venue */}
                                                    <div>
                                                        <div style={{
                                                            fontSize: '13px', fontWeight: 700, color: 'rgba(255,255,255,0.4)',
                                                            textTransform: 'uppercase', letterSpacing: '3px'
                                                        }}>
                                                            {match.venue || 'Lara Vatofotsy'}
                                                        </div>
                                                        <div style={{
                                                            fontSize: '12px', color: 'rgba(255,255,255,0.3)',
                                                            textTransform: 'uppercase', letterSpacing: '2px', marginTop: '4px'
                                                        }}>
                                                            25ème Anniversaire ARC • J{journeeNum}
                                                        </div>
                                                    </div>

                                                    {/* Right: Time + Logos */}
                                                    <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '24px' }}>
                                                        <div>
                                                            <div style={{
                                                                fontSize: '15px', fontWeight: 800, color: 'rgba(255,255,255,0.5)',
                                                                textTransform: 'uppercase', letterSpacing: '4px'
                                                            }}>
                                                                {formattedDate}
                                                            </div>
                                                            <div style={{
                                                                fontSize: '28px', fontWeight: 900, color: '#fff',
                                                                fontFamily: sHeadingFont, marginTop: '2px'
                                                            }}>
                                                                {formattedTime}
                                                            </div>
                                                        </div>
                                                        <div style={{ display: 'flex', gap: '12px', opacity: 0.6 }}>
                                                            <img src={tournamentLogo} style={{ height: '35px' }} />
                                                            <img src={malagasyLogo} style={{ height: '35px' }} />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* --- JOURNEE BADGE (floating) --- */}
                                            <div style={{
                                                position: 'absolute', left: '48px', top: '50%', transform: 'translateY(-50%) rotate(-90deg)',
                                                zIndex: 15,
                                                fontSize: '12px', fontWeight: 800, color: 'rgba(255,255,255,0.25)',
                                                textTransform: 'uppercase', letterSpacing: '6px',
                                                whiteSpace: 'nowrap'
                                            }}>
                                                Journée {journeeNum} • {formattedDate}
                                            </div>
                                        </>
                                    )}

                                    {/* ======================== CLASSIC DESIGN ======================== */}
                                    {matchdayDesign === 'classic' && (
                                        <>
                                            {/* --- DYNAMIC AMBIENT BACKGROUND --- */}
                                            <div style={{ position: 'absolute', inset: 0, backgroundColor: '#020617', zIndex: 0 }} />

                                            {/* Team Colors Glows */}
                                            <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: '50%', background: `radial-gradient(circle at 0% 50%, ${activeColor}50, transparent 70%)`, zIndex: 1 }} />
                                            <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', right: 0, background: `radial-gradient(circle at 100% 50%, ${latestTeamB.colorPrimary || activeSecondary}50, transparent 70%)`, zIndex: 1 }} />

                                            {/* Diagonal Glass Slash */}
                                            <div style={{
                                                position: 'absolute', inset: 0, zIndex: 2,
                                                background: 'linear-gradient(135deg, rgba(255,255,255,0.02) 49.9%, rgba(255,255,255,0.05) 50%, transparent 50.1%)',
                                                backdropFilter: 'blur(5px)', pointerEvents: 'none'
                                            }} />

                                            {/* Decorative Center Line */}
                                            <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: '2px', background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.3), transparent)', zIndex: 3 }} />

                                            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '600px', height: '600px', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '50%', zIndex: 0 }} />
                                            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '800px', height: '800px', border: '1px dashed rgba(255,255,255,0.05)', borderRadius: '50%', zIndex: 0 }} />

                                            {/* --- CONTENT --- */}
                                            <div style={{
                                                position: 'absolute', inset: 0, zIndex: 20,
                                                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between',
                                                padding: '48px 32px'
                                            }}>
                                                {/* HEADER */}
                                                <div style={{ textAlign: 'center', width: '100%', position: 'relative' }}>
                                                    <div style={{
                                                        backgroundColor: 'rgba(255,255,255,0.1)', padding: '6px 24px', borderRadius: '100px',
                                                        display: 'inline-block', marginBottom: '24px', border: '1px solid rgba(255,255,255,0.2)'
                                                    }}>
                                                        <span style={{ color: colors.gold, fontWeight: 700, letterSpacing: '4px', textTransform: 'uppercase', fontSize: '14px' }}>25ème Anniversaire ARC</span>
                                                    </div>
                                                    <div style={{
                                                        fontFamily: sHeadingFont, fontSize: '144px', fontWeight: 900, lineHeight: 0.85,
                                                        color: '#fff', textTransform: 'uppercase', letterSpacing: '-2px',
                                                        textShadow: '0 10px 30px rgba(0,0,0,0.5)'
                                                    }}>
                                                        MATCH DAY
                                                    </div>
                                                </div>

                                                {/* MAIN BATTLEFIELD */}
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', gap: '48px', flex: 1 }}>
                                                    {/* Team A */}
                                                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', textAlign: 'right', gap: '24px' }}>
                                                        <div style={{ backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: '24px', padding: '32px', border: `1px solid ${activeColor}40`, boxShadow: `0 20px 40px rgba(0,0,0,0.5)` }}>
                                                            <div style={{ width: '280px', height: '280px', filter: `drop-shadow(0 0 30px ${activeColor}80)` }}>
                                                                {latestTeamA.logo && <img className="export-logo-3d" src={latestTeamA.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                                                            </div>
                                                        </div>
                                                        <h2 style={{ fontSize: '56px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', marginBottom: 0, lineHeight: 1 }}>
                                                            {latestTeamA.name}
                                                        </h2>
                                                    </div>

                                                    {/* VS Graphic */}
                                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 20 }}>
                                                        <div style={{
                                                            width: '120px', height: '120px', borderRadius: '50%', backgroundColor: colors.gold,
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            boxShadow: `0 0 40px ${colors.gold}80, inset 0 -4px 10px rgba(0,0,0,0.3)`
                                                        }}>
                                                            <span style={{ fontSize: '48px', fontWeight: 900, fontStyle: 'italic', color: '#000', fontFamily: sHeadingFont }}>VS</span>
                                                        </div>
                                                    </div>

                                                    {/* Team B */}
                                                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', textAlign: 'left', gap: '24px' }}>
                                                        <div style={{ backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: '24px', padding: '32px', border: `1px solid ${latestTeamB.colorPrimary || activeSecondary}40`, boxShadow: `0 20px 40px rgba(0,0,0,0.5)` }}>
                                                            <div style={{ width: '280px', height: '280px', filter: `drop-shadow(0 0 30px ${latestTeamB.colorPrimary || activeSecondary}80)` }}>
                                                                {latestTeamB.logo && <img className="export-logo-3d" src={latestTeamB.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                                                            </div>
                                                        </div>
                                                        <h2 style={{ fontSize: '56px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', marginBottom: 0, lineHeight: 1 }}>
                                                            {latestTeamB.name}
                                                        </h2>
                                                    </div>
                                                </div>

                                                {/* FOOTER */}
                                                <div style={{
                                                    display: 'flex', gap: '40px', backgroundColor: 'rgba(255,255,255,0.05)',
                                                    backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)',
                                                    padding: '24px 64px', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
                                                }}>
                                                    {[
                                                        { icon: "📅", label: "Date", value: formattedDate },
                                                        { icon: "⏰", label: "Heure", value: formattedTime },
                                                        { icon: "📍", label: "Lieu", value: match.venue || 'Lara Vatofotsy' }
                                                    ].map((item, idx) => (
                                                        <React.Fragment key={idx}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                                <div style={{ width: '48px', height: '48px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>
                                                                    {item.icon}
                                                                </div>
                                                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                                    <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '1px' }}>{item.label}</span>
                                                                    <span style={{ fontSize: '24px', color: '#fff', fontWeight: 700 }}>{item.value}</span>
                                                                </div>
                                                            </div>
                                                            {idx < 2 && <div style={{ width: '1px', backgroundColor: 'rgba(255,255,255,0.2)', height: '48px', margin: 'auto 0' }} />}
                                                        </React.Fragment>
                                                    ))}
                                                </div>

                                                {/* Brand Footer */}
                                                <div style={{ position: 'absolute', bottom: '32px', right: '32px', display: 'flex', alignItems: 'center', gap: '20px', opacity: 0.9 }}>
                                                    <img src={tournamentLogo} style={{ height: '60px' }} />
                                                    <div style={{ height: '40px', width: '2px', backgroundColor: 'rgba(255,255,255,0.2)' }}></div>
                                                    <img src={malagasyLogo} style={{ height: '50px' }} />
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    {/* ======================== NEON GLOW DESIGN ======================== */}
                                    {matchdayDesign === 'neon' && (
                                        <>
                                            {/* Dark Base */}
                                            <div style={{ position: 'absolute', inset: 0, backgroundColor: '#030712', zIndex: 0 }} />

                                            {/* Neon Grid Background */}
                                            <div style={{
                                                position: 'absolute', inset: 0, zIndex: 1, opacity: 0.15,
                                                background: `
                                            linear-gradient(rgba(139, 92, 246, 0.3) 1px, transparent 1px),
                                            linear-gradient(90deg, rgba(139, 92, 246, 0.3) 1px, transparent 1px)
                                        `,
                                                backgroundSize: '60px 60px'
                                            }} />

                                            {/* Glowing Orbs */}
                                            <div style={{ position: 'absolute', top: '-20%', left: '-10%', width: '600px', height: '600px', borderRadius: '50%', background: `radial-gradient(circle, ${activeColor}40, transparent 70%)`, zIndex: 2, filter: 'blur(80px)' }} />
                                            <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', width: '600px', height: '600px', borderRadius: '50%', background: `radial-gradient(circle, ${latestTeamB.colorPrimary || '#8b5cf6'}40, transparent 70%)`, zIndex: 2, filter: 'blur(80px)' }} />

                                            {/* Content */}
                                            <div style={{ position: 'absolute', inset: 0, zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '64px 48px' }}>

                                                {/* Neon Title */}
                                                <div style={{ textAlign: 'center' }}>
                                                    <div style={{
                                                        fontFamily: sHeadingFont, fontSize: '96px', fontWeight: 900,
                                                        color: '#fff', textTransform: 'uppercase', letterSpacing: '15px',
                                                        textShadow: `0 0 20px ${activeColor}, 0 0 40px ${activeColor}, 0 0 80px ${activeColor}40`
                                                    }}>
                                                        MATCH DAY
                                                    </div>
                                                    <div style={{
                                                        marginTop: '16px', fontSize: '24px', color: '#8b5cf6',
                                                        letterSpacing: '12px', fontWeight: 300, textTransform: 'uppercase'
                                                    }}>
                                                        25ème Anniversaire ARC
                                                    </div>
                                                </div>

                                                {/* Teams Section */}
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', gap: '64px' }}>
                                                    {/* Team A */}
                                                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
                                                        <div style={{
                                                            width: '300px', height: '300px', borderRadius: '24px',
                                                            background: `linear-gradient(135deg, ${activeColor}, ${activeColor}80)`,
                                                            padding: '10px', boxShadow: `0 0 80px ${activeColor}70, 0 0 40px ${activeColor}40`
                                                        }}>
                                                            <div style={{ width: '100%', height: '100%', borderRadius: '16px', backgroundColor: '#030712', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '25px' }}>
                                                                {latestTeamA.logo && <img className="export-logo-3d" src={latestTeamA.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                                                            </div>
                                                        </div>
                                                        <div style={{ fontSize: '40px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', textAlign: 'center' }}>
                                                            {latestTeamA.name}
                                                        </div>
                                                    </div>

                                                    {/* VS */}
                                                    <div style={{
                                                        fontSize: '128px', fontWeight: 900, fontStyle: 'italic',
                                                        background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                                                        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                                                        textShadow: 'none', boxShadow: 'none'
                                                    }}>
                                                        VS
                                                    </div>

                                                    {/* Team B */}
                                                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
                                                        <div style={{
                                                            width: '300px', height: '300px', borderRadius: '24px',
                                                            background: `linear-gradient(135deg, ${latestTeamB.colorPrimary || '#8b5cf6'}, ${latestTeamB.colorPrimary || '#8b5cf6'}80)`,
                                                            padding: '10px', boxShadow: `0 0 80px ${latestTeamB.colorPrimary || '#8b5cf6'}70, 0 0 40px ${latestTeamB.colorPrimary || '#8b5cf6'}40`
                                                        }}>
                                                            <div style={{ width: '100%', height: '100%', borderRadius: '16px', backgroundColor: '#030712', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '25px' }}>
                                                                {latestTeamB.logo && <img className="export-logo-3d" src={latestTeamB.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                                                            </div>
                                                        </div>
                                                        <div style={{ fontSize: '40px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', textAlign: 'center' }}>
                                                            {latestTeamB.name}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Info Bar */}
                                                <div style={{
                                                    display: 'flex', gap: '48px', padding: '24px 48px',
                                                    background: 'rgba(139, 92, 246, 0.2)', border: '1px solid rgba(139, 92, 246, 0.3)',
                                                    borderRadius: '16px'
                                                }}>
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: '14px', color: '#8b5cf6', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px' }}>Date</div>
                                                        <div style={{ fontSize: '22px', color: '#fff', fontWeight: 700, marginTop: '4px' }}>{formattedDate}</div>
                                                    </div>
                                                    <div style={{ width: '1px', backgroundColor: 'rgba(139, 92, 246, 0.3)' }} />
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: '14px', color: '#8b5cf6', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px' }}>Heure</div>
                                                        <div style={{ fontSize: '22px', color: '#fff', fontWeight: 700, marginTop: '4px' }}>{formattedTime}</div>
                                                    </div>
                                                    <div style={{ width: '1px', backgroundColor: 'rgba(139, 92, 246, 0.3)' }} />
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: '14px', color: '#8b5cf6', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px' }}>Lieu</div>
                                                        <div style={{ fontSize: '22px', color: '#fff', fontWeight: 700, marginTop: '4px' }}>{match.venue || 'Lara Vatofotsy'}</div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Logos */}
                                            <div style={{ position: 'absolute', bottom: '32px', right: '32px', display: 'flex', gap: '16px', zIndex: 30, opacity: 0.7 }}>
                                                <img src={tournamentLogo} style={{ width: '50px' }} />
                                            </div>
                                        </>
                                    )}

                                    {/* ======================== STADIUM DESIGN ======================== */}
                                    {matchdayDesign === 'stadium' && (
                                        <>
                                            {/* Dark Base with Stadium Gradient */}
                                            <div style={{
                                                position: 'absolute', inset: 0, zIndex: 0,
                                                background: `linear-gradient(180deg, #0c1929 0%, #1a365d 40%, #0f172a 100%)`
                                            }} />

                                            {/* Stadium Lights Effect */}
                                            <div style={{ position: 'absolute', top: 0, left: '25%', width: '50%', height: '300px', background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.15) 0%, transparent 70%)', zIndex: 1 }} />

                                            {/* Grass Field Effect at Bottom */}
                                            <div style={{
                                                position: 'absolute', bottom: 0, left: 0, right: 0, height: '200px', zIndex: 2,
                                                background: 'linear-gradient(180deg, transparent 0%, #16a34a20 50%, #16a34a40 100%)'
                                            }} />

                                            {/* Content */}
                                            <div style={{ position: 'absolute', inset: 0, zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px' }}>

                                                {/* Top Badge */}
                                                <div style={{
                                                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                                                    padding: '13px 40px', borderRadius: '4px',
                                                    fontSize: '18px', fontWeight: 800, color: '#000',
                                                    textTransform: 'uppercase', letterSpacing: '4px',
                                                    boxShadow: '0 10px 40px rgba(245, 158, 11, 0.3)'
                                                }}>
                                                    🏟️ Jour de Match
                                                </div>

                                                {/* Main Title */}
                                                <div style={{
                                                    marginTop: '32px', fontFamily: sHeadingFont, fontSize: '80px',
                                                    fontWeight: 900, color: '#fff', textTransform: 'uppercase',
                                                    textAlign: 'center', lineHeight: 1.1, letterSpacing: '3px'
                                                }}>
                                                    MATCH DAY<br />
                                                    <span style={{ fontSize: '48px', color: '#f59e0b', whiteSpace: 'nowrap' }}>25ème Anniversaire ARC</span>
                                                </div>

                                                {/* Teams Battle */}
                                                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-around', width: '100%', marginTop: '32px' }}>
                                                    {/* Team A Block */}
                                                    <div style={{
                                                        background: `linear-gradient(135deg, ${activeColor}, ${activeColor}90)`,
                                                        padding: '48px', borderRadius: '24px',
                                                        boxShadow: `0 25px 70px ${activeColor}50, inset 0 1px 0 rgba(255,255,255,0.1)`,
                                                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '19px'
                                                    }}>
                                                        <div style={{ width: '240px', height: '240px', backgroundColor: '#fff', borderRadius: '24px', padding: '18px', boxShadow: '0 12px 30px rgba(0,0,0,0.3)' }}>
                                                            {latestTeamA.logo && <img className="export-logo-3d" src={latestTeamA.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                                                        </div>
                                                        <div style={{ fontSize: '32px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', textAlign: 'center' }}>
                                                            {latestTeamA.name}
                                                        </div>
                                                    </div>

                                                    {/* VS Badge */}
                                                    <div style={{
                                                        width: '160px', height: '160px',
                                                        background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                                                        borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        boxShadow: '0 20px 60px rgba(239, 68, 68, 0.5), 0 0 40px rgba(239, 68, 68, 0.3)',
                                                        border: '6px solid #fff'
                                                    }}>
                                                        <span style={{ fontSize: '64px', fontWeight: 900, color: '#fff', fontStyle: 'italic' }}>VS</span>
                                                    </div>

                                                    {/* Team B Block */}
                                                    <div style={{
                                                        background: `linear-gradient(135deg, ${latestTeamB.colorPrimary || '#3b82f6'}, ${latestTeamB.colorPrimary || '#3b82f6'}90)`,
                                                        padding: '48px', borderRadius: '24px',
                                                        boxShadow: `0 25px 70px ${latestTeamB.colorPrimary || '#3b82f6'}50, inset 0 1px 0 rgba(255,255,255,0.1)`,
                                                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '19px'
                                                    }}>
                                                        <div style={{ width: '240px', height: '240px', backgroundColor: '#fff', borderRadius: '24px', padding: '18px', boxShadow: '0 12px 30px rgba(0,0,0,0.3)' }}>
                                                            {latestTeamB.logo && <img className="export-logo-3d" src={latestTeamB.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                                                        </div>
                                                        <div style={{ fontSize: '32px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', textAlign: 'center' }}>
                                                            {latestTeamB.name}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Bottom Info */}
                                                <div style={{ display: 'flex', gap: '64px', padding: '24px 64px', backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: '100px', marginBottom: '16px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '13px' }}>
                                                        <span style={{ fontSize: '32px' }}>📅</span>
                                                        <span style={{ color: '#fff', fontSize: '21px', fontWeight: 700, textTransform: 'capitalize' }}>{formattedDate}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '13px' }}>
                                                        <span style={{ fontSize: '32px' }}>⏰</span>
                                                        <span style={{ color: '#f59e0b', fontSize: '24px', fontWeight: 900 }}>{formattedTime}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '13px' }}>
                                                        <span style={{ fontSize: '32px' }}>📍</span>
                                                        <span style={{ color: '#fff', fontSize: '21px', fontWeight: 700 }}>{match.venue || 'Lara Vatofotsy'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    {/* ======================== MINIMAL DESIGN ======================== */}
                                    {matchdayDesign === 'minimal' && (
                                        <>
                                            {/* Clean White/Light Background */}
                                            <div style={{ position: 'absolute', inset: 0, backgroundColor: '#f8fafc', zIndex: 0 }} />

                                            {/* Subtle Team Color Accents */}
                                            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '8px', background: `linear-gradient(90deg, ${activeColor}, ${latestTeamB.colorPrimary || '#3b82f6'})`, zIndex: 1 }} />

                                            {/* Content */}
                                            <div style={{ position: 'absolute', inset: 0, zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px' }}>

                                                {/* Minimal Header */}
                                                <div style={{ textAlign: 'center', marginBottom: '48px' }}>
                                                    <div style={{ fontSize: '16px', color: '#64748b', letterSpacing: '6px', fontWeight: 600, textTransform: 'uppercase' }}>
                                                        25ème Anniversaire ARC
                                                    </div>
                                                    <div style={{ fontSize: '56px', fontWeight: 300, color: '#1e293b', marginTop: '8px', letterSpacing: '-1px' }}>
                                                        Jour de Match
                                                    </div>
                                                </div>

                                                {/* Teams Row */}
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '96px', width: '100%' }}>
                                                    {/* Team A */}
                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '32px' }}>
                                                        <div style={{ width: '280px', height: '280px', boxShadow: `0 8px 24px ${activeColor}30` }}>
                                                            {latestTeamA.logo && <img className="export-logo-3d" src={latestTeamA.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                                                        </div>
                                                        <div style={{ fontSize: '32px', fontWeight: 700, color: '#1e293b', textTransform: 'uppercase', textAlign: 'center' }}>
                                                            {latestTeamA.name}
                                                        </div>
                                                    </div>

                                                    {/* VS */}
                                                    <div style={{
                                                        width: '100px', height: '100px', borderRadius: '50%',
                                                        border: '3px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                    }}>
                                                        <span style={{ fontSize: '32px', fontWeight: 300, color: '#94a3b8' }}>vs</span>
                                                    </div>

                                                    {/* Team B */}
                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '32px' }}>
                                                        <div style={{ width: '280px', height: '280px', boxShadow: `0 8px 24px ${latestTeamB.colorPrimary || '#3b82f6'}30` }}>
                                                            {latestTeamB.logo && <img className="export-logo-3d" src={latestTeamB.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                                                        </div>
                                                        <div style={{ fontSize: '32px', fontWeight: 700, color: '#1e293b', textTransform: 'uppercase', textAlign: 'center' }}>
                                                            {latestTeamB.name}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Info Section */}
                                                <div style={{ marginTop: '64px', display: 'flex', gap: '64px' }}>
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: '14px', color: '#94a3b8', letterSpacing: '2px', textTransform: 'uppercase' }}>Date</div>
                                                        <div style={{ fontSize: '21px', color: '#1e293b', fontWeight: 600, marginTop: '4px', textTransform: 'capitalize' }}>{formattedDate}</div>
                                                    </div>
                                                    <div style={{ width: '1px', backgroundColor: '#e2e8f0' }} />
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: '14px', color: '#94a3b8', letterSpacing: '2px', textTransform: 'uppercase' }}>Heure</div>
                                                        <div style={{ fontSize: '21px', color: '#1e293b', fontWeight: 600, marginTop: '4px' }}>{formattedTime}</div>
                                                    </div>
                                                    <div style={{ width: '1px', backgroundColor: '#e2e8f0' }} />
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: '14px', color: '#94a3b8', letterSpacing: '2px', textTransform: 'uppercase' }}>Lieu</div>
                                                        <div style={{ fontSize: '21px', color: '#1e293b', fontWeight: 600, marginTop: '4px' }}>{match.venue || 'Lara Vatofotsy'}</div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Logo */}
                                            <div style={{ position: 'absolute', bottom: '32px', left: '50%', transform: 'translateX(-50%)', zIndex: 30 }}>
                                                <img src={tournamentLogo} style={{ width: '80px', opacity: 0.5 }} />
                                            </div>
                                        </>
                                    )}

                                    {/* ======================== NEXT MATCH DESIGN (Pro Poster Style) ======================== */}
                                    {matchdayDesign === 'nextmatch' && (() => {
                                        const currentMatchDay = getMatchDay(match.date);
                                        const teamAColor = latestTeamA.colorPrimary || '#1e40af';
                                        const teamBColor = latestTeamB.colorPrimary || '#16a34a';
                                        const dominantColor = activeTab === 'A' ? teamAColor : teamBColor;
                                        const dominantSecondary = activeTab === 'A' ? (latestTeamA.colorSecondary || '#fbbf24') : (latestTeamB.colorSecondary || '#60a5fa');
                                        const dominantTertiary = activeTab === 'A' ? (latestTeamA.colorTertiary || '#0f172a') : (latestTeamB.colorTertiary || '#0f172a');

                                        return (
                                            <>
                                                {/* === BASE: Dark background === */}
                                                <div style={{ position: 'absolute', inset: 0, zIndex: 0, background: '#0a0a12' }} />

                                                {/* === TEAM PHOTO: Full width, centered === */}
                                                {(playerPhotoA || teamPhotoA || playerPhotoB || teamPhotoB) && (
                                                    <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
                                                        <img
                                                            src={teamPhotoA || playerPhotoA || teamPhotoB || playerPhotoB}
                                                            style={{
                                                                width: '100%', height: '100%',
                                                                objectFit: (teamPhotoA || teamPhotoB) ? 'cover' : 'contain',
                                                                objectPosition: (teamPhotoA || teamPhotoB) ? 'center 30%' : 'center center',
                                                                filter: 'brightness(0.85) contrast(1.05) saturate(1.1)'
                                                            }}
                                                        />
                                                    </div>
                                                )}

                                                {/* === COLOR OVERLAY: Team color tint === */}
                                                <div style={{
                                                    position: 'absolute', inset: 0, zIndex: 2,
                                                    background: `linear-gradient(160deg, ${dominantColor}60 0%, transparent 50%, ${dominantColor}30 100%)`,
                                                    mixBlendMode: 'multiply'
                                                }} />

                                                {/* === GRADIENT OVERLAYS for text readability === */}
                                                {/* Top gradient */}
                                                <div style={{
                                                    position: 'absolute', top: 0, left: 0, right: 0, height: '30%', zIndex: 3,
                                                    background: 'linear-gradient(to bottom, rgba(10,10,18,0.85) 0%, rgba(10,10,18,0.4) 60%, transparent 100%)'
                                                }} />
                                                {/* Bottom gradient — strong */}
                                                <div style={{
                                                    position: 'absolute', bottom: 0, left: 0, right: 0, height: '55%', zIndex: 3,
                                                    background: 'linear-gradient(to top, rgba(10,10,18,0.98) 0%, rgba(10,10,18,0.85) 35%, rgba(10,10,18,0.4) 65%, transparent 100%)'
                                                }} />

                                                {/* === GEOMETRIC ACCENTS === */}
                                                <div style={{ position: 'absolute', inset: 0, zIndex: 4, overflow: 'hidden', pointerEvents: 'none' }}>
                                                    {/* Diagonal accent stripe */}
                                                    <div style={{
                                                        position: 'absolute', top: '-20%', right: '22%', width: '3px', height: '140%',
                                                        background: `linear-gradient(180deg, transparent, ${dominantSecondary}80, transparent)`,
                                                        transform: 'rotate(-15deg)'
                                                    }} />
                                                    <div style={{
                                                        position: 'absolute', top: '-20%', right: '24%', width: '1px', height: '140%',
                                                        background: `linear-gradient(180deg, transparent, rgba(255,255,255,0.15), transparent)`,
                                                        transform: 'rotate(-15deg)'
                                                    }} />
                                                    {/* Corner triangle accent */}
                                                    <div style={{
                                                        position: 'absolute', bottom: 0, right: 0,
                                                        width: '100%', height: '100%',
                                                        clipPath: 'polygon(100% 75%, 100% 100%, 85% 100%)',
                                                        background: dominantColor, opacity: 0.3
                                                    }} />
                                                    <div style={{
                                                        position: 'absolute', top: 0, left: 0,
                                                        width: '100%', height: '100%',
                                                        clipPath: 'polygon(0 0, 6% 0, 0 10%)',
                                                        background: dominantSecondary, opacity: 0.4
                                                    }} />
                                                </div>

                                                {/* ============== CONTENT OVERLAY ============== */}
                                                <div style={{
                                                    position: 'absolute', inset: 0, zIndex: 20,
                                                    display: 'flex', flexDirection: 'column',
                                                    pointerEvents: 'none'
                                                }}>

                                                    {/* === TOP BAR === */}
                                                    <div style={{
                                                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                                        padding: '28px 36px'
                                                    }}>
                                                        {/* Left: Tournament logo */}
                                                        <div style={{
                                                            display: 'flex', alignItems: 'center', gap: '14px',
                                                            background: 'rgba(0,0,0,0.4)', padding: '10px 20px', borderRadius: '14px',
                                                            border: '1px solid rgba(255,255,255,0.1)'
                                                        }}>
                                                            <img src={tournamentLogo} style={{ height: '40px' }} />
                                                            <div style={{ width: '1px', height: '28px', background: 'rgba(255,255,255,0.15)' }} />
                                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                                <span style={{
                                                                    fontSize: '10px', color: 'rgba(255,255,255,0.5)',
                                                                    textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700
                                                                }}>25ème Anniversaire</span>
                                                                <span style={{
                                                                    fontSize: '14px', color: '#fff', fontWeight: 800,
                                                                    textTransform: 'uppercase', letterSpacing: '1px'
                                                                }}>ARC</span>
                                                            </div>
                                                        </div>

                                                        {/* Center: Journée badge */}
                                                        <div style={{
                                                            background: dominantColor, padding: '8px 28px', borderRadius: '10px',
                                                            display: 'flex', flexDirection: 'column', alignItems: 'center',
                                                            boxShadow: `0 8px 25px ${dominantColor}60`,
                                                            border: '1px solid rgba(255,255,255,0.2)'
                                                        }}>
                                                            <span style={{
                                                                fontSize: '10px', color: 'rgba(255,255,255,0.8)',
                                                                textTransform: 'uppercase', letterSpacing: '3px', fontWeight: 700
                                                            }}>Journée</span>
                                                            <span style={{
                                                                fontSize: '36px', color: '#fff', fontWeight: 900,
                                                                fontFamily: sHeadingFont, lineHeight: 1
                                                            }}>{journeeNum}</span>
                                                        </div>

                                                        {/* Right: Team logos */}
                                                        <div style={{
                                                            display: 'flex', alignItems: 'center', gap: '12px',
                                                            background: 'rgba(0,0,0,0.4)', padding: '10px 16px', borderRadius: '14px',
                                                            border: '1px solid rgba(255,255,255,0.1)'
                                                        }}>
                                                            <img src={malagasyLogo} style={{ height: '40px' }} />
                                                            {activeTeam.logo && (
                                                                <img className="export-logo-3d" src={activeTeam.logo} style={{
                                                                    height: '44px', filter: `drop-shadow(0 0 10px ${dominantSecondary}40)`
                                                                }} />
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* === GIANT "NEXT MATCH" TYPOGRAPHY — centered === */}
                                                    <div style={{
                                                        display: 'flex', flexDirection: 'column', alignItems: 'center',
                                                        marginTop: '10px', position: 'relative'
                                                    }}>
                                                        {/* Background outline text */}
                                                        <div style={{
                                                            position: 'absolute', top: '-5px', left: '50%', transform: 'translateX(-50%)',
                                                            fontFamily: sHeadingFont, fontSize: '120px', fontWeight: 900,
                                                            fontStyle: 'italic', lineHeight: 0.85,
                                                            color: 'transparent', WebkitTextStroke: '2px rgba(255,255,255,0.08)',
                                                            textTransform: 'uppercase', letterSpacing: '-4px',
                                                            whiteSpace: 'nowrap', pointerEvents: 'none'
                                                        }}>
                                                            NEXT MATCH
                                                        </div>
                                                        {/* Foreground text */}
                                                        <div style={{
                                                            fontFamily: sHeadingFont, fontSize: '80px', fontWeight: 900,
                                                            fontStyle: 'italic', lineHeight: 0.85, color: '#fff',
                                                            textTransform: 'uppercase', letterSpacing: '-2px',
                                                            textShadow: `4px 4px 0 rgba(0,0,0,0.4), 0 0 40px ${dominantColor}60`,
                                                            textAlign: 'center'
                                                        }}>
                                                            NEXT
                                                        </div>
                                                        <div style={{
                                                            fontFamily: sHeadingFont, fontSize: '100px', fontWeight: 900,
                                                            fontStyle: 'italic', lineHeight: 0.82, color: '#fff',
                                                            textTransform: 'uppercase', letterSpacing: '-3px',
                                                            textShadow: `6px 6px 0 rgba(0,0,0,0.4), 0 0 50px ${dominantColor}60`,
                                                            textAlign: 'center'
                                                        }}>
                                                            MATCH
                                                        </div>
                                                    </div>

                                                    {/* SPACER */}
                                                    <div style={{ flex: 1 }} />

                                                    {/* === BOTTOM SECTION: Teams + Info === */}
                                                    <div style={{ padding: '0 40px 0', display: 'flex', flexDirection: 'column', gap: '20px' }}>

                                                        {/* --- TEAM MATCHUP ROW --- */}
                                                        <div style={{
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            gap: '28px', width: '100%'
                                                        }}>
                                                            {/* Team A */}
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1, justifyContent: 'flex-end' }}>
                                                                <div style={{ textAlign: 'right' }}>
                                                                    <div style={{
                                                                        fontSize: latestTeamA.name?.length > 20 ? '20px' : latestTeamA.name?.length > 12 ? '26px' : '32px',
                                                                        fontWeight: 900, fontFamily: sHeadingFont,
                                                                        color: '#fff', textTransform: 'uppercase', lineHeight: 1.1,
                                                                        letterSpacing: '2px', maxWidth: '300px', whiteSpace: 'normal',
                                                                        textShadow: '2px 2px 6px rgba(0,0,0,0.5)'
                                                                    }}>
                                                                        {latestTeamA.name}
                                                                    </div>
                                                                </div>
                                                                {latestTeamA.logo && (
                                                                    <div style={{
                                                                        width: '72px', height: '72px', borderRadius: '16px',
                                                                        background: 'rgba(255,255,255,0.1)', padding: '8px',
                                                                        border: `2px solid ${teamAColor}80`,
                                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                        flexShrink: 0
                                                                    }}>
                                                                        <img src={latestTeamA.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* VS Circle */}
                                                            <div style={{
                                                                width: '72px', height: '72px', borderRadius: '50%',
                                                                background: `linear-gradient(135deg, ${dominantSecondary}, ${dominantColor})`,
                                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                boxShadow: `0 8px 30px ${dominantSecondary}50, inset 0 1px 0 rgba(255,255,255,0.3)`,
                                                                flexShrink: 0
                                                            }}>
                                                                <span style={{
                                                                    fontSize: '28px', fontWeight: 900, color: '#fff',
                                                                    fontStyle: 'italic', fontFamily: sHeadingFont,
                                                                    textShadow: '1px 1px 3px rgba(0,0,0,0.3)'
                                                                }}>VS</span>
                                                            </div>

                                                            {/* Team B */}
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
                                                                {latestTeamB.logo && (
                                                                    <div style={{
                                                                        width: '72px', height: '72px', borderRadius: '16px',
                                                                        background: 'rgba(255,255,255,0.1)', padding: '8px',
                                                                        border: `2px solid ${teamBColor}80`,
                                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                        flexShrink: 0
                                                                    }}>
                                                                        <img src={latestTeamB.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                                                    </div>
                                                                )}
                                                                <div style={{ textAlign: 'left' }}>
                                                                    <div style={{
                                                                        fontSize: latestTeamB.name?.length > 20 ? '20px' : latestTeamB.name?.length > 12 ? '26px' : '32px',
                                                                        fontWeight: 900, fontFamily: sHeadingFont,
                                                                        color: '#fff', textTransform: 'uppercase', lineHeight: 1.1,
                                                                        letterSpacing: '2px', maxWidth: '300px', whiteSpace: 'normal',
                                                                        textShadow: '2px 2px 6px rgba(0,0,0,0.5)'
                                                                    }}>
                                                                        {latestTeamB.name}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* --- INFO BAR --- */}
                                                        <div style={{
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '32px',
                                                            background: 'rgba(0,0,0,0.4)', padding: '16px 40px', borderRadius: '16px',
                                                            border: '1px solid rgba(255,255,255,0.1)'
                                                        }}>
                                                            <div style={{ textAlign: 'center' }}>
                                                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700 }}>📅 Date</div>
                                                                <div style={{ fontSize: '18px', color: '#fff', fontWeight: 800, textTransform: 'capitalize', marginTop: '2px' }}>{formattedDate}</div>
                                                            </div>
                                                            <div style={{ width: '1px', height: '36px', background: 'rgba(255,255,255,0.15)' }} />
                                                            <div style={{ textAlign: 'center' }}>
                                                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700 }}>⏰ Coup d'envoi</div>
                                                                <div style={{ fontSize: '20px', color: colors.gold, fontWeight: 900, marginTop: '2px', fontFamily: sHeadingFont }}>{formattedTime}</div>
                                                            </div>
                                                            <div style={{ width: '1px', height: '36px', background: 'rgba(255,255,255,0.15)' }} />
                                                            <div style={{ textAlign: 'center' }}>
                                                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700 }}>📍 Lieu</div>
                                                                <div style={{ fontSize: '16px', color: '#fff', fontWeight: 700, marginTop: '2px' }}>{match.venue || 'Lara Vatofotsy'}</div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* === BOTTOM FOOTER STRIP === */}
                                                    <div style={{
                                                        background: dominantColor,
                                                        padding: '12px 32px', marginTop: '20px',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        gap: '20px'
                                                    }}>
                                                        <img src={tournamentLogo} style={{ height: '24px', opacity: 0.8 }} />
                                                        <span style={{
                                                            color: 'rgba(255,255,255,0.7)', fontSize: '11px',
                                                            letterSpacing: '4px', fontWeight: 700, textTransform: 'uppercase'
                                                        }}>
                                                            25ème Anniversaire • Antsirabe Rugby Club
                                                        </span>
                                                        <img src={malagasyLogo} style={{ height: '24px', opacity: 0.8 }} />
                                                    </div>
                                                </div>
                                            </>
                                        );
                                    })()}

                                    {/* ======================== OVERLAY DESIGN ======================== */}
                                    {matchdayDesign === 'overlay' && (() => {
                                        const teamAColor = latestTeamA.colorPrimary || '#ea580c';
                                        const teamBColor = latestTeamB.colorPrimary || '#16a34a';
                                        const dominantColor = activeTab === 'A' ? teamAColor : teamBColor;

                                        return (
                                            <>
                                                <div style={{ position: 'absolute', inset: 0, backgroundColor: '#000', zIndex: 0 }} />

                                                {/* Background Image Black and White */}
                                                {(playerPhotoA || teamPhotoA || playerPhotoB || teamPhotoB) && (
                                                    <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
                                                        <img
                                                            src={teamPhotoA || playerPhotoA || teamPhotoB || playerPhotoB}
                                                            style={{
                                                                width: '100%', height: '100%',
                                                                objectFit: (teamPhotoA || teamPhotoB) ? 'cover' : 'contain',
                                                                objectPosition: (teamPhotoA || teamPhotoB) ? 'center 30%' : 'center center',
                                                                filter: 'grayscale(100%) contrast(1.1) brightness(0.9)',
                                                            }}
                                                        />
                                                    </div>
                                                )}

                                                {/* Color Gradients for top and bottom */}
                                                <div style={{
                                                    position: 'absolute', inset: 0, zIndex: 2,
                                                    background: `linear-gradient(to bottom, ${dominantColor}e6 0%, ${dominantColor}66 20%, transparent 40%, transparent 60%, ${dominantColor}99 80%, ${dominantColor}e6 100%)`,
                                                    mixBlendMode: 'multiply'
                                                }} />
                                                <div style={{
                                                    position: 'absolute', inset: 0, zIndex: 3,
                                                    background: `linear-gradient(to bottom, ${dominantColor}b3 0%, transparent 25%, transparent 65%, ${dominantColor}cc 100%)`,
                                                    mixBlendMode: 'overlay'
                                                }} />

                                                {/* Extra dimming for bottom text readability */}
                                                <div style={{
                                                    position: 'absolute', bottom: 0, left: 0, right: 0, height: '20%', zIndex: 4,
                                                    background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 100%)',
                                                }} />

                                                {/* Subtle scratch/noise overlay */}
                                                <div style={{
                                                    position: 'absolute', inset: 0, zIndex: 5,
                                                    backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\\"0 0 200 200\\" xmlns=\\"http://www.w3.org/2000/svg\\"%3E%3Cfilter id=\\"noiseFilter\\"%3E%3CfeTurbulence type=\\"fractalNoise\\" baseFrequency=\\"0.85\\" numOctaves=\\"3\\" stitchTiles=\\"stitch\\"/%3E%3C/filter%3E%3Crect width=\\"100%25\\" height=\\"100%25\\" filter=\\"url(%23noiseFilter)\\"/%3E%3C/svg%3E")',
                                                    opacity: 0.1,
                                                    mixBlendMode: 'overlay',
                                                    pointerEvents: 'none'
                                                }} />

                                                <div style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '40px' }}>
                                                    {/* Top Section */}
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                        {/* Optional Top Left branding or leave empty */}
                                                        <div></div>

                                                        {/* Top Right Date/Logo Box */}
                                                        <div style={{
                                                            display: 'flex', flexDirection: 'column', alignItems: 'center',
                                                            border: '2px solid rgba(255,255,255,0.7)', padding: '12px 18px',
                                                            background: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(4px)'
                                                        }}>
                                                            <div style={{ fontSize: '38px', fontWeight: 900, color: '#fff', lineHeight: 0.9, fontFamily: sHeadingFont }}>
                                                                {new Date(match.date).getDate()}
                                                            </div>
                                                            <div style={{ fontSize: '20px', fontWeight: 800, color: '#fff', textTransform: 'uppercase', marginTop: '2px' }}>
                                                                {new Date(match.date).toLocaleDateString('fr-FR', { month: 'short' })}
                                                            </div>
                                                            <div style={{ width: '100%', height: '2px', backgroundColor: 'rgba(255,255,255,0.7)', margin: '12px 0' }} />
                                                            <img src={tournamentLogo} style={{ width: '45px', height: '45px', objectFit: 'contain', filter: 'brightness(0) invert(1)' }} />
                                                        </div>
                                                    </div>

                                                    {/* Bottom area with Team names and MATCH text */}
                                                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', paddingBottom: '10px' }}>

                                                        {/* Team Matchup Line */}
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', zIndex: 20 }}>
                                                            <div style={{ fontSize: '24px', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '4px' }}>
                                                                {latestTeamA.name}
                                                            </div>
                                                            {latestTeamA.logo && <img src={latestTeamA.logo} style={{ height: '45px', objectFit: 'contain', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))' }} />}
                                                            <div style={{ fontSize: '22px', fontWeight: 900, color: 'rgba(255,255,255,0.5)', fontStyle: 'italic', padding: '0 10px' }}>
                                                                VS
                                                            </div>
                                                            {latestTeamB.logo && <img src={latestTeamB.logo} style={{ height: '45px', objectFit: 'contain', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))' }} />}
                                                            <div style={{ fontSize: '24px', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '4px' }}>
                                                                {latestTeamB.name}
                                                            </div>
                                                        </div>

                                                        {/* Giant MATCH Text */}
                                                        <div style={{
                                                            fontSize: '250px',
                                                            fontWeight: 400,
                                                            fontFamily: '"Playfair Display", "Times New Roman", Times, serif',
                                                            color: 'rgba(255, 255, 255, 0.95)',
                                                            lineHeight: 0.8,
                                                            marginTop: '10px',
                                                            marginBottom: '20px',
                                                            letterSpacing: '-2px',
                                                            textTransform: 'uppercase',
                                                            zIndex: 15,
                                                            textShadow: '0 10px 40px rgba(0,0,0,0.6)',
                                                            textAlign: 'center'
                                                        }}>
                                                            MATCH
                                                        </div>

                                                        {/* Footer Venue & Info */}
                                                        <div style={{ textAlign: 'center', zIndex: 20 }}>
                                                            <div style={{ fontSize: '16px', fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '4px', textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
                                                                {match.venue || 'LARA VATOFOTSY'}
                                                            </div>
                                                            <div style={{ fontSize: '15px', fontWeight: 600, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '3px', marginTop: '8px', textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
                                                                Journée {journeeNum} • {formattedTime}
                                                            </div>
                                                        </div>

                                                    </div>
                                                </div>
                                            </>
                                        );
                                    })()}
                                </>
                            )}

                            {/* =================================================================================
                        EXISTING MODES: DUEL & SINGLE (UPDATED & REFINED)
                       ================================================================================= */}
                            {(visualMode === 'duel' || visualMode === 'single') && (
                                <>
                                    {/* =================================================================================
                                MODE: DUEL - Multiple Premium Designs
                               ================================================================================= */}
                                    {visualMode === 'duel' && (
                                        <>
                                            {/* ======================== CLASH DESIGN (Game Day Pro) ======================== */}
                                            {duelDesign === 'clash' && (
                                                <>
                                                    {/* --- DARK BASE --- */}
                                                    <div style={{ position: 'absolute', inset: 0, backgroundColor: '#08080f', zIndex: 0 }}>
                                                        {/* Subtle dot pattern */}
                                                        <div style={{
                                                            position: 'absolute', inset: 0, opacity: 0.04,
                                                            backgroundImage: 'radial-gradient(rgba(255,255,255,0.3) 1px, transparent 1px)',
                                                            backgroundSize: '24px 24px'
                                                        }} />
                                                    </div>

                                                    {/* --- TEAM A SIDE (Left) --- */}
                                                    <div style={{
                                                        position: 'absolute', top: 0, left: 0, width: '50%', height: '100%', zIndex: 1,
                                                        background: `linear-gradient(160deg, ${activeColor}30 0%, transparent 60%)`
                                                    }} />

                                                    {/* --- TEAM B SIDE (Right) --- */}
                                                    <div style={{
                                                        position: 'absolute', top: 0, right: 0, width: '50%', height: '100%', zIndex: 1,
                                                        background: `linear-gradient(200deg, ${latestTeamB.colorPrimary || '#3b82f6'}30 0%, transparent 60%)`
                                                    }} />

                                                    {/* --- DIAGONAL SEPARATOR --- */}
                                                    <div style={{
                                                        position: 'absolute', top: 0, left: '50%', width: '120px', height: '100%',
                                                        transform: 'translateX(-50%) skewX(-8deg)',
                                                        background: 'linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0.03))',
                                                        zIndex: 4
                                                    }} />
                                                    <div style={{
                                                        position: 'absolute', top: 0, left: '50%', width: '3px', height: '100%',
                                                        transform: 'translateX(-50%) skewX(-8deg)',
                                                        background: `linear-gradient(180deg, ${activeColor}, #fff, ${latestTeamB.colorPrimary || '#3b82f6'})`,
                                                        boxShadow: '0 0 30px rgba(255,255,255,0.3)',
                                                        zIndex: 5
                                                    }} />

                                                    {/* --- Geometric accent triangles --- */}
                                                    <div style={{
                                                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 2,
                                                        clipPath: 'polygon(0 0, 8% 0, 3% 15%)',
                                                        background: activeColor, opacity: 0.6
                                                    }} />
                                                    <div style={{
                                                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 2,
                                                        clipPath: 'polygon(100% 100%, 92% 100%, 97% 85%)',
                                                        background: latestTeamB.colorPrimary || '#3b82f6', opacity: 0.6
                                                    }} />

                                                    {/* --- PLAYER/TEAM PHOTOS --- */}
                                                    <div style={{ position: 'absolute', inset: 0, zIndex: 3 }}>
                                                        {/* Team A / Player A - Left side */}
                                                        {(playerPhotoA || teamPhotoA) && (
                                                            <div style={{
                                                                position: 'absolute', bottom: 0, left: 0, width: '52%', height: teamPhotoA ? '100%' : '88%',
                                                                filter: 'drop-shadow(15px 0 40px rgba(0,0,0,0.6))'
                                                            }}>
                                                                <img src={teamPhotoA || playerPhotoA} style={{
                                                                    width: '100%', height: '100%',
                                                                    objectFit: teamPhotoA ? 'cover' : 'contain',
                                                                    objectPosition: teamPhotoA ? 'center top' : 'bottom center',
                                                                }} />
                                                            </div>
                                                        )}
                                                        {/* Team B / Player B - Right side (mirrored) */}
                                                        {(playerPhotoB || teamPhotoB) && (
                                                            <div style={{
                                                                position: 'absolute', bottom: 0, right: 0, width: '52%', height: teamPhotoB ? '100%' : '88%',
                                                                filter: 'drop-shadow(-15px 0 40px rgba(0,0,0,0.6))'
                                                            }}>
                                                                <img src={teamPhotoB || playerPhotoB} style={{
                                                                    width: '100%', height: '100%',
                                                                    objectFit: teamPhotoB ? 'cover' : 'contain',
                                                                    objectPosition: teamPhotoB ? 'center top' : 'bottom center',
                                                                    transform: teamPhotoB ? 'none' : 'scaleX(-1)'
                                                                }} />
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* --- BOTTOM GRADIENT for text readability --- */}
                                                    <div style={{
                                                        position: 'absolute', bottom: 0, left: 0, right: 0, height: '45%', zIndex: 6,
                                                        background: 'linear-gradient(to top, rgba(8,8,15,0.98) 0%, rgba(8,8,15,0.7) 50%, transparent 100%)',
                                                        pointerEvents: 'none'
                                                    }} />
                                                    {/* Top gradient */}
                                                    <div style={{
                                                        position: 'absolute', top: 0, left: 0, right: 0, height: '20%', zIndex: 6,
                                                        background: 'linear-gradient(to bottom, rgba(8,8,15,0.6) 0%, transparent 100%)',
                                                        pointerEvents: 'none'
                                                    }} />

                                                    {/* === CONTENT OVERLAY === */}
                                                    <div style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', flexDirection: 'column', padding: '40px 48px', pointerEvents: 'none' }}>

                                                        {/* --- TOP BAR --- */}
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                            {/* Left: Tournament badge */}
                                                            <div style={{
                                                                display: 'flex', alignItems: 'center', gap: '12px',
                                                                background: 'rgba(0,0,0,0.4)', padding: '8px 20px', borderRadius: '30px',
                                                                border: '1px solid rgba(255,255,255,0.1)'
                                                            }}>
                                                                <img src={tournamentLogo} style={{ height: '32px' }} />
                                                                <span style={{ color: colors.gold, fontWeight: 800, fontSize: '13px', letterSpacing: '2px', textTransform: 'uppercase' }}>
                                                                    Journée {journeeNum}
                                                                </span>
                                                            </div>

                                                            {/* Center: Date badge */}
                                                            <div style={{
                                                                background: 'rgba(255,255,255,0.1)', padding: '8px 24px', borderRadius: '8px',
                                                                border: '1px solid rgba(255,255,255,0.15)',
                                                                display: 'flex', alignItems: 'center', gap: '12px'
                                                            }}>
                                                                <span style={{ fontSize: '14px', fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '2px' }}>
                                                                    {formattedDate}
                                                                </span>
                                                                <div style={{ width: '4px', height: '4px', background: colors.gold, borderRadius: '50%' }} />
                                                                <span style={{ fontSize: '16px', fontWeight: 900, color: colors.gold }}>
                                                                    {formattedTime}
                                                                </span>
                                                            </div>

                                                            {/* Right: logos */}
                                                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                                                <img src={malagasyLogo} style={{ height: '32px', opacity: 0.7 }} />
                                                            </div>
                                                        </div>

                                                        {/* --- TEAM LOGOS (on their sides) --- */}
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', padding: '0 24px' }}>
                                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                                                {latestTeamA.logo && (
                                                                    <div style={{
                                                                        width: '80px', height: '80px', borderRadius: '16px',
                                                                        background: 'rgba(0,0,0,0.4)', padding: '10px',
                                                                        border: `2px solid ${activeColor}60`,
                                                                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                                    }}>
                                                                        <img src={latestTeamA.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                                                    </div>
                                                                )}
                                                                <span style={{
                                                                    color: '#fff', fontWeight: 800, fontSize: '14px',
                                                                    textTransform: 'uppercase', letterSpacing: '2px'
                                                                }}>
                                                                    {latestTeamA.abbreviation || latestTeamA.name?.slice(0, 4).toUpperCase()}
                                                                </span>
                                                            </div>

                                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                                                {latestTeamB.logo && (
                                                                    <div style={{
                                                                        width: '80px', height: '80px', borderRadius: '16px',
                                                                        background: 'rgba(0,0,0,0.4)', padding: '10px',
                                                                        border: `2px solid ${latestTeamB.colorPrimary || '#3b82f6'}60`,
                                                                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                                    }}>
                                                                        <img src={latestTeamB.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                                                    </div>
                                                                )}
                                                                <span style={{
                                                                    color: '#fff', fontWeight: 800, fontSize: '14px',
                                                                    textTransform: 'uppercase', letterSpacing: '2px'
                                                                }}>
                                                                    {latestTeamB.abbreviation || latestTeamB.name?.slice(0, 4).toUpperCase()}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        {/* --- SPACER --- */}
                                                        <div style={{ flex: 1 }} />

                                                        {/* --- CENTRAL VS ZONE --- */}
                                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '16px' }}>
                                                            {/* Giant VS */}
                                                            <div style={{
                                                                fontSize: '200px', fontWeight: 900, fontStyle: 'italic',
                                                                fontFamily: sHeadingFont, lineHeight: 0.8,
                                                                background: `linear-gradient(135deg, ${activeColor}, #fff, ${latestTeamB.colorPrimary || '#3b82f6'})`,
                                                                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                                                                filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.5))',
                                                                letterSpacing: '-8px'
                                                            }}>
                                                                VS
                                                            </div>
                                                        </div>

                                                        {/* --- TEAM NAMES LARGE --- */}
                                                        <div style={{
                                                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                                            width: '100%', padding: '0 8px', marginBottom: '20px'
                                                        }}>
                                                            <div style={{
                                                                fontSize: latestTeamA.name?.length > 12 ? '28px' : '36px',
                                                                fontWeight: 900, color: '#fff', textTransform: 'uppercase',
                                                                fontFamily: sHeadingFont, letterSpacing: '2px',
                                                                textShadow: '2px 2px 8px rgba(0,0,0,0.5)'
                                                            }}>
                                                                {latestTeamA.name}
                                                            </div>
                                                            <div style={{
                                                                fontSize: latestTeamB.name?.length > 12 ? '28px' : '36px',
                                                                fontWeight: 900, color: '#fff', textTransform: 'uppercase',
                                                                fontFamily: sHeadingFont, letterSpacing: '2px',
                                                                textShadow: '2px 2px 8px rgba(0,0,0,0.5)',
                                                                textAlign: 'right'
                                                            }}>
                                                                {latestTeamB.name}
                                                            </div>
                                                        </div>

                                                        {/* --- BOTTOM INFO BAR --- */}
                                                        <div style={{
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '32px',
                                                            background: 'rgba(0,0,0,0.5)', padding: '16px 40px', borderRadius: '16px',
                                                            border: '1px solid rgba(255,255,255,0.1)'
                                                        }}>
                                                            <div style={{ textAlign: 'center' }}>
                                                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700 }}>📅 Date</div>
                                                                <div style={{ fontSize: '18px', color: '#fff', fontWeight: 800, textTransform: 'capitalize', marginTop: '2px' }}>{formattedDate}</div>
                                                            </div>
                                                            <div style={{ width: '1px', height: '36px', background: 'rgba(255,255,255,0.15)' }} />
                                                            <div style={{ textAlign: 'center' }}>
                                                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700 }}>⏰ Coup d'envoi</div>
                                                                <div style={{ fontSize: '20px', color: colors.gold, fontWeight: 900, marginTop: '2px', fontFamily: sHeadingFont }}>{formattedTime}</div>
                                                            </div>
                                                            <div style={{ width: '1px', height: '36px', background: 'rgba(255,255,255,0.15)' }} />
                                                            <div style={{ textAlign: 'center' }}>
                                                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700 }}>📍 Lieu</div>
                                                                <div style={{ fontSize: '16px', color: '#fff', fontWeight: 700, marginTop: '2px' }}>{match.venue || 'Lara Vatofotsy'}</div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Footer Strip */}
                                                    <div style={{
                                                        position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 15,
                                                        background: `linear-gradient(90deg, ${activeColor}, ${latestTeamB.colorPrimary || '#1e293b'})`,
                                                        padding: '10px 0', textAlign: 'center'
                                                    }}>
                                                        <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '10px', letterSpacing: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                                            25ème Anniversaire • Antsirabe Rugby Club
                                                        </span>
                                                    </div>
                                                </>
                                            )}

                                            {/* ======================== IMPACT DESIGN (Premium Matchup) ======================== */}
                                            {duelDesign === 'impact' && (
                                                <>
                                                    {/* --- DARK BASE WITH GLOWS --- */}
                                                    <div style={{ position: 'absolute', inset: 0, backgroundColor: '#05050a', zIndex: 0, overflow: 'hidden' }}>
                                                        <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '50%', background: `radial-gradient(circle at 0% 50%, ${activeColor}90, transparent 65%)`, opacity: 0.7 }} />
                                                        <div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: '50%', background: `radial-gradient(circle at 100% 50%, ${latestTeamB.colorPrimary || activeSecondary}90, transparent 65%)`, opacity: 0.7 }} />

                                                        {/* Central Dark Gradient for text readability */}
                                                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, transparent 40%, rgba(0,0,0,0.8) 50%, transparent 60%)', zIndex: 1 }} />
                                                    </div>

                                                    {/* --- GLASMORPHIC SEPARATOR --- */}
                                                    <div style={{
                                                        position: 'absolute', top: '-10%', bottom: '-10%', left: '50%', width: '150px',
                                                        transform: 'translateX(-50%) skewX(-15deg)',
                                                        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.05) 50%, transparent)',
                                                        backdropFilter: 'blur(10px)', borderLeft: '1px solid rgba(255,255,255,0.1)', borderRight: '1px solid rgba(255,255,255,0.1)',
                                                        zIndex: 4
                                                    }} />

                                                    {/* --- GRADIENT OVERLAYS --- */}
                                                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '20%', zIndex: 5, background: 'linear-gradient(to bottom, rgba(5,5,10,0.8), transparent)', pointerEvents: 'none' }} />
                                                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '30%', zIndex: 5, background: 'linear-gradient(to top, rgba(5,5,10,0.95), transparent)', pointerEvents: 'none' }} />

                                                    {/* --- DIAGONAL ACCENT STRIPES --- */}
                                                    <div style={{ position: 'absolute', inset: 0, zIndex: 2, overflow: 'hidden', pointerEvents: 'none' }}>
                                                        <div style={{ position: 'absolute', top: '-20%', left: '48%', width: '2px', height: '140%', background: `linear-gradient(180deg, transparent, ${activeSecondary}50, transparent)`, transform: 'rotate(-15deg)' }} />
                                                        <div style={{ position: 'absolute', top: '-20%', left: '52%', width: '2px', height: '140%', background: `linear-gradient(180deg, transparent, ${activeSecondary}50, transparent)`, transform: 'rotate(-15deg)' }} />
                                                    </div>

                                                    {/* Glowing Center Line */}
                                                    <div style={{
                                                        position: 'absolute', top: '0', bottom: '0', left: '50%', width: '2px',
                                                        transform: 'translateX(-50%)',
                                                        background: `linear-gradient(to bottom, transparent, ${activeSecondary}, #fff, ${activeSecondary}, transparent)`,
                                                        boxShadow: `0 0 20px ${activeSecondary}60`,
                                                        zIndex: 4
                                                    }} />

                                                    {/* --- PLAYERS / TEAM PHOTOS --- */}
                                                    <div style={{ position: 'absolute', inset: 0, zIndex: 3 }}>
                                                        {/* Team A photo - individual or collective */}
                                                        {(playerPhotoA || teamPhotoA) && (
                                                            <div style={{
                                                                position: 'absolute', bottom: '0', left: '-5%', width: '60%', height: '100%',
                                                                clipPath: 'polygon(0 0, 85% 0, 100% 100%, 0% 100%)'
                                                            }}>
                                                                <img src={teamPhotoA || playerPhotoA} style={{
                                                                    width: '100%', height: '100%',
                                                                    objectFit: teamPhotoA ? 'cover' : 'contain',
                                                                    objectPosition: teamPhotoA ? 'center center' : 'bottom center',
                                                                    filter: 'drop-shadow(20px 0 30px rgba(0,0,0,0.8)) saturate(1.1)'
                                                                }} />
                                                            </div>
                                                        )}
                                                        {/* Team B photo - individual or collective */}
                                                        {(playerPhotoB || teamPhotoB) && (
                                                            <div style={{
                                                                position: 'absolute', bottom: '0', right: '-5%', width: '60%', height: '100%',
                                                                clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0% 100%)'
                                                            }}>
                                                                <img src={teamPhotoB || playerPhotoB} style={{
                                                                    width: '100%', height: '100%',
                                                                    objectFit: teamPhotoB ? 'cover' : 'contain',
                                                                    objectPosition: teamPhotoB ? 'center center' : 'bottom center',
                                                                    filter: 'drop-shadow(-20px 0 30px rgba(0,0,0,0.8)) saturate(1.1)'
                                                                }} />
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* --- TEXT CONTENT OVERLAY --- */}
                                                    <div style={{ position: 'absolute', inset: 0, zIndex: 20, pointerEvents: 'none' }}>
                                                        {/* Top Bar */}
                                                        <div style={{ position: 'absolute', top: '32px', left: '32px', right: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                            {/* Left: Tournament badge */}
                                                            <div style={{
                                                                display: 'flex', alignItems: 'center', gap: '12px',
                                                                background: 'rgba(0,0,0,0.5)', padding: '10px 20px', borderRadius: '12px',
                                                                border: '1px solid rgba(255,255,255,0.1)'
                                                            }}>
                                                                <img src={tournamentLogo} style={{ height: '34px' }} />
                                                                <div style={{ width: '1px', height: '22px', background: 'rgba(255,255,255,0.15)' }} />
                                                                <span style={{ color: colors.gold, fontWeight: 800, letterSpacing: '2px', fontSize: '11px', textTransform: 'uppercase' }}>25ème ARC</span>
                                                            </div>

                                                            {/* Center: Journée Badge */}
                                                            <div style={{
                                                                background: activeColor, padding: '6px 24px', borderRadius: '8px',
                                                                display: 'flex', flexDirection: 'column', alignItems: 'center',
                                                                boxShadow: `0 6px 20px ${activeColor}60`,
                                                                border: '1px solid rgba(255,255,255,0.2)'
                                                            }}>
                                                                <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '3px', fontWeight: 700 }}>Journée</span>
                                                                <span style={{ fontSize: '28px', color: '#fff', fontWeight: 900, fontFamily: sHeadingFont, lineHeight: 1 }}>{journeeNum}</span>
                                                            </div>

                                                            {/* Right: Logos */}
                                                            <div style={{
                                                                display: 'flex', alignItems: 'center', gap: '10px',
                                                                background: 'rgba(0,0,0,0.5)', padding: '10px 16px', borderRadius: '12px',
                                                                border: '1px solid rgba(255,255,255,0.1)'
                                                            }}>
                                                                <img src={malagasyLogo} style={{ height: '34px' }} />
                                                            </div>
                                                        </div>

                                                        {/* Central VS Typography */}
                                                        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                            <div style={{
                                                                width: '140px', height: '140px', borderRadius: '50%',
                                                                background: 'rgba(0,0,0,0.6)',
                                                                border: `3px solid ${activeSecondary}`,
                                                                boxShadow: `0 0 50px ${activeSecondary}40, inset 0 0 30px ${activeSecondary}15`,
                                                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                            }}>
                                                                <div style={{
                                                                    fontSize: '60px', fontWeight: 900, fontFamily: sHeadingFont, fontStyle: 'italic',
                                                                    background: `linear-gradient(135deg, ${activeSecondary}, #fff, ${activeSecondary})`,
                                                                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                                                                    filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.5))'
                                                                }}>VS</div>
                                                            </div>
                                                            <div style={{
                                                                backgroundColor: activeSecondary, padding: '6px 28px', marginTop: '-14px',
                                                                transform: 'skewX(-15deg)', boxShadow: `0 8px 20px ${activeSecondary}50`, zIndex: 2,
                                                                borderRadius: '4px'
                                                            }}>
                                                                <span style={{ color: '#000', fontSize: '14px', fontWeight: 900, fontFamily: sHeadingFont, textTransform: 'uppercase', letterSpacing: '3px', transform: 'skewX(15deg)', display: 'block' }}>LE GRAND CHOC</span>
                                                            </div>
                                                        </div>

                                                        {/* Bottom Section */}
                                                        <div style={{
                                                            position: 'absolute', bottom: '0', left: '0', right: '0',
                                                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px'
                                                        }}>
                                                            <div style={{
                                                                display: 'flex', alignItems: 'center', gap: '36px',
                                                                background: 'rgba(0,0,0,0.6)', padding: '18px 44px', borderRadius: '18px',
                                                                border: '1px solid rgba(255,255,255,0.08)'
                                                            }}>
                                                                {/* Team A */}
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                                                    {latestTeamA.logo && <img className="export-logo-3d" src={latestTeamA.logo} style={{ width: '50px', height: '50px', objectFit: 'contain' }} />}
                                                                    <span style={{ color: '#fff', fontSize: (latestTeamA.abbreviation || 'A').length > 5 ? '16px' : '22px', fontWeight: 900, fontFamily: sHeadingFont, textTransform: 'uppercase' }}>{latestTeamA.abbreviation}</span>
                                                                </div>
                                                                {/* Center Match Info */}
                                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', padding: '0 28px', borderLeft: '1px solid rgba(255,255,255,0.15)', borderRight: '1px solid rgba(255,255,255,0.15)' }}>
                                                                    <span style={{ color: activeSecondary, fontSize: '22px', fontWeight: 900, fontFamily: sHeadingFont }}>{formattedTime}</span>
                                                                    <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '2px' }}>{formattedDate}</span>
                                                                    <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>📍 {match.venue || 'Lara Vatofotsy'}</span>
                                                                </div>
                                                                {/* Team B */}
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                                                    <span style={{ color: '#fff', fontSize: (latestTeamB.abbreviation || 'B').length > 5 ? '16px' : '22px', fontWeight: 900, fontFamily: sHeadingFont, textTransform: 'uppercase' }}>{latestTeamB.abbreviation}</span>
                                                                    {latestTeamB.logo && <img className="export-logo-3d" src={latestTeamB.logo} style={{ width: '50px', height: '50px', objectFit: 'contain' }} />}
                                                                </div>
                                                            </div>
                                                            {/* Footer Strip */}
                                                            <div style={{
                                                                width: '100%', background: `linear-gradient(90deg, ${activeColor}, ${latestTeamB.colorPrimary || '#1e293b'})`,
                                                                padding: '10px 0', textAlign: 'center'
                                                            }}>
                                                                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '10px', letterSpacing: '4px', fontWeight: 700, textTransform: 'uppercase' }}>
                                                                    25ème Anniversaire • Antsirabe Rugby Club
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>
                                            )}

                                            {/* ======================== SPLIT DESIGN (Clean Diagonal) ======================== */}
                                            {duelDesign === 'split' && (
                                                <>
                                                    {/* Full Split Background */}
                                                    <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
                                                        <div style={{
                                                            position: 'absolute', inset: 0,
                                                            background: `linear-gradient(135deg, ${activeColor} 0%, ${activeColor}dd 100%)`,
                                                            clipPath: 'polygon(0 0, 55% 0, 45% 100%, 0% 100%)'
                                                        }} />
                                                        <div style={{
                                                            position: 'absolute', inset: 0,
                                                            background: `linear-gradient(225deg, ${latestTeamB.colorPrimary || '#1e293b'} 0%, ${latestTeamB.colorPrimary || '#1e293b'}dd 100%)`
                                                        }} />
                                                    </div>

                                                    {/* Diagonal Separator - with glow */}
                                                    <div style={{
                                                        position: 'absolute', inset: 0, zIndex: 2,
                                                        background: `linear-gradient(135deg, transparent 44%, rgba(255,255,255,0.8) 44.5%, #fff 45%, #fff 45.5%, rgba(255,255,255,0.8) 46%, transparent 46.5%)`
                                                    }} />

                                                    {/* Gradient overlays for text readability */}
                                                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '22%', zIndex: 4, background: 'linear-gradient(to bottom, rgba(0,0,0,0.6), transparent)', pointerEvents: 'none' }} />
                                                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '30%', zIndex: 4, background: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)', pointerEvents: 'none' }} />

                                                    {/* Players / Team Photos */}
                                                    <div style={{ position: 'absolute', inset: 0, zIndex: 3 }}>
                                                        {(playerPhotoA || teamPhotoA) && (
                                                            <div style={{ position: 'absolute', bottom: teamPhotoA ? '0' : '100px', left: '5%', width: '45%', height: teamPhotoA ? '100%' : '75%' }}>
                                                                <img src={teamPhotoA || playerPhotoA} style={{ width: '100%', height: '100%', objectFit: teamPhotoA ? 'cover' : 'contain', objectPosition: 'bottom center', filter: 'drop-shadow(10px 10px 30px rgba(0,0,0,0.5))' }} />
                                                            </div>
                                                        )}
                                                        {(playerPhotoB || teamPhotoB) && (
                                                            <div style={{ position: 'absolute', bottom: teamPhotoB ? '0' : '100px', right: '5%', width: '45%', height: teamPhotoB ? '100%' : '75%' }}>
                                                                <img src={teamPhotoB || playerPhotoB} style={{ width: '100%', height: '100%', objectFit: teamPhotoB ? 'cover' : 'contain', objectPosition: 'bottom center', filter: 'drop-shadow(-10px 10px 30px rgba(0,0,0,0.5))' }} />
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Content */}
                                                    <div style={{ position: 'absolute', inset: 0, zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', pointerEvents: 'none' }}>
                                                        {/* Top Bar */}
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '28px 36px' }}>
                                                            <div style={{
                                                                display: 'flex', alignItems: 'center', gap: '12px',
                                                                background: 'rgba(0,0,0,0.4)', padding: '10px 20px', borderRadius: '12px',
                                                                border: '1px solid rgba(255,255,255,0.15)'
                                                            }}>
                                                                <img src={tournamentLogo} style={{ height: '34px' }} />
                                                                <span style={{ color: '#fff', fontWeight: 800, fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase' }}>25ème ARC</span>
                                                            </div>
                                                            <div style={{
                                                                background: activeColor, padding: '6px 24px', borderRadius: '8px',
                                                                display: 'flex', flexDirection: 'column', alignItems: 'center',
                                                                boxShadow: `0 6px 20px ${activeColor}60`, border: '1px solid rgba(255,255,255,0.2)'
                                                            }}>
                                                                <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '3px', fontWeight: 700 }}>Journée</span>
                                                                <span style={{ fontSize: '28px', color: '#fff', fontWeight: 900, fontFamily: sHeadingFont, lineHeight: 1 }}>{journeeNum}</span>
                                                            </div>
                                                            <div style={{
                                                                display: 'flex', alignItems: 'center', gap: '10px',
                                                                background: 'rgba(0,0,0,0.4)', padding: '10px 16px', borderRadius: '12px',
                                                                border: '1px solid rgba(255,255,255,0.15)'
                                                            }}>
                                                                <img src={malagasyLogo} style={{ height: '34px' }} />
                                                            </div>
                                                        </div>

                                                        {/* VS Section */}
                                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '48px' }}>
                                                                <div style={{ textAlign: 'right' }}>
                                                                    <div style={{ width: '130px', height: '130px', borderRadius: '20px', padding: '12px', boxShadow: '0 20px 40px rgba(0,0,0,0.4)', margin: '0 auto', background: 'rgba(255,255,255,0.95)', border: `3px solid ${activeColor}` }}>
                                                                        {latestTeamA.logo && <img className="export-logo-3d" src={latestTeamA.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                                                                    </div>
                                                                    <div style={{ marginTop: '14px', fontSize: latestTeamA.name?.length > 12 ? '28px' : '36px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', textShadow: '2px 2px 8px rgba(0,0,0,0.6)', fontFamily: sHeadingFont }}>
                                                                        {latestTeamA.name}
                                                                    </div>
                                                                </div>

                                                                <div style={{
                                                                    width: '110px', height: '110px', borderRadius: '50%',
                                                                    background: `linear-gradient(135deg, ${activeColor}, ${latestTeamB.colorPrimary || '#3b82f6'})`,
                                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                    boxShadow: `0 16px 40px rgba(0,0,0,0.5), 0 0 30px ${activeColor}40`,
                                                                    border: '3px solid rgba(255,255,255,0.3)'
                                                                }}>
                                                                    <span style={{ fontSize: '44px', fontWeight: 900, color: '#fff', fontStyle: 'italic', fontFamily: sHeadingFont, textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>VS</span>
                                                                </div>

                                                                <div style={{ textAlign: 'left' }}>
                                                                    <div style={{ width: '130px', height: '130px', borderRadius: '20px', padding: '12px', boxShadow: '0 20px 40px rgba(0,0,0,0.4)', margin: '0 auto', background: 'rgba(255,255,255,0.95)', border: `3px solid ${latestTeamB.colorPrimary || '#3b82f6'}` }}>
                                                                        {latestTeamB.logo && <img className="export-logo-3d" src={latestTeamB.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                                                                    </div>
                                                                    <div style={{ marginTop: '14px', fontSize: latestTeamB.name?.length > 12 ? '28px' : '36px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', textShadow: '2px 2px 8px rgba(0,0,0,0.6)', fontFamily: sHeadingFont }}>
                                                                        {latestTeamB.name}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Bottom Info + Footer */}
                                                        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                                                            <div style={{
                                                                display: 'flex', gap: '32px', padding: '18px 44px',
                                                                background: 'rgba(0,0,0,0.5)', borderRadius: '16px',
                                                                border: '1px solid rgba(255,255,255,0.1)'
                                                            }}>
                                                                <div style={{ textAlign: 'center' }}>
                                                                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700 }}>📅 Date</div>
                                                                    <div style={{ fontSize: '18px', color: '#fff', fontWeight: 700, marginTop: '4px', textTransform: 'capitalize' }}>{formattedDate}</div>
                                                                </div>
                                                                <div style={{ width: '1px', background: 'rgba(255,255,255,0.15)' }} />
                                                                <div style={{ textAlign: 'center' }}>
                                                                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700 }}>⏰ Heure</div>
                                                                    <div style={{ fontSize: '20px', color: colors.gold, fontWeight: 900, marginTop: '4px', fontFamily: sHeadingFont }}>{formattedTime}</div>
                                                                </div>
                                                                <div style={{ width: '1px', background: 'rgba(255,255,255,0.15)' }} />
                                                                <div style={{ textAlign: 'center' }}>
                                                                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700 }}>📍 Lieu</div>
                                                                    <div style={{ fontSize: '18px', color: '#fff', fontWeight: 700, marginTop: '4px' }}>{match.venue || 'Lara Vatofotsy'}</div>
                                                                </div>
                                                            </div>
                                                            <div style={{ width: '100%', background: `linear-gradient(90deg, ${activeColor}, ${latestTeamB.colorPrimary || '#1e293b'})`, padding: '10px 0', textAlign: 'center' }}>
                                                                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '10px', letterSpacing: '4px', fontWeight: 700, textTransform: 'uppercase' }}>25ème Anniversaire • Antsirabe Rugby Club</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>
                                            )}

                                            {/* ======================== VERSUS DESIGN (Battle Style) ======================== */}
                                            {duelDesign === 'versus' && (
                                                <>
                                                    {/* Dark Dramatic Background */}
                                                    <div style={{ position: 'absolute', inset: 0, backgroundColor: '#0a0a0a', zIndex: 0 }} />

                                                    {/* Radial Glow - uses team colors */}
                                                    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '800px', height: '800px', borderRadius: '50%', background: `radial-gradient(circle, ${activeColor}40 0%, transparent 70%)`, zIndex: 1 }} />

                                                    {/* Team Color Panels */}
                                                    <div style={{ position: 'absolute', top: 0, left: 0, width: '35%', height: '100%', background: `linear-gradient(180deg, ${activeColor}90, transparent)`, zIndex: 2 }} />
                                                    <div style={{ position: 'absolute', top: 0, right: 0, width: '35%', height: '100%', background: `linear-gradient(180deg, ${latestTeamB.colorPrimary || '#3b82f6'}90, transparent)`, zIndex: 2 }} />

                                                    {/* Gradient overlays for text readability */}
                                                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '22%', zIndex: 5, background: 'linear-gradient(to bottom, rgba(10,10,10,0.9), transparent)', pointerEvents: 'none' }} />
                                                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '35%', zIndex: 5, background: 'linear-gradient(to top, rgba(10,10,10,0.95), transparent)', pointerEvents: 'none' }} />

                                                    {/* Players / Team Photos */}
                                                    <div style={{ position: 'absolute', inset: 0, zIndex: 3 }}>
                                                        {(playerPhotoA || teamPhotoA) && (
                                                            <div style={{ position: 'absolute', bottom: 0, left: '-5%', width: '55%', height: teamPhotoA ? '100%' : '90%', filter: 'drop-shadow(10px 0 30px rgba(0,0,0,0.8))' }}>
                                                                <img src={teamPhotoA || playerPhotoA} style={{ width: '100%', height: '100%', objectFit: teamPhotoA ? 'cover' : 'contain', objectPosition: 'bottom center' }} />
                                                            </div>
                                                        )}
                                                        {(playerPhotoB || teamPhotoB) && (
                                                            <div style={{ position: 'absolute', bottom: 0, right: '-5%', width: '55%', height: teamPhotoB ? '100%' : '90%', filter: 'drop-shadow(-10px 0 30px rgba(0,0,0,0.8))' }}>
                                                                <img src={teamPhotoB || playerPhotoB} style={{ width: '100%', height: '100%', objectFit: teamPhotoB ? 'cover' : 'contain', objectPosition: 'bottom center' }} />
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Giant VS */}
                                                    <div style={{
                                                        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                                                        fontSize: '320px', fontWeight: 900, fontStyle: 'italic',
                                                        color: 'transparent', WebkitTextStroke: '4px rgba(255,255,255,0.15)',
                                                        zIndex: 4, pointerEvents: 'none'
                                                    }}>
                                                        VS
                                                    </div>

                                                    {/* Content */}
                                                    <div style={{ position: 'absolute', inset: 0, zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', pointerEvents: 'none' }}>
                                                        {/* Top Bar */}
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '28px 36px' }}>
                                                            <div style={{
                                                                display: 'flex', alignItems: 'center', gap: '12px',
                                                                background: 'rgba(0,0,0,0.5)', padding: '10px 20px', borderRadius: '12px',
                                                                border: '1px solid rgba(255,255,255,0.1)'
                                                            }}>
                                                                <img src={tournamentLogo} style={{ height: '34px' }} />
                                                                <div style={{ width: '1px', height: '22px', background: 'rgba(255,255,255,0.15)' }} />
                                                                <span style={{ color: colors.gold, fontWeight: 800, letterSpacing: '2px', fontSize: '11px', textTransform: 'uppercase' }}>25ème ARC</span>
                                                            </div>
                                                            <div style={{
                                                                background: `linear-gradient(135deg, ${activeColor}, ${latestTeamB.colorPrimary || '#3b82f6'})`,
                                                                padding: '8px 28px', borderRadius: '8px',
                                                                display: 'flex', flexDirection: 'column', alignItems: 'center',
                                                                boxShadow: '0 6px 20px rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.2)'
                                                            }}>
                                                                <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '3px', fontWeight: 700 }}>Journée</span>
                                                                <span style={{ fontSize: '28px', color: '#fff', fontWeight: 900, fontFamily: sHeadingFont, lineHeight: 1 }}>{journeeNum}</span>
                                                            </div>
                                                            <div style={{
                                                                display: 'flex', alignItems: 'center', gap: '10px',
                                                                background: 'rgba(0,0,0,0.5)', padding: '10px 16px', borderRadius: '12px',
                                                                border: '1px solid rgba(255,255,255,0.1)'
                                                            }}>
                                                                <img src={malagasyLogo} style={{ height: '34px' }} />
                                                            </div>
                                                        </div>

                                                        {/* Team Names */}
                                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '0 48px' }}>
                                                            <div style={{ textAlign: 'left' }}>
                                                                <div style={{ fontSize: (latestTeamA.abbreviation || latestTeamA.name?.slice(0, 3)).length > 5 ? '40px' : (latestTeamA.abbreviation || latestTeamA.name?.slice(0, 3)).length > 3 ? '56px' : '80px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', lineHeight: 1, textShadow: `4px 4px 0 ${activeColor}80`, fontFamily: sHeadingFont }}>
                                                                    {latestTeamA.abbreviation || latestTeamA.name?.slice(0, 3).toUpperCase()}
                                                                </div>
                                                                <div style={{ fontSize: '20px', color: 'rgba(255,255,255,0.6)', fontWeight: 600, marginTop: '8px', textTransform: 'uppercase', letterSpacing: '2px' }}>
                                                                    {latestTeamA.name}
                                                                </div>
                                                            </div>

                                                            <div style={{
                                                                width: '130px', height: '130px', borderRadius: '50%',
                                                                background: `linear-gradient(135deg, ${activeColor}, ${latestTeamB.colorPrimary || '#3b82f6'})`,
                                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                border: '4px solid rgba(255,255,255,0.3)',
                                                                boxShadow: `0 0 60px ${activeColor}50, 0 20px 40px rgba(0,0,0,0.5)`
                                                            }}>
                                                                <span style={{ fontSize: '56px', fontWeight: 900, color: '#fff', fontStyle: 'italic', fontFamily: sHeadingFont }}>VS</span>
                                                            </div>

                                                            <div style={{ textAlign: 'right' }}>
                                                                <div style={{ fontSize: (latestTeamB.abbreviation || latestTeamB.name?.slice(0, 3)).length > 5 ? '40px' : (latestTeamB.abbreviation || latestTeamB.name?.slice(0, 3)).length > 3 ? '56px' : '80px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', lineHeight: 1, textShadow: `4px 4px 0 ${latestTeamB.colorPrimary || '#3b82f6'}80`, fontFamily: sHeadingFont }}>
                                                                    {latestTeamB.abbreviation || latestTeamB.name?.slice(0, 3).toUpperCase()}
                                                                </div>
                                                                <div style={{ fontSize: '20px', color: 'rgba(255,255,255,0.6)', fontWeight: 600, marginTop: '8px', textTransform: 'uppercase', letterSpacing: '2px' }}>
                                                                    {latestTeamB.name}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Bottom Info + Footer */}
                                                        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                                                            <div style={{
                                                                display: 'flex', gap: '36px', alignItems: 'center',
                                                                background: 'rgba(0,0,0,0.5)', padding: '18px 44px', borderRadius: '16px',
                                                                border: '1px solid rgba(255,255,255,0.1)'
                                                            }}>
                                                                <div style={{ textAlign: 'center' }}>
                                                                    <div style={{ fontSize: '32px', fontWeight: 900, color: colors.gold, fontFamily: sHeadingFont }}>{formattedTime}</div>
                                                                    <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', textTransform: 'capitalize', letterSpacing: '1px' }}>{formattedDate}</div>
                                                                </div>
                                                                <div style={{ width: '1px', height: '40px', background: 'rgba(255,255,255,0.15)' }} />
                                                                <div style={{ textAlign: 'center' }}>
                                                                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>{match.venue || 'Lara Vatofotsy'}</div>
                                                                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '2px' }}>Le Choc</div>
                                                                </div>
                                                            </div>
                                                            <div style={{ width: '100%', background: `linear-gradient(90deg, ${activeColor}, ${latestTeamB.colorPrimary || '#3b82f6'})`, padding: '10px 0', textAlign: 'center' }}>
                                                                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '10px', letterSpacing: '4px', fontWeight: 700, textTransform: 'uppercase' }}>25ème Anniversaire • Antsirabe Rugby Club</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>
                                            )}

                                            {/* ======================== FIRE DESIGN (Inferno Style) ======================== */}
                                            {duelDesign === 'fire' && (
                                                <>
                                                    {/* Dark Base */}
                                                    <div style={{ position: 'absolute', inset: 0, backgroundColor: '#0c0a09', zIndex: 0 }} />

                                                    {/* Fire Gradient Background */}
                                                    <div style={{
                                                        position: 'absolute', inset: 0, zIndex: 1,
                                                        background: 'linear-gradient(180deg, transparent 0%, #7c2d1240 50%, #dc262640 80%, #ea580c40 100%)'
                                                    }} />

                                                    {/* Fire/Smoke Effect at bottom */}
                                                    <div style={{
                                                        position: 'absolute', bottom: 0, left: 0, right: 0, height: '400px', zIndex: 2,
                                                        background: 'linear-gradient(to top, #ea580c30, transparent)',
                                                        filter: 'blur(40px)'
                                                    }} />

                                                    {/* Ember particles simulation */}
                                                    <div style={{ position: 'absolute', inset: 0, zIndex: 3, opacity: 0.3, backgroundImage: 'radial-gradient(circle at 20% 80%, #f59e0b 1px, transparent 1px), radial-gradient(circle at 80% 70%, #ef4444 1px, transparent 1px), radial-gradient(circle at 50% 90%, #f97316 1px, transparent 1px), radial-gradient(circle at 35% 40%, #fbbf24 1px, transparent 1px)', backgroundSize: '100px 100px, 150px 150px, 80px 80px, 120px 120px' }} />

                                                    {/* Gradient overlays for text readability */}
                                                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '25%', zIndex: 4, background: 'linear-gradient(to bottom, rgba(12,10,9,0.9), transparent)', pointerEvents: 'none' }} />
                                                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '30%', zIndex: 4, background: 'linear-gradient(to top, rgba(12,10,9,0.95), transparent)', pointerEvents: 'none' }} />

                                                    {/* Players / Team Photos */}
                                                    <div style={{ position: 'absolute', inset: 0, zIndex: 5 }}>
                                                        {(playerPhotoA || teamPhotoA) && (
                                                            <div style={{
                                                                position: 'absolute', bottom: 0, left: '0', width: '50%', height: teamPhotoA ? '100%' : '90%', zIndex: 1,
                                                                filter: 'saturate(1.2) contrast(1.1)'
                                                            }}>
                                                                <img src={teamPhotoA || playerPhotoA} style={{ width: '100%', height: '100%', objectFit: teamPhotoA ? 'cover' : 'contain', objectPosition: 'bottom center' }} />
                                                            </div>
                                                        )}
                                                        {(playerPhotoB || teamPhotoB) && (
                                                            <div style={{
                                                                position: 'absolute', bottom: 0, right: '0', width: '50%', height: teamPhotoB ? '100%' : '85%',
                                                                filter: 'saturate(1.2) contrast(1.1)'
                                                            }}>
                                                                <img src={teamPhotoB || playerPhotoB} style={{ width: '100%', height: '100%', objectFit: teamPhotoB ? 'cover' : 'contain', objectPosition: 'bottom center' }} />
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Content */}
                                                    <div style={{ position: 'absolute', inset: 0, zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', pointerEvents: 'none' }}>
                                                        {/* Top Bar */}
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '28px 36px' }}>
                                                            {/* Left: Tournament */}
                                                            <div style={{
                                                                display: 'flex', alignItems: 'center', gap: '12px',
                                                                background: 'rgba(0,0,0,0.5)', padding: '10px 20px', borderRadius: '12px',
                                                                border: '1px solid rgba(234,88,12,0.3)'
                                                            }}>
                                                                <img src={tournamentLogo} style={{ height: '34px' }} />
                                                                <div style={{ width: '1px', height: '22px', background: 'rgba(234,88,12,0.3)' }} />
                                                                <span style={{ color: '#fbbf24', fontWeight: 800, letterSpacing: '2px', fontSize: '11px', textTransform: 'uppercase' }}>25ème ARC</span>
                                                            </div>

                                                            {/* Center: Fiery Title + Journée */}
                                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                                                <div style={{
                                                                    fontSize: '42px', fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase',
                                                                    fontFamily: sHeadingFont,
                                                                    background: 'linear-gradient(180deg, #fbbf24, #f59e0b, #ea580c)',
                                                                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                                                                    lineHeight: 1
                                                                }}>
                                                                    INFERNO
                                                                </div>
                                                                <div style={{
                                                                    background: 'linear-gradient(135deg, #ea580c, #dc2626)',
                                                                    padding: '4px 20px', borderRadius: '6px',
                                                                    boxShadow: '0 4px 16px rgba(234,88,12,0.4)',
                                                                    border: '1px solid rgba(255,255,255,0.1)'
                                                                }}>
                                                                    <span style={{ fontSize: '11px', color: '#fbbf24', fontWeight: 800, letterSpacing: '3px', textTransform: 'uppercase' }}>Journée {journeeNum}</span>
                                                                </div>
                                                            </div>

                                                            {/* Right: Logos */}
                                                            <div style={{
                                                                display: 'flex', alignItems: 'center', gap: '10px',
                                                                background: 'rgba(0,0,0,0.5)', padding: '10px 16px', borderRadius: '12px',
                                                                border: '1px solid rgba(234,88,12,0.3)'
                                                            }}>
                                                                <img src={malagasyLogo} style={{ height: '34px' }} />
                                                            </div>
                                                        </div>

                                                        {/* Teams Battle */}
                                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '0 48px' }}>
                                                            <div style={{ textAlign: 'center' }}>
                                                                <div style={{ width: '140px', height: '140px', borderRadius: '20px', background: `linear-gradient(135deg, ${activeColor}, #ea580c)`, padding: '4px', boxShadow: `0 0 50px ${activeColor}50` }}>
                                                                    <div style={{ width: '100%', height: '100%', borderRadius: '16px', backgroundColor: '#0c0a09', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '14px' }}>
                                                                        {latestTeamA.logo && <img className="export-logo-3d" src={latestTeamA.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                                                                    </div>
                                                                </div>
                                                                <div style={{ marginTop: '12px', fontSize: latestTeamA.name?.length > 12 ? '24px' : '30px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', fontFamily: sHeadingFont, textShadow: '2px 2px 8px rgba(0,0,0,0.5)' }}>
                                                                    {latestTeamA.name}
                                                                </div>
                                                            </div>

                                                            {/* Flaming VS */}
                                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                                                <div style={{
                                                                    width: '120px', height: '120px', borderRadius: '50%',
                                                                    background: 'linear-gradient(135deg, #fbbf24, #ea580c, #dc2626)',
                                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                    boxShadow: '0 0 60px rgba(234,88,12,0.6), 0 0 100px rgba(234,88,12,0.3)',
                                                                    border: '3px solid rgba(251,191,36,0.4)'
                                                                }}>
                                                                    <span style={{ fontSize: '52px', fontWeight: 900, color: '#fff', fontStyle: 'italic', fontFamily: sHeadingFont, textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>VS</span>
                                                                </div>
                                                            </div>

                                                            <div style={{ textAlign: 'center' }}>
                                                                <div style={{ width: '140px', height: '140px', borderRadius: '20px', background: `linear-gradient(135deg, ${latestTeamB.colorPrimary || '#3b82f6'}, #ea580c)`, padding: '4px', boxShadow: `0 0 50px ${latestTeamB.colorPrimary || '#3b82f6'}50` }}>
                                                                    <div style={{ width: '100%', height: '100%', borderRadius: '16px', backgroundColor: '#0c0a09', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '14px' }}>
                                                                        {latestTeamB.logo && <img className="export-logo-3d" src={latestTeamB.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                                                                    </div>
                                                                </div>
                                                                <div style={{ marginTop: '12px', fontSize: latestTeamB.name?.length > 12 ? '24px' : '30px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', fontFamily: sHeadingFont, textShadow: '2px 2px 8px rgba(0,0,0,0.5)' }}>
                                                                    {latestTeamB.name}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Bottom Info + Footer */}
                                                        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                                                            <div style={{
                                                                display: 'flex', gap: '36px', padding: '18px 44px',
                                                                background: 'rgba(0,0,0,0.5)', borderRadius: '16px',
                                                                border: '1px solid rgba(234,88,12,0.25)'
                                                            }}>
                                                                <div style={{ textAlign: 'center' }}>
                                                                    <div style={{ fontSize: '28px', fontWeight: 900, color: '#fbbf24', fontFamily: sHeadingFont }}>{formattedTime}</div>
                                                                    <div style={{ fontSize: '14px', color: '#a8a29e', textTransform: 'capitalize' }}>{formattedDate}</div>
                                                                </div>
                                                                <div style={{ width: '1px', background: 'rgba(234,88,12,0.3)' }} />
                                                                <div style={{ textAlign: 'center' }}>
                                                                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>{match.venue || 'Lara Vatofotsy'}</div>
                                                                    <div style={{ fontSize: '12px', color: '#78716c', textTransform: 'uppercase', letterSpacing: '2px' }}>Championship</div>
                                                                </div>
                                                            </div>
                                                            <div style={{ width: '100%', background: 'linear-gradient(90deg, #dc2626, #ea580c, #f59e0b, #ea580c, #dc2626)', padding: '10px 0', textAlign: 'center' }}>
                                                                <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '10px', letterSpacing: '4px', fontWeight: 700, textTransform: 'uppercase' }}>25ème Anniversaire • Antsirabe Rugby Club</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </>
                                    )}

                                    {/* =================================================================================
                                MODE: SINGLE (FOCUS JOUEUR - PREMIUM DESIGN)
                               ================================================================================= */}
                                    {visualMode === 'single' && (
                                        <>
                                            {/* === BACKGROUND SERIES === */}
                                            <div style={{ position: 'absolute', inset: 0, backgroundColor: '#050510', zIndex: 0, overflow: 'hidden' }}>
                                                {activePhoto ? (
                                                    <>
                                                        {/* Blurred backdrop of the same photo for ambient glow */}
                                                        <img
                                                            src={activePhoto}
                                                            style={{
                                                                position: 'absolute', inset: '-10%', width: '120%', height: '120%',
                                                                objectFit: 'cover', filter: 'blur(80px) brightness(0.3) saturate(1.8)',
                                                                opacity: 0.8
                                                            }}
                                                        />

                                                        {/* Giant Team Abbreviation in Background */}
                                                        <div style={{
                                                            position: 'absolute', top: '40%', left: '50%', transform: 'translate(-50%, -50%)',
                                                            fontSize: (activeTeam.abbreviation || 'FOCUS').length > 5 ? '180px' : (activeTeam.abbreviation || 'FOCUS').length > 3 ? '260px' : '360px',
                                                            fontWeight: 900, fontFamily: sHeadingFont,
                                                            color: 'transparent', WebkitTextStroke: `4px rgba(255,255,255,0.05)`,
                                                            whiteSpace: 'nowrap', zIndex: 1
                                                        }}>
                                                            {activeTeam.abbreviation || 'FOCUS'}
                                                        </div>

                                                        <img
                                                            src={activePhoto}
                                                            style={{
                                                                position: 'absolute', inset: 0,
                                                                width: '100%', height: '100%',
                                                                objectFit: 'cover',
                                                                objectPosition: 'center top',
                                                                filter: 'drop-shadow(0 20px 50px rgba(0,0,0,0.8)) saturate(1.1) contrast(1.1)',
                                                                zIndex: 2
                                                            }}
                                                        />
                                                        {/* Vignette & Gradients */}
                                                        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at center, transparent 30%, rgba(0,0,0,0.6) 100%)', zIndex: 3 }} />
                                                        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to top, rgba(5,5,16,1) 0%, rgba(5,5,16,0.6) 20%, transparent 60%)`, zIndex: 3 }} />
                                                        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to right, ${activeColor}50, transparent 40%)`, mixBlendMode: 'overlay', zIndex: 3 }} />
                                                    </>
                                                ) : (
                                                    <>
                                                        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(135deg, #050510, ${activeColor}40)` }} />
                                                        <div style={{
                                                            position: 'absolute', top: '50%', left: '50%',
                                                            width: '100%', opacity: 0.05,
                                                            transform: 'translate(-50%, -50%)'
                                                        }}>
                                                            <img className="export-logo-3d" src={activeTeam.logo} style={{ width: '100%', filter: 'blur(10px)' }} />
                                                        </div>
                                                    </>
                                                )}
                                            </div>

                                            {!activePhoto && (
                                                <div style={{
                                                    position: 'absolute', inset: 0, zIndex: 10, pointerEvents: 'none',
                                                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                                    color: 'rgba(255,255,255,0.4)', fontSize: '32px', fontWeight: 600, letterSpacing: '4px'
                                                }}>
                                                    <div style={{ fontSize: '64px', marginBottom: '16px' }}>📷</div>
                                                    JOUEUR À L'HONNEUR
                                                </div>
                                            )}

                                            {/* === DYNAMIC OVERLAY CONTENT === */}
                                            <div style={{ position: 'absolute', inset: 0, zIndex: 10, padding: '48px', display: 'flex', flexDirection: 'column', pointerEvents: 'none' }}>

                                                {/* TOP HEADER */}
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                    {/* Left: Tournament & Mode */}
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                        <div style={{
                                                            backgroundColor: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)',
                                                            border: '1px solid rgba(255,255,255,0.2)', padding: '8px 20px', borderRadius: '30px',
                                                            display: 'inline-flex', alignItems: 'center', gap: '12px'
                                                        }}>
                                                            <span style={{ color: colors.gold, fontWeight: 800, letterSpacing: '2px', fontSize: '14px', textTransform: 'uppercase' }}>Focus Joueur • J{journeeNum}</span>
                                                            <div style={{ width: '4px', height: '4px', backgroundColor: '#fff', borderRadius: '50%' }} />
                                                            <span style={{ color: '#fff', fontWeight: 500, fontSize: '14px' }}>25ème Anniversaire ARC</span>
                                                        </div>
                                                    </div>

                                                    {/* Right: Logos */}
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', backgroundColor: 'rgba(0,0,0,0.4)', padding: '12px 24px', borderRadius: '20px', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                                                        <img src={tournamentLogo} style={{ height: '45px' }} />
                                                        <div style={{ width: '1px', height: '30px', backgroundColor: 'rgba(255,255,255,0.2)' }} />
                                                        <img src={malagasyLogo} style={{ height: '45px' }} />
                                                    </div>
                                                </div>

                                                {/* CENTER SPACER */}
                                                <div style={{ flex: 1 }} />

                                                {/* BOTTOM MATCH INFO CARD - Glassmorphic */}
                                                <div style={{
                                                    background: 'rgba(15, 23, 42, 0.65)',
                                                    backdropFilter: 'blur(20px)',
                                                    border: `1px solid rgba(255,255,255,0.15)`,
                                                    borderTop: `4px solid ${colors.gold}`,
                                                    borderRadius: '24px',
                                                    padding: '40px',
                                                    boxShadow: '0 30px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.2)',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                                    position: 'relative', overflow: 'hidden'
                                                }}>
                                                    {/* Decorative background glow inside the card */}
                                                    <div style={{ position: 'absolute', top: '-50%', left: '-10%', width: '200px', height: '200px', background: `${activeColor}40`, filter: 'blur(50px)', borderRadius: '50%' }} />

                                                    {/* Left: Teams Battle */}
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '32px', zIndex: 1 }}>
                                                        {/* Team A */}
                                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                                                            <div style={{ width: '90px', height: '90px', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.4))' }}>
                                                                {latestTeamA.logo && <img className="export-logo-3d" src={latestTeamA.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                                                            </div>
                                                            <span style={{ color: '#fff', fontWeight: 800, fontSize: (latestTeamA.abbreviation || 'A').length > 5 ? '16px' : (latestTeamA.abbreviation || 'A').length > 3 ? '20px' : '24px', fontFamily: sHeadingFont, letterSpacing: '1px' }}>{latestTeamA.abbreviation}</span>
                                                        </div>

                                                        {/* VS */}
                                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                                            <span style={{ color: colors.gold, fontStyle: 'italic', fontWeight: 900, fontSize: '32px', fontFamily: sHeadingFont }}>VS</span>
                                                        </div>

                                                        {/* Team B */}
                                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                                                            <div style={{ width: '90px', height: '90px', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.4))' }}>
                                                                {latestTeamB.logo && <img className="export-logo-3d" src={latestTeamB.logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                                                            </div>
                                                            <span style={{ color: '#fff', fontWeight: 800, fontSize: (latestTeamB.abbreviation || 'B').length > 5 ? '16px' : (latestTeamB.abbreviation || 'B').length > 3 ? '20px' : '24px', fontFamily: sHeadingFont, letterSpacing: '1px' }}>{latestTeamB.abbreviation}</span>
                                                        </div>
                                                    </div>

                                                    {/* Divider */}
                                                    <div style={{ width: '1px', alignSelf: 'stretch', backgroundColor: 'rgba(255,255,255,0.1)', margin: '0 16px', zIndex: 1 }} />

                                                    {/* Right: Date & Time */}
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', zIndex: 1, paddingRight: '16px' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>📅</div>
                                                            <div>
                                                                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700, marginBottom: '4px' }}>Date du match</div>
                                                                <div style={{ color: '#fff', fontSize: '20px', fontWeight: 600, textTransform: 'capitalize' }}>{formattedDate}</div>
                                                            </div>
                                                        </div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: `rgba(251, 191, 36, 0.2)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>⏰</div>
                                                            <div>
                                                                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700, marginBottom: '4px' }}>Coup d'envoi</div>
                                                                <div style={{ color: colors.gold, fontSize: '24px', fontWeight: 800, fontFamily: sHeadingFont }}>{formattedTime}</div>
                                                            </div>
                                                        </div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>📍</div>
                                                            <div>
                                                                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 700, marginBottom: '4px' }}>Lieu</div>
                                                                <div style={{ color: '#fff', fontSize: '20px', fontWeight: 600 }}>{match.venue || 'Lara Vatofotsy'}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </>
                            )}
                        </div>
                    </PosterPreviewWrapper>
                </div>
            </div >
        </ErrorBoundary >
    );
};

export default MatchPosterExport;
