/**
 * Tournament Manager
 * Handles tournament CRUD operations
 */

class TournamentManager {
    constructor(adminPanel) {
        this.adminPanel = adminPanel;
    }

    /**
     * Load tournament data into form
     */
    loadForm() {
        const tournoi = this.adminPanel.data.tournoi;
        if (!tournoi) return;

        // Basic info
        this.setValue('id', tournoi.id);
        this.setValue('nom_fr', tournoi.nom?.fr || '');
        this.setValue('nom_mg', tournoi.nom?.mg || '');
        this.setValue('organisateur_fr', tournoi.organisateur?.fr || '');
        this.setValue('organisateur_mg', tournoi.organisateur?.mg || '');
        this.setValue('saison', tournoi.saison || '');
        this.setValue('dateDebut', tournoi.dateDebut || '');
        this.setValue('dateFin', tournoi.dateFin || '');

        // Contacts
        if (tournoi.contacts) {
            this.setValue('telephone', tournoi.contacts.telephone || '');
            this.setValue('mobile', tournoi.contacts.mobile || '');
            this.setValue('email', tournoi.contacts.email || '');
            this.setValue('site', tournoi.contacts.site || '');
        }

        // Social
        if (tournoi.reseauxSociaux) {
            this.setValue('facebook', tournoi.reseauxSociaux.facebook || '');
            this.setValue('instagram', tournoi.reseauxSociaux.instagram || '');
            this.setValue('twitter', tournoi.reseauxSociaux.twitter || '');
            this.setValue('youtube', tournoi.reseauxSociaux.youtube || '');
        }
    }

    /**
     * Save tournament from form
     */
    saveForm(formData) {
        const tournoi = {
            id: formData.get('id'),
            nom: {
                fr: formData.get('nom_fr'),
                mg: formData.get('nom_mg') || formData.get('nom_fr')
            },
            organisateur: {
                fr: formData.get('organisateur_fr'),
                mg: formData.get('organisateur_mg') || formData.get('organisateur_fr')
            },
            saison: formData.get('saison'),
            dateDebut: formData.get('dateDebut'),
            dateFin: formData.get('dateFin'),
            contacts: {
                telephone: formData.get('telephone'),
                mobile: formData.get('mobile'),
                email: formData.get('email'),
                site: formData.get('site')
            },
            reseauxSociaux: {
                facebook: formData.get('facebook'),
                instagram: formData.get('instagram'),
                twitter: formData.get('twitter'),
                youtube: formData.get('youtube')
            },
            couleurs: this.adminPanel.data.tournoi?.couleurs || {
                primaire: '#1a1a2e',
                secondaire: '#16213e',
                accent: '#e94560',
                or: '#FFD700',
                argent: '#C0C0C0',
                bronze: '#CD7F32'
            },
            logo: this.adminPanel.data.tournoi?.logo || 'assets/logos/tournoi.svg',
            sponsors: this.adminPanel.data.tournoi?.sponsors || []
        };

        this.adminPanel.data.tournoi = tournoi;
        this.adminPanel.saveData();

        return tournoi;
    }

    /**
     * Helper to set input value
     */
    setValue(id, value) {
        const el = document.getElementById(id);
        if (el) el.value = value || '';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    if (typeof adminPanel !== 'undefined') {
        const tournamentManager = new TournamentManager(adminPanel);

        // Load existing data
        setTimeout(() => {
            tournamentManager.loadForm();
        }, 500);

        // Handle form submission
        const form = document.getElementById('tournoiForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(form);
                tournamentManager.saveForm(formData);
                adminPanel.showSuccess('Tournoi enregistré avec succès !');

                setTimeout(() => {
                    window.location.href = 'admin.html';
                }, 1000);
            });
        }
    }
});
