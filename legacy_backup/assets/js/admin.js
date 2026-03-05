/**
 * Admin Panel JavaScript
 * Core functionality for admin interface
 */

class AdminPanel {
    constructor() {
        this.data = {
            tournoi: null,
            equipes: [],
            matchs: [],
            joueurs: [],
            tarifs: null
        };
        this.storageKey = 'rugby_tournament_data';
    }

    /**
     * Initialize admin panel
     */
    async init() {
        // Check authentication
        if (!auth.requireAuth()) {
            return;
        }

        // Load data
        await this.loadData();

        // Update UI
        this.updateDashboard();
        this.setupEventListeners();

        // Update user info
        this.updateUserInfo();
    }

    /**
     * Load all data
     */
    async loadData() {
        try {
            // Try to load from localStorage first
            const savedData = localStorage.getItem(this.storageKey);

            if (savedData) {
                this.data = JSON.parse(savedData);
                console.log('Data loaded from localStorage');
            } else {
                // Load from JSON files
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

                // Try to load joueurs if exists
                try {
                    const joueurs = await this.fetchJSON('data/joueurs.json');
                    this.data.joueurs = joueurs.joueurs || [];
                } catch (e) {
                    this.data.joueurs = [];
                }

                console.log('Data loaded from JSON files');
            }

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
     * Save data to localStorage
     */
    saveData() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.data));
            this.showSuccess('Données sauvegardées avec succès');
            return true;
        } catch (error) {
            console.error('Error saving data:', error);
            this.showError('Erreur lors de la sauvegarde des données');
            return false;
        }
    }

    /**
     * Export data as JSON file
     */
    exportData() {
        const dataStr = JSON.stringify(this.data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `rugby-tournament-backup-${new Date().toISOString().split('T')[0]}.json`;
        link.click();

        URL.revokeObjectURL(url);
        this.showSuccess('Export réussi');
    }

    /**
     * Import data from JSON file
     */
    async importData(file) {
        try {
            const text = await file.text();
            const importedData = JSON.parse(text);

            // Validate data structure
            if (!importedData.tournoi || !importedData.equipes || !importedData.matchs) {
                throw new Error('Invalid data structure');
            }

            this.data = importedData;
            this.saveData();
            this.updateDashboard();
            this.showSuccess('Import réussi');

            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            this.showError('Erreur lors de l\'import des données');
            return false;
        }
    }

    /**
     * Update dashboard statistics
     */
    updateDashboard() {
        // Update stats if on dashboard page
        const stats = this.getGlobalStats();

        this.updateElement('stat-equipes', this.data.equipes.length);
        this.updateElement('stat-matchs-total', this.data.matchs.length);
        this.updateElement('stat-matchs-joues', stats.matchsJoues);
        this.updateElement('stat-matchs-programmes', stats.matchsProgrammes);
        this.updateElement('stat-joueurs', this.data.joueurs.length);
    }

    /**
     * Get global statistics
     */
    getGlobalStats() {
        const matchsJoues = this.data.matchs.filter(m => m.statut === 'termine').length;
        const matchsProgrammes = this.data.matchs.filter(m => m.statut === 'programme').length;

        return {
            totalEquipes: this.data.equipes.length,
            totalMatchs: this.data.matchs.length,
            matchsJoues,
            matchsProgrammes,
            totalJoueurs: this.data.joueurs.length
        };
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Logout button
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
                    auth.logout();
                }
            });
        }

        // Export button
        const exportBtn = document.getElementById('exportDataBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportData());
        }

        // Import button
        const importBtn = document.getElementById('importDataBtn');
        if (importBtn) {
            importBtn.addEventListener('click', () => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.json';
                input.onchange = (e) => {
                    const file = e.target.files[0];
                    if (file) {
                        this.importData(file);
                    }
                };
                input.click();
            });
        }
    }

    /**
     * Update user info in sidebar
     */
    updateUserInfo() {
        const username = auth.getUsername();
        const userNameEl = document.getElementById('adminUsername');
        const userAvatarEl = document.getElementById('adminAvatar');

        if (userNameEl) {
            userNameEl.textContent = username;
        }

        if (userAvatarEl) {
            userAvatarEl.textContent = username ? username.charAt(0).toUpperCase() : 'A';
        }
    }

    /**
     * Helper: Update element content
     */
    updateElement(id, content) {
        const el = document.getElementById(id);
        if (el) el.textContent = content;
    }

    /**
     * Show success message
     */
    showSuccess(message) {
        this.showToast(message, 'success');
    }

    /**
     * Show error message
     */
    showError(message) {
        this.showToast(message, 'error');
    }

    /**
     * Show toast notification
     */
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const icon = type === 'success'
            ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>'
            : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>';

        toast.innerHTML = `${icon}<span>${message}</span>`;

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

// Create global admin instance
const adminPanel = new AdminPanel();

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    adminPanel.init();
});

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AdminPanel, adminPanel };
}
