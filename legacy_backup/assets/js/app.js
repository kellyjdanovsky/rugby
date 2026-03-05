/**
 * Rugby Tournament - Main Application
 * Core application logic and data management
 */

class RugbyApp {
    constructor() {
        this.data = {
            tournoi: null,
            equipes: null,
            matchs: null,
            tarifs: null
        };
        this.i18n = null;
        this.currentPage = 'accueil';
        this.eventListeners = new Map();
    }

    /**
     * Initialize the application
     */
    async init() {
        try {
            // Show loading state
            this.showLoading(true);

            // Initialize i18n
            this.i18n = await i18n.init();

            // Load all data
            await this.loadAllData();

            // Setup event listeners
            this.setupEventListeners();

            // Initialize page-specific content
            this.initCurrentPage();

            // Hide loading state
            this.showLoading(false);

            console.log('Rugby Tournament App initialized successfully');
        } catch (error) {
            console.error('Failed to initialize app:', error);
            this.showError('Erreur lors du chargement de l\'application');
        }
    }

    /**
     * Load all JSON data files
     */
    async loadAllData() {
        try {
            const [tournoi, equipes, matchs, tarifs] = await Promise.all([
                this.fetchJSON('data/tournoi.json'),
                this.fetchJSON('data/equipes.json'),
                this.fetchJSON('data/matchs.json'),
                this.fetchJSON('data/tarifs.json')
            ]);

            this.data.tournoi = tournoi.tournoi;
            this.data.equipes = equipes.equipes;
            this.data.matchs = matchs.matchs;
            this.data.tarifs = tarifs.tarifs;

            return this.data;
        } catch (error) {
            console.error('Error loading data:', error);
            throw error;
        }
    }

