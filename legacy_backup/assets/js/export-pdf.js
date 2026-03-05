/**
 * Rugby Tournament - PDF Export Generator
 * Professional PDF generation with jsPDF
 */

class PDFGenerator {
    constructor() {
        this.pdf = null;
        this.config = {
            orientation: 'landscape',
            unit: 'mm',
            format: 'a4',
            compress: true
        };
    }

    /**
     * Load jsPDF library dynamically
     */
    async loadLibrary() {
        if (window.jspdf) return;

        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    /**
     * Generate PDF from HTML content
     * @param {HTMLElement} element - Element to convert
     * @param {Object} options - PDF options
     */
    async generate(element, options = {}) {
        try {
            await this.loadLibrary();
            await this.loadHtml2Canvas();

            const config = { ...this.config, ...options };
            const { jsPDF } = window.jspdf;

            this.pdf = new jsPDF({
                orientation: config.orientation,
                unit: config.unit,
                format: config.format,
                compress: config.compress
            });

            // Get PDF dimensions
            const pdfWidth = this.pdf.internal.pageSize.getWidth();
            const pdfHeight = this.pdf.internal.pageSize.getHeight();

            // Configure html2canvas
            const canvas = await html2canvas(element, {
                scale: config.quality === 'print' ? 3 : 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#1a1a2e',
                logging: false,
                width: element.scrollWidth,
                height: element.scrollHeight
            });

            // Calculate dimensions to fit page
            const imgData = canvas.toDataURL('image/png');
            const imgWidth = pdfWidth;
            const imgHeight = (canvas.height * pdfWidth) / canvas.width;

            // Add pages if content is longer than one page
            let heightLeft = imgHeight;
            let position = 0;

            this.pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pdfHeight;

            while (heightLeft > 0) {
                position = heightLeft - imgHeight;
                this.pdf.addPage();
                this.pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pdfHeight;
            }

            // Add metadata
            this.pdf.setProperties({
                title: options.title || 'Rugby Tournament Export',
                subject: options.subject || 'Tournament Calendar',
                author: 'Rugby Regional Madagascar',
                keywords: 'rugby, tournament, madagascar, calendar',
                creator: 'Rugby Tournament Manager'
            });

            return this.pdf;
        } catch (error) {
            console.error('PDF generation error:', error);
            throw error;
        }
    }

    /**
     * Load html2canvas library
     */
    async loadHtml2Canvas() {
        if (window.html2canvas) return;

        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    /**
     * Download the generated PDF
     * @param {string} filename - Name of the file
     */
    download(filename = 'export.pdf') {
        if (!this.pdf) {
            console.error('No PDF generated');
            return;
        }
        this.pdf.save(filename);
    }

    /**
     * Get PDF as Blob
     */
    getBlob() {
        if (!this.pdf) return null;
        return this.pdf.output('blob');
    }

    /**
     * Get PDF as data URL
     */
    getDataUrl() {
        if (!this.pdf) return null;
        return this.pdf.output('dataurlstring');
    }

    /**
     * Open PDF in new tab
     */
    preview() {
        if (!this.pdf) return;
        const blob = this.pdf.output('blob');
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
    }
}

/**
 * Export Manager - Handles complete export workflow
 */
class ExportManager {
    constructor() {
        this.pdfGenerator = new PDFGenerator();
        this.imageGenerator = null;
        this.currentTemplate = null;
        this.config = {
            type: 'calendrier',
            template: 'moderne',
            langue: 'fr',
            format: 'PDF',
            orientation: 'landscape',
            quality: 'hd',
            journees: [],
            options: {
                showHeader: true,
                showSponsors: true,
                showTarifs: true,
                showContacts: true,
                animate: false
            }
        };
    }

    /**
     * Set export configuration
     */
    setConfig(config) {
        this.config = { ...this.config, ...config };
    }

    /**
     * Generate export preview
     */
    async generatePreview(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        // Load template
        const templateHtml = await this.loadTemplate();
        container.innerHTML = templateHtml;

        // Populate with data
        await this.populateTemplate(container);

        return container;
    }

    /**
     * Load template HTML
     */
    async loadTemplate() {
        const templatePath = `assets/templates/${this.config.type}/template-${this.config.template}.html`;

        try {
            const response = await fetch(templatePath);
            if (!response.ok) {
                // Return default template if file not found
                return this.getDefaultTemplate();
            }
            return await response.text();
        } catch (error) {
            console.log('Using default template');
            return this.getDefaultTemplate();
        }
    }

    /**
     * Get default template based on type
     */
    getDefaultTemplate() {
        switch (this.config.type) {
            case 'calendrier':
                return this.getCalendarTemplate();
            case 'classement':
                return this.getRankingTemplate();
            case 'statistiques':
                return this.getStatsTemplate();
            default:
                return this.getCalendarTemplate();
        }
    }

    /**
     * Default calendar template
     */
    getCalendarTemplate() {
        return `
      <div class="export-container ${this.config.orientation} template-${this.config.template}">
        <div class="export-header">
          <div class="export-logo">
            <div class="rugby-ball-icon">🏉</div>
          </div>
          <h1 class="export-title" data-field="title"></h1>
          <p class="export-subtitle" data-field="subtitle"></p>
          <span class="export-saison" data-field="saison"></span>
        </div>
        
        <div class="export-body">
          <div id="export-journees"></div>
        </div>
        
        <div class="export-footer">
          <div class="export-footer-content">
            <div class="export-tarifs" id="export-tarifs"></div>
            <div class="export-contacts" id="export-contacts"></div>
          </div>
        </div>
        
        <div class="export-sponsors" id="export-sponsors"></div>
        
        <div class="export-copyright" data-field="copyright"></div>
      </div>
    `;
    }

    /**
     * Default ranking template
     */
    getRankingTemplate() {
        return `
      <div class="export-container ${this.config.orientation} template-${this.config.template}">
        <div class="export-header">
          <div class="export-logo">
            <div class="rugby-ball-icon">🏆</div>
          </div>
          <h1 class="export-title" data-field="title"></h1>
          <p class="export-subtitle" data-field="subtitle"></p>
        </div>
        
        <div class="export-body">
          <div class="export-podium" id="export-podium"></div>
          <div class="export-classement-container" id="export-classement"></div>
        </div>
        
        <div class="export-footer">
          <div class="export-footer-content">
            <div class="export-contacts" id="export-contacts"></div>
          </div>
        </div>
        
        <div class="export-sponsors" id="export-sponsors"></div>
        
        <div class="export-copyright" data-field="copyright"></div>
      </div>
    `;
    }

    /**
     * Default stats template
     */
    getStatsTemplate() {
        return `
      <div class="export-container ${this.config.orientation} template-${this.config.template}">
        <div class="export-header">
          <div class="export-logo">
            <div class="rugby-ball-icon">📊</div>
          </div>
          <h1 class="export-title" data-field="title"></h1>
          <p class="export-subtitle" data-field="subtitle"></p>
        </div>
        
        <div class="export-body">
          <div class="export-stats-grid" id="export-stats"></div>
          <div class="export-charts" id="export-charts"></div>
        </div>
        
        <div class="export-footer">
          <div class="export-contacts" id="export-contacts"></div>
        </div>
        
        <div class="export-copyright" data-field="copyright"></div>
      </div>
    `;
    }

    /**
     * Populate template with data
     */
    async populateTemplate(container) {
        // Wait for app data
        if (!app.data.tournoi) {
            await app.loadAllData();
        }

        const lang = this.config.langue;
        await i18n.loadTranslations(lang);

        const tournoi = app.data.tournoi;

        // Populate header
        const title = container.querySelector('[data-field="title"]');
        if (title) title.textContent = i18n.getBilingual(tournoi.nom);

        const subtitle = container.querySelector('[data-field="subtitle"]');
        if (subtitle) subtitle.textContent = i18n.t(`${this.config.type}.titre`);

        const saison = container.querySelector('[data-field="saison"]');
        if (saison) saison.textContent = i18n.t('general.saison') + ': ' + tournoi.saison;

        const copyright = container.querySelector('[data-field="copyright"]');
        if (copyright) copyright.textContent = `© ${new Date().getFullYear()} ${i18n.getBilingual(tournoi.organisateur)} - ${i18n.t('general.droitsReserves')}`;

        // Populate based on type
        switch (this.config.type) {
            case 'calendrier':
                await this.populateCalendar(container);
                break;
            case 'classement':
                await this.populateClassement(container);
                break;
            case 'statistiques':
                await this.populateStats(container);
                break;
        }

        // Populate common elements
        if (this.config.options.showTarifs) {
            this.populateTarifs(container);
        }

        if (this.config.options.showContacts) {
            this.populateContacts(container);
        }

        if (this.config.options.showSponsors) {
            this.populateSponsors(container);
        }
    }

    /**
     * Populate calendar content
     */
    async populateCalendar(container) {
        const journeesContainer = container.querySelector('#export-journees');
        if (!journeesContainer) return;

        const journees = this.config.journees.length > 0
            ? this.config.journees
            : app.getJournees();

        let html = '';

        for (const journee of journees) {
            const matchs = app.getMatchs({ journee });
            if (matchs.length === 0) continue;

            const firstMatch = matchs[0];
            const dateStr = i18n.formatDate(firstMatch.date, 'full');

            html += `
        <div class="export-journee">
          <div class="export-journee-header">
            <div class="export-journee-number">${journee}</div>
            <div class="export-journee-info">
              <h3>${i18n.t('calendrier.journee')} ${journee}</h3>
              <p>${dateStr}</p>
            </div>
          </div>
          
          <div class="export-matchs">
            ${matchs.map(match => this.renderExportMatch(match)).join('')}
          </div>
        </div>
      `;
        }

        journeesContainer.innerHTML = html;
    }

    /**
     * Render a match for export
     */
    renderExportMatch(match) {
        const homeTeam = app.getTeam(match.equipe_domicile.id);
        const awayTeam = app.getTeam(match.equipe_exterieur.id);
        const isTermine = match.statut === 'termine';

        return `
      <div class="export-match">
        <div class="export-match-time">
          <div class="time">${match.heure}</div>
          <div class="date">${i18n.formatDate(match.date, 'short')}</div>
        </div>
        
        <div class="export-match-teams">
          <div class="export-team home">
            <span class="export-team-name">${homeTeam?.nom || 'Équipe 1'}</span>
            <div class="export-team-logo" style="background: ${homeTeam?.couleurPrimaire || '#e94560'}">
              ${homeTeam?.nomCourt || 'EQ1'}
            </div>
          </div>
          
          ${isTermine ? `
            <div class="export-match-score">
              <span class="export-score-number">${match.equipe_domicile.score}</span>
              <span class="export-score-separator">-</span>
              <span class="export-score-number">${match.equipe_exterieur.score}</span>
            </div>
          ` : `
            <div class="export-match-vs">${i18n.t('calendrier.vs')}</div>
          `}
          
          <div class="export-team away">
            <div class="export-team-logo" style="background: ${awayTeam?.couleurPrimaire || '#3b82f6'}">
              ${awayTeam?.nomCourt || 'EQ2'}
            </div>
            <span class="export-team-name">${awayTeam?.nom || 'Équipe 2'}</span>
          </div>
        </div>
        
        <div class="export-match-info">
          <div class="export-match-lieu">📍 ${match.lieu}</div>
          <div class="export-match-tarifs">
            ${i18n.t('tarifs.adulte')}: ${i18n.formatCurrency(app.data.tarifs.adulte.prix)}
          </div>
        </div>
      </div>
    `;
    }

    /**
     * Populate classement content
     */
    async populateClassement(container) {
        const rankings = app.calculateRankings();

        // Render podium
        const podiumContainer = container.querySelector('#export-podium');
        if (podiumContainer && rankings.length >= 3) {
            podiumContainer.innerHTML = this.renderPodium(rankings.slice(0, 3));
        }

        // Render table
        const tableContainer = container.querySelector('#export-classement');
        if (tableContainer) {
            tableContainer.innerHTML = this.renderRankingTable(rankings);
        }
    }

    /**
     * Render podium for export
     */
    renderPodium(top3) {
        const [first, second, third] = top3;

        return `
      <div class="export-podium">
        <!-- 2nd place -->
        <div class="export-podium-place">
          <div class="export-podium-team-info">
            <div class="export-podium-logo" style="background: ${second.equipe.couleurPrimaire}">
              ${second.equipe.nomCourt}
            </div>
            <div class="export-podium-name">${second.equipe.nom}</div>
            <div class="export-podium-points text-silver">${second.pts} ${i18n.t('classement.pts')}</div>
          </div>
          <div class="export-podium-block silver">
            <span class="export-podium-rank">2</span>
          </div>
        </div>
        
        <!-- 1st place -->
        <div class="export-podium-place">
          <div class="export-podium-team-info">
            <div class="export-podium-logo" style="background: ${first.equipe.couleurPrimaire}">
              ${first.equipe.nomCourt}
            </div>
            <div class="export-podium-name">${first.equipe.nom}</div>
            <div class="export-podium-points text-gold">${first.pts} ${i18n.t('classement.pts')}</div>
          </div>
          <div class="export-podium-block gold">
            <span class="export-podium-rank">1</span>
          </div>
        </div>
        
        <!-- 3rd place -->
        <div class="export-podium-place">
          <div class="export-podium-team-info">
            <div class="export-podium-logo" style="background: ${third.equipe.couleurPrimaire}">
              ${third.equipe.nomCourt}
            </div>
            <div class="export-podium-name">${third.equipe.nom}</div>
            <div class="export-podium-points text-bronze">${third.pts} ${i18n.t('classement.pts')}</div>
          </div>
          <div class="export-podium-block bronze">
            <span class="export-podium-rank">3</span>
          </div>
        </div>
      </div>
    `;
    }

    /**
     * Render ranking table
     */
    renderRankingTable(rankings) {
        return `
      <table class="export-classement-table">
        <thead>
          <tr>
            <th>#</th>
            <th>${i18n.t('classement.equipe')}</th>
            <th>${i18n.t('classement.mj')}</th>
            <th>${i18n.t('classement.v')}</th>
            <th>${i18n.t('classement.n')}</th>
            <th>${i18n.t('classement.d')}</th>
            <th>${i18n.t('classement.diff')}</th>
            <th>${i18n.t('classement.pts')}</th>
          </tr>
        </thead>
        <tbody>
          ${rankings.map((r, idx) => `
            <tr>
              <td class="rank-cell rank-${idx + 1}">${idx + 1}</td>
              <td>
                <div class="team-cell">
                  <div class="team-logo-cell" style="background: ${r.equipe.couleurPrimaire}; color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 10px;">
                    ${r.equipe.nomCourt}
                  </div>
                  <span class="team-name-cell">${r.equipe.nom}</span>
                </div>
              </td>
              <td>${r.mj}</td>
              <td>${r.v}</td>
              <td>${r.n}</td>
              <td>${r.d}</td>
              <td class="${r.diff >= 0 ? 'diff-positive' : 'diff-negative'}">${r.diff > 0 ? '+' : ''}${r.diff}</td>
              <td class="points-cell">${r.pts}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
    }

    /**
     * Populate stats
     */
    async populateStats(container) {
        const stats = app.getGlobalStats();
        const statsContainer = container.querySelector('#export-stats');

        if (statsContainer) {
            statsContainer.innerHTML = `
        <div class="export-stat-card">
          <div class="export-stat-value">${stats.matchsJoues}</div>
          <div class="export-stat-label">${i18n.t('classement.matchsJoues')}</div>
        </div>
        <div class="export-stat-card">
          <div class="export-stat-value">${stats.totalEssais}</div>
          <div class="export-stat-label">${i18n.t('statistiques.essaisMarques')}</div>
        </div>
        <div class="export-stat-card">
          <div class="export-stat-value">${stats.totalPoints}</div>
          <div class="export-stat-label">${i18n.t('statistiques.total')} ${i18n.t('classement.points')}</div>
        </div>
        <div class="export-stat-card">
          <div class="export-stat-value">${stats.moyenneAfluence.toLocaleString()}</div>
          <div class="export-stat-label">${i18n.t('statistiques.moyenne')} ${i18n.t('match.affluence')}</div>
        </div>
      `;
        }
    }

    /**
     * Populate tarifs
     */
    populateTarifs(container) {
        const tarifsContainer = container.querySelector('#export-tarifs');
        if (!tarifsContainer) return;

        const tarifs = app.data.tarifs;

        tarifsContainer.innerHTML = `
      <div class="export-tarif">
        <span class="export-tarif-icon">👤</span>
        <span class="export-tarif-text">
          <strong>${i18n.t('tarifs.adulte')}:</strong> ${i18n.formatCurrency(tarifs.adulte.prix)}
        </span>
      </div>
      <div class="export-tarif">
        <span class="export-tarif-icon">👦</span>
        <span class="export-tarif-text">
          <strong>${i18n.t('tarifs.enfant')}:</strong> ${i18n.formatCurrency(tarifs.enfant.prix)}
        </span>
      </div>
      <div class="export-tarif">
        <span class="export-tarif-icon">🎁</span>
        <span class="export-tarif-text">${i18n.t('tarifs.conditionGratuit')}</span>
      </div>
    `;
    }

    /**
     * Populate contacts
     */
    populateContacts(container) {
        const contactsContainer = container.querySelector('#export-contacts');
        if (!contactsContainer) return;

        const contacts = app.data.tournoi.contacts;

        contactsContainer.innerHTML = `
      <div class="export-contact-item">📞 ${contacts.telephone}</div>
      <div class="export-contact-item">📧 ${contacts.email}</div>
      <div class="export-contact-item">🌐 ${contacts.site}</div>
    `;
    }

    /**
     * Populate sponsors
     */
    populateSponsors(container) {
        const sponsorsContainer = container.querySelector('#export-sponsors');
        if (!sponsorsContainer) return;

        const sponsors = app.data.tournoi.sponsors;

        sponsorsContainer.innerHTML = sponsors.map(sponsor => `
      <div class="export-sponsor" style="color: ${sponsor.couleur}">
        ${sponsor.nom}
      </div>
    `).join('');
    }

    /**
     * Export to PDF
     */
    async exportPDF(previewContainer) {
        try {
            const element = document.getElementById(previewContainer);
            if (!element) throw new Error('Preview container not found');

            await this.pdfGenerator.generate(element, {
                orientation: this.config.orientation,
                quality: this.config.quality,
                title: i18n.t(`${this.config.type}.titre`)
            });

            const filename = this.generateFilename('pdf');
            this.pdfGenerator.download(filename);

            app.showSuccess(i18n.t('messages.exportReussi'));
            return true;
        } catch (error) {
            console.error('Export error:', error);
            app.showError(i18n.t('messages.erreur'));
            return false;
        }
    }

    /**
     * Export to Image (PNG/JPG)
     */
    async exportImage(previewContainer, format = 'png') {
        try {
            // Load html2canvas
            if (!window.html2canvas) {
                await this.pdfGenerator.loadHtml2Canvas();
            }

            const element = document.getElementById(previewContainer);
            if (!element) throw new Error('Preview container not found');

            const scale = this.config.quality === 'print' ? 3 : (this.config.quality === 'fullhd' ? 2 : 1.5);

            const canvas = await html2canvas(element, {
                scale: scale,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#1a1a2e',
                logging: false
            });

            // Convert to blob and download
            const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
            const quality = format === 'jpg' ? 0.95 : undefined;

            canvas.toBlob((blob) => {
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = this.generateFilename(format);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);

                app.showSuccess(i18n.t('messages.exportReussi'));
            }, mimeType, quality);

            return true;
        } catch (error) {
            console.error('Export error:', error);
            app.showError(i18n.t('messages.erreur'));
            return false;
        }
    }

    /**
     * Generate filename for export
     */
    generateFilename(extension) {
        const type = this.config.type;
        const lang = this.config.langue.toUpperCase();
        const date = new Date().toISOString().split('T')[0];
        const template = this.config.template;

        return `Rugby_${type}_${template}_${lang}_${date}.${extension}`;
    }
}

// Create global instance
const exportManager = new ExportManager();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PDFGenerator, ExportManager, exportManager };
}
