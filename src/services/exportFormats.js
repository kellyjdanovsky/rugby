/**
 * Export Formats Configuration - Rugby Tournament
 * Définit les dimensions et configurations pour différents formats d'export
 */

// ============================================
// FORMAT DEFINITIONS
// ============================================

/**
 * Formats d'export disponibles
 * @property {string} id - Identifiant unique
 * @property {string} name - Nom affiché
 * @property {number} width - Largeur en pixels
 * @property {number} height - Hauteur en pixels (null = auto)
 * @property {string} orientation - portrait ou landscape
 * @property {string} description - Description du format
 * @property {string} usage - Cas d'utilisation recommandé
 */
export const EXPORT_FORMATS = {
    // Format A4 Portrait (210mm x 297mm @ 96 DPI = 794 x 1123)
    // Pour impression haute qualité @ 300 DPI = 2480 x 3508
    A4_PORTRAIT: {
        id: 'a4_portrait',
        name: 'A4 Portrait',
        width: 2480,
        height: 3508,
        orientation: 'portrait',
        description: 'Format A4 standard (210 × 297 mm)',
        usage: 'Impression professionnelle, affiches, documents officiels',
        icon: '📄',
        aspectRatio: 210 / 297,
        dpi: 300,
    },

    // Format A4 Paysage
    A4_LANDSCAPE: {
        id: 'a4_landscape',
        name: 'A4 Paysage',
        width: 3508,
        height: 2480,
        orientation: 'landscape',
        description: 'Format A4 paysage (297 × 210 mm)',
        usage: 'Tableaux, calendriers, programmes',
        icon: '📑',
        aspectRatio: 297 / 210,
        dpi: 300,
    },

    // Format A3 Portrait
    A3_PORTRAIT: {
        id: 'a3_portrait',
        name: 'A3 Portrait',
        width: 3508,
        height: 4961,
        orientation: 'portrait',
        description: 'Format A3 (297 × 420 mm)',
        usage: 'Grandes affiches, panneaux',
        icon: '🖼️',
        aspectRatio: 297 / 420,
        dpi: 300,
    },

    // Instagram Post (carré)
    INSTAGRAM_POST: {
        id: 'instagram_post',
        name: 'Instagram Post',
        width: 1080,
        height: 1080,
        orientation: 'square',
        description: 'Format carré pour Instagram',
        usage: 'Réseaux sociaux, posts Instagram',
        icon: '📸',
        aspectRatio: 1,
        dpi: 72,
    },

    // Instagram Story
    INSTAGRAM_STORY: {
        id: 'instagram_story',
        name: 'Instagram Story',
        width: 1080,
        height: 1920,
        orientation: 'portrait',
        description: 'Format story (9:16)',
        usage: 'Stories Instagram/Facebook, TikTok',
        icon: '📱',
        aspectRatio: 9 / 16,
        dpi: 72,
    },

    // Format Facebook
    FACEBOOK_POST: {
        id: 'facebook_post',
        name: 'Facebook Post',
        width: 1200,
        height: 630,
        orientation: 'landscape',
        description: 'Format optimisé Facebook',
        usage: 'Posts Facebook, partages',
        icon: '👍',
        aspectRatio: 1200 / 630,
        dpi: 72,
    },

    // Format Twitter/X
    TWITTER_POST: {
        id: 'twitter_post',
        name: 'Twitter/X Post',
        width: 1600,
        height: 900,
        orientation: 'landscape',
        description: 'Format optimisé Twitter (16:9)',
        usage: 'Posts Twitter/X',
        icon: '🐦',
        aspectRatio: 16 / 9,
        dpi: 72,
    },

    // Format 4:5 (Réseaux sociaux verticaux)
    SOCIAL_VERTICAL: {
        id: 'social_vertical',
        name: 'Social 4:5',
        width: 1080,
        height: 1350,
        orientation: 'portrait',
        description: 'Format vertical 4:5',
        usage: 'Posts Instagram/Facebook optimisés',
        icon: '📲',
        aspectRatio: 4 / 5,
        dpi: 72,
    },

    // Format HD (16:9)
    HD_1080: {
        id: 'hd_1080',
        name: 'Full HD',
        width: 1920,
        height: 1080,
        orientation: 'landscape',
        description: 'Format Full HD 1080p (16:9)',
        usage: 'Écrans, présentations, vidéos',
        icon: '🖥️',
        aspectRatio: 16 / 9,
        dpi: 72,
    },

    // Format 4K
    UHD_4K: {
        id: 'uhd_4k',
        name: '4K UHD',
        width: 3840,
        height: 2160,
        orientation: 'landscape',
        description: 'Format 4K Ultra HD (16:9)',
        usage: 'Écrans LED, grandes présentations',
        icon: '📺',
        aspectRatio: 16 / 9,
        dpi: 72,
    },

    // Format bannière web
    WEB_BANNER: {
        id: 'web_banner',
        name: 'Bannière Web',
        width: 1920,
        height: 480,
        orientation: 'landscape',
        description: 'Bannière site web (4:1)',
        usage: 'Headers de site, bannières',
        icon: '🌐',
        aspectRatio: 4,
        dpi: 72,
    },

    // Format affiche verticale
    POSTER_VERTICAL: {
        id: 'poster_vertical',
        name: 'Affiche Verticale',
        width: 1080,
        height: 1620,
        orientation: 'portrait',
        description: 'Format affiche 2:3',
        usage: 'Affiches événements',
        icon: '🎭',
        aspectRatio: 2 / 3,
        dpi: 150,
    },
};

