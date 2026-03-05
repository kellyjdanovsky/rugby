/**
 * Rugby Tournament - Internationalization Manager
 * Handles multiple languages (French/Malagasy)
 */

class I18nManager {
  constructor() {
    this.currentLang = 'fr';
    this.translations = {};
    this.listeners = [];
    
    // Date formatting options
    this.dateOptions = {
      mg: {
        weekdays: ['Alahady', 'Alatsinainy', 'Talata', 'Alarobia', 'Alakamisy', 'Zoma', 'Sabotsy'],
        weekdaysShort: ['Alah', 'Alats', 'Tal', 'Alar', 'Alak', 'Zom', 'Sab'],
        months: ['Janoary', 'Febroary', 'Martsa', 'Aprily', 'Mey', 'Jona', 'Jolay', 'Aogositra', 'Septambra', 'Oktobra', 'Novambra', 'Desambra'],
        monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'Mey', 'Jon', 'Jol', 'Aog', 'Sep', 'Okt', 'Nov', 'Des']
      },
      fr: {
        weekdays: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
        weekdaysShort: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
        months: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
        monthsShort: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']
      }
    };
  }

  /**
   * Load translations for a specific language
   * @param {string} lang - Language code ('fr' or 'mg')
   */
  async loadTranslations(lang) {
    try {
      if (!this.translations[lang]) {
        const response = await fetch(`data/i18n/${lang}.json`);
        if (!response.ok) throw new Error(`Failed to load ${lang}.json`);
        this.translations[lang] = await response.json();
      }
      this.currentLang = lang;
      this.notifyListeners();
      this.updateDOM();
      return this.translations[lang];
    } catch (error) {
      console.error('Error loading translations:', error);
      throw error;
    }
  }

  /**
   * Get translation for a key
   * @param {string} key - Dot-separated key path (e.g., 'calendrier.titre')
   * @param {Object} params - Optional parameters for interpolation
   */
  t(key, params = {}) {
    const keys = key.split('.');
    let value = this.translations[this.currentLang];
    
    for (const k of keys) {
      if (value === undefined) return key;
      value = value[k];
    }
    
    if (value === undefined) return key;
    
    // Handle parameter interpolation
    if (typeof value === 'string' && Object.keys(params).length > 0) {
      return value.replace(/\{\{(\w+)\}\}/g, (match, paramKey) => {
        return params[paramKey] !== undefined ? params[paramKey] : match;
      });
    }
    
    return value;
  }

  /**
   * Format a date according to current language
   * @param {string|Date} date - Date to format
   * @param {string} format - Format type: 'long', 'short', 'full', 'numeric'
   */
  formatDate(date, format = 'long') {
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';
    
    const lang = this.dateOptions[this.currentLang];
    const day = d.getDate();
    const weekday = d.getDay();
    const month = d.getMonth();
    const year = d.getFullYear();
    
    switch (format) {
      case 'full':
        return `${lang.weekdays[weekday]} ${day} ${lang.months[month]} ${year}`;
      case 'long':
        return `${day} ${lang.months[month]} ${year}`;
      case 'short':
        return `${day} ${lang.monthsShort[month]} ${year}`;
      case 'weekday':
        return lang.weekdays[weekday];
      case 'weekdayShort':
        return lang.weekdaysShort[weekday];
      case 'numeric':
        return `${String(day).padStart(2, '0')}/${String(month + 1).padStart(2, '0')}/${year}`;
      default:
        return `${day} ${lang.months[month]} ${year}`;
    }
  }

  /**
   * Format currency (Ariary)
   * @param {number} amount - Amount to format
   * @param {boolean} showSymbol - Whether to show currency symbol
   */
  formatCurrency(amount, showSymbol = true) {
    const formatted = amount.toLocaleString('fr-FR');
    return showSymbol ? `${formatted} Ar` : formatted;
  }

  /**
   * Format time
   * @param {string} time - Time string (HH:MM)
   */
  formatTime(time) {
    return time;
  }

  /**
   * Get current language
   */
  getCurrentLang() {
    return this.currentLang;
  }

  /**
   * Get available languages
   */
  getAvailableLanguages() {
    return [
      { code: 'fr', name: 'Français', flag: '🇫🇷' },
      { code: 'mg', name: 'Malagasy', flag: '🇲🇬' }
    ];
  }

  /**
   * Switch language
   * @param {string} lang - Language code
   */
  async switchLanguage(lang) {
    if (this.currentLang === lang) return;
    await this.loadTranslations(lang);
    localStorage.setItem('rugby-lang', lang);
  }

  /**
   * Initialize with saved language preference
   */
  async init() {
    const savedLang = localStorage.getItem('rugby-lang') || 'fr';
    await this.loadTranslations(savedLang);
    return this;
  }

  /**
   * Add listener for language changes
   * @param {Function} callback - Callback function
   */
  onLanguageChange(callback) {
    this.listeners.push(callback);
  }

  /**
   * Notify all listeners of language change
   */
  notifyListeners() {
    this.listeners.forEach(callback => callback(this.currentLang));
  }

  /**
   * Update all DOM elements with data-i18n attribute
   */
  updateDOM() {
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const key = element.getAttribute('data-i18n');
      const translation = this.t(key);
      
      if (element.hasAttribute('data-i18n-attr')) {
        const attr = element.getAttribute('data-i18n-attr');
        element.setAttribute(attr, translation);
      } else {
        element.textContent = translation;
      }
    });

    // Update placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
      const key = element.getAttribute('data-i18n-placeholder');
      element.placeholder = this.t(key);
    });

    // Update titles
    document.querySelectorAll('[data-i18n-title]').forEach(element => {
      const key = element.getAttribute('data-i18n-title');
      element.title = this.t(key);
    });

    // Update document title
    const pageTitleKey = document.body.getAttribute('data-page-title');
    if (pageTitleKey) {
      document.title = `${this.t(pageTitleKey)} - ${this.t('app.titre')}`;
    }
  }

  /**
   * Get bilingual text (returns object with fr/mg)
   * @param {Object} obj - Object with fr/mg keys
   */
  getBilingual(obj) {
    if (!obj) return '';
    return obj[this.currentLang] || obj.fr || '';
  }
}

// Create and export singleton instance
const i18n = new I18nManager();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { I18nManager, i18n };
}