    /**
     * Fetch JSON helper
     */
    async fetchJSON(url) {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Failed to fetch ${url}`);
        return response.json();
    }

    /**
     * Get team by ID
     */
    getTeam(id) {
        return this.data.equipes?.find(e => e.id === id);
    }

    /**
     * Get matches filtered by criteria
     */
    getMatchs(filters = {}) {
        let matchs = [...(this.data.matchs || [])];

        if (filters.journee) {
            matchs = matchs.filter(m => m.journee === filters.journee);
        }

        if (filters.statut) {
            matchs = matchs.filter(m => m.statut === filters.statut);
        }

        if (filters.equipeId) {
            matchs = matchs.filter(m =>
                m.equipe_domicile.id === filters.equipeId ||
                m.equipe_exterieur.id === filters.equipeId
            );
        }

        return matchs;
    }

    /**
     * Get unique journees
     */
    getJournees() {
        const journees = [...new Set(this.data.matchs?.map(m => m.journee) || [])];
        return journees.sort((a, b) => a - b);
    }

    /**
     * Calculate team rankings
     */
    calculateRankings() {
        const rankings = this.data.equipes.map(equipe => {
            const stats = {
                id: equipe.id,
                equipe: equipe,
                mj: 0, // Matchs joués
                v: 0,  // Victoires
                n: 0,  // Nuls
                d: 0,  // Défaites
                pm: 0, // Points marqués
                pe: 0, // Points encaissés
                essais: 0,
                bonus_off: 0, // Bonus offensif
                bonus_def: 0, // Bonus défensif
                pts: 0 // Points classement
            };

            this.data.matchs
                .filter(m => m.statut === 'termine')
                .forEach(match => {
                    const isHome = match.equipe_domicile.id === equipe.id;
                    const isAway = match.equipe_exterieur.id === equipe.id;

                    if (isHome || isAway) {
                        stats.mj++;

                        const scoreFor = isHome ? match.equipe_domicile.score : match.equipe_exterieur.score;
                        const scoreAgainst = isHome ? match.equipe_exterieur.score : match.equipe_domicile.score;
                        const essaisFor = isHome ? match.essais?.domicile : match.essais?.exterieur;

                        stats.pm += scoreFor;
                        stats.pe += scoreAgainst;
                        stats.essais += essaisFor || 0;

                        // Calculate result
                        if (scoreFor > scoreAgainst) {
                            stats.v++;
                            stats.pts += 4; // 4 points pour victoire
                        } else if (scoreFor === scoreAgainst) {
                            stats.n++;
                            stats.pts += 2; // 2 points pour nul
                        } else {
                            stats.d++;
                            // Bonus défensif si défaite de 7 points ou moins
                            if (scoreAgainst - scoreFor <= 7) {
                                stats.bonus_def++;
                                stats.pts += 1;
                            }
                        }

                        // Bonus offensif (4 essais ou plus)
                        if (essaisFor >= 4) {
                            stats.bonus_off++;
                            stats.pts += 1;
                        }
                    }
                });

            stats.diff = stats.pm - stats.pe;

            return stats;
        });

        // Sort by points, then diff, then pm
        return rankings.sort((a, b) => {
            if (b.pts !== a.pts) return b.pts - a.pts;
            if (b.diff !== a.diff) return b.diff - a.diff;
            return b.pm - a.pm;
        });
    }

    /**
     * Get global statistics
     */
    getGlobalStats() {
        const terminatedMatchs = this.data.matchs.filter(m => m.statut === 'termine');

        let totalPoints = 0;
        let totalEssais = 0;
        let maxScore = 0;
        let totalAfluence = 0;

        terminatedMatchs.forEach(match => {
            const homeScore = match.equipe_domicile.score || 0;
            const awayScore = match.equipe_exterieur.score || 0;
            totalPoints += homeScore + awayScore;

            if (match.essais) {
                totalEssais += (match.essais.domicile || 0) + (match.essais.exterieur || 0);
            }

            maxScore = Math.max(maxScore, homeScore, awayScore);
            totalAfluence += match.affluence || 0;
        });

        return {
            matchsJoues: terminatedMatchs.length,
            matchsProgrammes: this.data.matchs.filter(m => m.statut === 'programme').length,
            totalPoints,
            totalEssais,
            moyennePoints: terminatedMatchs.length ? Math.round(totalPoints / terminatedMatchs.length) : 0,
            maxScore,
            totalAfluence,
            moyenneAfluence: terminatedMatchs.length ? Math.round(totalAfluence / terminatedMatchs.length) : 0
        };
    }

    /**
     * Setup global event listeners
     */
    setupEventListeners() {
        // Language switcher
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const lang = e.target.dataset.lang;
                this.switchLanguage(lang);
            });
        });

        // Navigation active state
        document.querySelectorAll('.nav-link').forEach(link => {
            const href = link.getAttribute('href');
            if (window.location.pathname.includes(href)) {
                link.classList.add('active');
            }
        });

        // Header scroll effect
        window.addEventListener('scroll', () => {
            const header = document.querySelector('.header');
            if (header) {
                header.classList.toggle('scrolled', window.scrollY > 50);
            }
        });
    }

    /**
     * Switch language
     */
    async switchLanguage(lang) {
        await this.i18n.switchLanguage(lang);

        // Update language buttons
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lang === lang);
        });

        // Re-render page content
        this.initCurrentPage();
    }

    /**
     * Initialize current page based on URL
     */
    initCurrentPage() {
        const path = window.location.pathname;

        if (path.includes('calendrier')) {
            this.renderCalendar();
        } else if (path.includes('classement')) {
            this.renderClassement();
        } else if (path.includes('statistiques')) {
            this.renderStatistiques();
        } else if (path.includes('export')) {
            // Export pages have their own initialization
        } else {
            this.renderDashboard();
        }
    }

    /**
     * Render Dashboard
     */
    renderDashboard() {
        const container = document.getElementById('dashboard-content');
        if (!container) return;

        const stats = this.getGlobalStats();
        const rankings = this.calculateRankings().slice(0, 5);
        const nextMatchs = this.getMatchs({ statut: 'programme' }).slice(0, 3);
        const recentMatchs = this.getMatchs({ statut: 'termine' }).slice(-3).reverse();

        // Update stats cards
        this.updateElement('stat-matchs-joues', stats.matchsJoues);
        this.updateElement('stat-matchs-programmes', stats.matchsProgrammes);
        this.updateElement('stat-total-essais', stats.totalEssais);
        this.updateElement('stat-moyenne-affluence', stats.moyenneAfluence.toLocaleString());

        // Render next matches
        this.renderMatchList('next-matchs', nextMatchs);

        // Render recent matches
        this.renderMatchList('recent-matchs', recentMatchs);

        // Render mini rankings
        this.renderMiniRankings('mini-classement', rankings);
    }

    /**
     * Render Calendar page
     */
    renderCalendar() {
        const journees = this.getJournees();

        // Render journee tabs
        this.renderJourneeTabs(journees);

        // Render matches for first journee by default
        const activeJournee = journees[0] || 1;
        this.renderMatchsForJournee(activeJournee);
    }

    /**
     * Render journee tabs
     */
    renderJourneeTabs(journees) {
        const container = document.getElementById('journee-tabs');
        if (!container) return;

        container.innerHTML = journees.map((j, index) => `
      <button class="journee-tab ${index === 0 ? 'active' : ''}" data-journee="${j}">
        ${this.i18n.t('calendrier.journee')} ${j}
      </button>
    `).join('');

        // Add click handlers
        container.querySelectorAll('.journee-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                container.querySelectorAll('.journee-tab').forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                this.renderMatchsForJournee(parseInt(e.target.dataset.journee));
            });
        });
    }

    /**
     * Render matches for a specific journee
     */
    renderMatchsForJournee(journee) {
        const container = document.getElementById('matchs-list');
        if (!container) return;

        const matchs = this.getMatchs({ journee });

        container.innerHTML = matchs.map(match => this.renderMatchCard(match)).join('');
    }

    /**
     * Render a single match card
     */
    renderMatchCard(match) {
        const homeTeam = this.getTeam(match.equipe_domicile.id);
        const awayTeam = this.getTeam(match.equipe_exterieur.id);
        const isTermine = match.statut === 'termine';

        return `
      <div class="match-card ${match.statut}">
        <div class="match-header">
          <div class="match-date">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span>${this.i18n.formatDate(match.date, 'full')}</span>
            <span class="match-time">${match.heure}</span>
          </div>
          <span class="match-status ${match.statut}">
            ${this.i18n.t(`calendrier.statut.${match.statut}`)}
          </span>
        </div>
        
        <div class="match-teams">
          <div class="match-team home">
            <div class="team-logo">
              <div class="team-initial" style="background: ${homeTeam?.couleurPrimaire || '#e94560'}">
                ${homeTeam?.nomCourt || 'HOM'}
              </div>
            </div>
            <div class="team-info">
              <span class="team-name">${homeTeam?.nom || 'Équipe Domicile'}</span>
              <span class="team-city">${homeTeam?.ville || ''}</span>
            </div>
          </div>
          
          ${isTermine ? `
            <div class="match-score">
              <span class="score-number">${match.equipe_domicile.score}</span>
              <span class="score-separator">-</span>
              <span class="score-number">${match.equipe_exterieur.score}</span>
            </div>
          ` : `
            <div class="match-vs">${this.i18n.t('calendrier.vs')}</div>
          `}
          
          <div class="match-team away">
            <div class="team-info">
              <span class="team-name">${awayTeam?.nom || 'Équipe Extérieur'}</span>
              <span class="team-city">${awayTeam?.ville || ''}</span>
            </div>
            <div class="team-logo">
              <div class="team-initial" style="background: ${awayTeam?.couleurPrimaire || '#3b82f6'}">
                ${awayTeam?.nomCourt || 'EXT'}
              </div>
            </div>
          </div>
        </div>
        
        <div class="match-info">
          <div class="match-info-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            <span>${match.lieu}, ${match.ville}</span>
          </div>
          <div class="match-info-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
            </svg>
            <span>${this.i18n.t('tarifs.adulte')}: ${this.i18n.formatCurrency(this.data.tarifs?.adulte?.prix || 5000)}</span>
          </div>
        </div>
      </div>
    `;
    }

    /**
     * Render match list
     */
    renderMatchList(containerId, matchs) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = matchs.map(match => this.renderMatchCard(match)).join('');
    }

    /**
     * Render Classement page
     */
    renderClassement() {
        const container = document.getElementById('classement-table');
        if (!container) return;

        const rankings = this.calculateRankings();

        container.innerHTML = `
      <table class="table">
        <thead>
          <tr>
            <th>${this.i18n.t('classement.rang')}</th>
            <th>${this.i18n.t('classement.equipe')}</th>
            <th>${this.i18n.t('classement.mj')}</th>
            <th>${this.i18n.t('classement.v')}</th>
            <th>${this.i18n.t('classement.n')}</th>
            <th>${this.i18n.t('classement.d')}</th>
            <th>${this.i18n.t('classement.pm')}</th>
            <th>${this.i18n.t('classement.pe')}</th>
            <th>${this.i18n.t('classement.diff')}</th>
            <th>${this.i18n.t('classement.pts')}</th>
          </tr>
        </thead>
        <tbody>
          ${rankings.map((r, index) => `
            <tr>
              <td class="rank rank-${index + 1}">${index + 1}</td>
              <td>
                <div class="team-cell">
                  <div class="team-logo-small" style="background: ${r.equipe.couleurPrimaire}">
                    ${r.equipe.nomCourt}
                  </div>
                  <span>${r.equipe.nom}</span>
                </div>
              </td>
              <td>${r.mj}</td>
              <td>${r.v}</td>
              <td>${r.n}</td>
              <td>${r.d}</td>
              <td>${r.pm}</td>
              <td>${r.pe}</td>
              <td class="${r.diff >= 0 ? 'text-success' : 'text-error'}">${r.diff > 0 ? '+' : ''}${r.diff}</td>
              <td class="points">${r.pts}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
    }

    /**
     * Render mini rankings for dashboard
     */
    renderMiniRankings(containerId, rankings) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = rankings.map((r, index) => `
      <div class="mini-rank-item">
        <span class="rank rank-${index + 1}">${index + 1}</span>
        <div class="team-logo-small" style="background: ${r.equipe.couleurPrimaire}">
          ${r.equipe.nomCourt}
        </div>
        <span class="team-name">${r.equipe.nom}</span>
        <span class="points">${r.pts} pts</span>
      </div>
    `).join('');
    }

    /**
     * Render Statistiques page
     */
    renderStatistiques() {
        const container = document.getElementById('stats-content');
        if (!container) return;

        const stats = this.getGlobalStats();
        const rankings = this.calculateRankings();

        // Update stat cards
        document.querySelectorAll('.stat-value[data-stat]').forEach(el => {
            const key = el.dataset.stat;
            if (stats[key] !== undefined) {
                el.textContent = stats[key].toLocaleString();
            }
        });
    }

    /**
     * Helper: Update element content
     */
    updateElement(id, content) {
        const el = document.getElementById(id);
        if (el) el.textContent = content;
    }

    /**
     * Show/hide loading state
     */
    showLoading(show) {
        const loader = document.getElementById('loading');
        if (loader) {
            loader.style.display = show ? 'flex' : 'none';
        }
    }

    /**
     * Show error message
     */
    showError(message) {
        const toast = document.createElement('div');
        toast.className = 'toast error';
        toast.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="15" y1="9" x2="9" y2="15"></line>
        <line x1="9" y1="9" x2="15" y2="15"></line>
      </svg>
      <span>${message}</span>
    `;

        const container = document.querySelector('.toast-container') || document.body;
        container.appendChild(toast);

        setTimeout(() => toast.remove(), 5000);
    }

    /**
     * Show success message
     */
    showSuccess(message) {
        const toast = document.createElement('div');
        toast.className = 'toast success';
        toast.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>
      <span>${message}</span>
    `;

        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        container.appendChild(toast);

        setTimeout(() => toast.remove(), 3000);
    }
}

// Create global app instance
const app = new RugbyApp();

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RugbyApp, app };
}