// ============================================
// FORMAT CATEGORIES
// ============================================
export const FORMAT_CATEGORIES = {
    print: {
        name: 'Impression',
        icon: '🖨️',
        formats: ['a4_portrait', 'a4_landscape', 'a3_portrait'],
    },
    social: {
        name: 'Réseaux Sociaux',
        icon: '📱',
        formats: ['instagram_post', 'instagram_story', 'facebook_post', 'twitter_post', 'social_vertical'],
    },
    screen: {
        name: 'Écrans',
        icon: '🖥️',
        formats: ['hd_1080', 'uhd_4k', 'web_banner'],
    },
    poster: {
        name: 'Affiches',
        icon: '🎭',
        formats: ['poster_vertical', 'a3_portrait'],
    },
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Obtenir un format par son ID
 */
export const getFormatById = (formatId) => {
    const format = Object.values(EXPORT_FORMATS).find(f => f.id === formatId);
    return format || EXPORT_FORMATS.A4_PORTRAIT;
};

/**
 * Obtenir les formats par catégorie
 */
export const getFormatsByCategory = (categoryId) => {
    const category = FORMAT_CATEGORIES[categoryId];
    if (!category) return [];
    return category.formats.map(id => getFormatById(id));
};

/**
 * Calculer les dimensions d'affichage (preview)
 * Retourne les dimensions mises à l'échelle pour tenir dans un conteneur
 */
export const getPreviewDimensions = (format, maxWidth = 600, maxHeight = 800) => {
    const { width, height } = format;
    const scale = Math.min(maxWidth / width, maxHeight / height);

    return {
        width: Math.round(width * scale),
        height: Math.round(height * scale),
        scale,
    };
};

/**
 * Convertir mm en pixels selon le DPI
 */
export const mmToPixels = (mm, dpi = 300) => {
    return Math.round((mm / 25.4) * dpi);
};

/**
 * Convertir pixels en mm selon le DPI
 */
export const pixelsToMm = (pixels, dpi = 300) => {
    return Math.round((pixels / dpi) * 25.4);
};

/**
 * Obtenir la configuration PDF pour jsPDF
 */
export const getPdfConfig = (format) => {
    const orientation = format.orientation === 'landscape' ? 'l' : 'p';

    // Pour les formats A4/A3, utiliser directement le format
    if (format.id.startsWith('a4')) {
        return {
            orientation,
            unit: 'mm',
            format: 'a4',
        };
    }

    if (format.id.startsWith('a3')) {
        return {
            orientation,
            unit: 'mm',
            format: 'a3',
        };
    }

    // Pour les autres formats, utiliser les dimensions en pixels
    return {
        orientation,
        unit: 'px',
        format: [format.width, format.height],
    };
};

// ============================================
// EXPORT TEMPLATES
// ============================================

/**
 * Modèles d'export prédéfinis
 * Combine format + style + configuration
 */
export const EXPORT_TEMPLATES = {
    // Affiche Match
    MATCH_POSTER: {
        id: 'match_poster',
        name: 'Affiche de Match',
        description: 'Affiche professionnelle pour annoncer un match',
        format: 'a4_portrait',
        style: 'hybrid',
        icon: '🏆',
        category: 'match',
    },

    // Résumé de Match
    MATCH_SUMMARY: {
        id: 'match_summary',
        name: 'Résumé de Match',
        description: 'Résumé complet avec scores et événements',
        format: 'a4_portrait',
        style: 'hybrid',
        icon: '📊',
        category: 'match',
    },

    // Composition d'équipe
    SQUAD_LINEUP: {
        id: 'squad_lineup',
        name: 'Composition d\'équipe',
        description: 'Affichage tactique des 23 joueurs',
        format: 'a4_portrait',
        style: 'geometric',
        icon: '👥',
        category: 'team',
    },

    // Programme de matchs
    SCHEDULE_POSTER: {
        id: 'schedule_poster',
        name: 'Programme des Matchs',
        description: 'Calendrier des matchs du tournoi',
        format: 'a4_portrait',
        style: 'papercut',
        icon: '📅',
        category: 'schedule',
    },

    // Classement
    STANDINGS_TABLE: {
        id: 'standings_table',
        name: 'Tableau de Classement',
        description: 'Classement complet des équipes',
        format: 'a4_portrait',
        style: 'minimal',
        icon: '🏅',
        category: 'standings',
    },

    // Story Instagram
    MATCH_STORY: {
        id: 'match_story',
        name: 'Story Match',
        description: 'Format story pour les réseaux sociaux',
        format: 'instagram_story',
        style: 'hybrid',
        icon: '📱',
        category: 'social',
    },

    // Post Instagram Carré
    MATCH_SQUARE: {
        id: 'match_square',
        name: 'Post Carré',
        description: 'Format carré pour Instagram',
        format: 'instagram_post',
        style: 'geometric',
        icon: '📸',
        category: 'social',
    },

    // Profil d'équipe
    TEAM_PROFILE: {
        id: 'team_profile',
        name: 'Profil d\'équipe',
        description: 'Présentation complète d\'une équipe',
        format: 'a4_portrait',
        style: 'typographic',
        icon: '🏉',
        category: 'team',
    },

    // Statistiques
    STATS_INFOGRAPHIC: {
        id: 'stats_infographic',
        name: 'Infographie Stats',
        description: 'Statistiques visuelles du tournoi',
        format: 'social_vertical',
        style: 'geometric',
        icon: '📈',
        category: 'stats',
    },
};

/**
 * Obtenir un template par son ID
 */
export const getTemplateById = (templateId) => {
    return Object.values(EXPORT_TEMPLATES).find(t => t.id === templateId);
};

/**
 * Obtenir les templates par catégorie
 */
export const getTemplatesByCategory = (category) => {
    return Object.values(EXPORT_TEMPLATES).filter(t => t.category === category);
};

export default {
    EXPORT_FORMATS,
    FORMAT_CATEGORIES,
    EXPORT_TEMPLATES,
    getFormatById,
    getFormatsByCategory,
    getPreviewDimensions,
    mmToPixels,
    pixelsToMm,
    getPdfConfig,
    getTemplateById,
    getTemplatesByCategory,
};
