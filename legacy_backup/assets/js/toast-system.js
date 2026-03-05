/**
 * Toast Notification System
 * Modern toast notifications with progress bar and stacking
 */

class ToastSystem {
    constructor() {
        this.toasts = [];
        this.container = null;
        this.init();
    }

    /**
     * Initialize toast container
     */
    init() {
        if (!document.querySelector('.toast-system-container')) {
            const container = document.createElement('div');
            container.className = 'toast-system-container';
            document.body.appendChild(container);
            this.container = container;
        } else {
            this.container = document.querySelector('.toast-system-container');
        }
    }

    /**
     * Show a toast notification
     */
    show(message, type = 'info', options = {}) {
        const defaultOptions = {
            duration: 3000,
            position: 'top-right',
            showProgress: true,
            closable: true,
            icon: this.getIcon(type)
        };

        const config = { ...defaultOptions, ...options };
        const toast = this.createToast(message, type, config);

        this.container.appendChild(toast);
        this.toasts.push(toast);

        // Trigger animation
        setTimeout(() => toast.classList.add('toast-show'), 10);

        // Auto close
        if (config.duration > 0) {
            setTimeout(() => this.close(toast), config.duration);
        }

        return toast;
    }

    /**
     * Create toast element
     */
    createToast(message, type, config) {
        const toast = document.createElement('div');
        toast.className = `toast-notification toast-${type}`;

        toast.innerHTML = `
      <div class="toast-icon">${config.icon}</div>
      <div class="toast-content">
        <div class="toast-message">${message}</div>
      </div>
      ${config.closable ? `
        <button class="toast-close" onclick="this.parentElement.remove()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      ` : ''}
      ${config.showProgress ? `<div class="toast-progress" style="animation-duration: ${config.duration}ms;"></div>` : ''}
    `;

        return toast;
    }

    /**
     * Close toast
     */
    close(toast) {
        toast.classList.remove('toast-show');
        toast.classList.add('toast-hide');

        setTimeout(() => {
            toast.remove();
            this.toasts = this.toasts.filter(t => t !== toast);
        }, 300);
    }

    /**
     * Get icon for toast type
     */
    getIcon(type) {
        const icons = {
            success: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>`,
            error: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="15" y1="9" x2="9" y2="15"></line>
        <line x1="9" y1="9" x2="15" y2="15"></line>
      </svg>`,
            warning: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
        <line x1="12" y1="9" x2="12" y2="13"></line>
        <line x1="12" y1="17" x2="12.01" y2="17"></line>
      </svg>`,
            info: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="16" x2="12" y2="12"></line>
        <line x1="12" y1="8" x2="12.01" y2="8"></line>
      </svg>`
        };
        return icons[type] || icons.info;
    }

    /**
     * Show success toast
     */
    success(message, options = {}) {
        return this.show(message, 'success', options);
    }

    /**
     * Show error toast
     */
    error(message, options = {}) {
        return this.show(message, 'error', { ...options, duration: options.duration || 5000 });
    }

    /**
     * Show warning toast
     */
    warning(message, options = {}) {
        return this.show(message, 'warning', options);
    }

    /**
     * Show info toast
     */
    info(message, options = {}) {
        return this.show(message, 'info', options);
    }

    /**
     * Clear all toasts
     */
    clearAll() {
        this.toasts.forEach(toast => this.close(toast));
    }
}

// Create global instance
const toastSystem = new ToastSystem();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ToastSystem, toastSystem };
}
