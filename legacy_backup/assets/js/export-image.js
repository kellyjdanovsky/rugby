/**
 * Export Image Module
 * Export HTML elements to PNG using html2canvas
 */

class ImageExporter {
    constructor() {
        this.loading = false;
    }

    /**
     * Export element to PNG
     */
    async exportToPNG(elementId, filename = 'export.png', options = {}) {
        if (this.loading) {
            console.warn('Export already in progress');
            return;
        }

        const element = document.getElementById(elementId);
        if (!element) {
            console.error('Element not found:', elementId);
            return;
        }

        this.loading = true;
        this.showLoading();

        try {
            const defaultOptions = {
                backgroundColor: '#1a1a2e',
                scale: 2, // High quality
                logging: false,
                useCORS: true,
                allowTaint: true,
                width: element.scrollWidth,
                height: element.scrollHeight
            };

            const canvas = await html2canvas(element, { ...defaultOptions, ...options });

            // Download
            const link = document.createElement('a');
            link.download = filename;
            link.href = canvas.toDataURL('image/png');
            link.click();

            this.showSuccess('✓ Image téléchargée avec succès !');
        } catch (error) {
            console.error('Export error:', error);
            this.showError('Erreur lors de l\'export de l\'image');
        } finally {
            this.loading = false;
            this.hideLoading();
        }
    }

    /**
     * Export for social media (optimized size)
     */
    async exportForSocial(elementId, filename = 'classement-rugby.png') {
        await this.exportToPNG(elementId, filename, {
            scale: 2,
            width: 1200,
            height: 630 // Facebook/Twitter optimized
        });
    }

    /**
     * Show loading indicator
     */
    showLoading() {
        let loader = document.getElementById('export-loader');
        if (!loader) {
            loader = document.createElement('div');
            loader.id = 'export-loader';
            loader.innerHTML = `
        <div style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 9999;">
          <div style="background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%); padding: 2rem; border-radius: 1rem; text-align: center;">
            <div class="loading-spinner" style="margin-bottom: 1rem;"></div>
            <p style="color: white; font-weight: 600;">Génération de l'image...</p>
          </div>
        </div>
      `;
            document.body.appendChild(loader);
        }
        loader.style.display = 'flex';
    }

    /**
     * Hide loading indicator
     */
    hideLoading() {
        const loader = document.getElementById('export-loader');
        if (loader) {
            loader.style.display = 'none';
        }
    }

    /**
     * Show success message
     */
    showSuccess(message) {
        if (typeof app !== 'undefined' && app.showSuccess) {
            app.showSuccess(message);
        } else if (typeof adminPanel !== 'undefined' && adminPanel.showSuccess) {
            adminPanel.showSuccess(message);
        } else {
            alert(message);
        }
    }

    /**
     * Show error message
     */
    showError(message) {
        if (typeof app !== 'undefined' && app.showError) {
            app.showError(message);
        } else if (typeof adminPanel !== 'undefined' && adminPanel.showError) {
            adminPanel.showError(message);
        } else {
            alert(message);
        }
    }
}

// Create global instance
const imageExporter = new ImageExporter();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ImageExporter, imageExporter };
}
