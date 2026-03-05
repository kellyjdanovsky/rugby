/**
 * Rugby Tournament - Canvas Animations
 * Additional canvas-based animations for visual effects
 */

class CanvasAnimations {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas?.getContext('2d');
        this.particles = [];
        this.animationId = null;
        this.isRunning = false;
    }

    /**
     * Initialize canvas with proper dimensions
     */
    init(width, height) {
        if (!this.canvas) return;

        this.canvas.width = width || this.canvas.parentElement?.clientWidth || 800;
        this.canvas.height = height || this.canvas.parentElement?.clientHeight || 600;

        return this;
    }

    /**
     * Create confetti celebration animation
     */
    createConfetti(count = 150) {
        this.particles = [];
        const colors = ['#FFD700', '#C0C0C0', '#CD7F32', '#e94560', '#ffffff', '#3b82f6'];

        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height - this.canvas.height,
                vx: (Math.random() - 0.5) * 3,
                vy: Math.random() * 3 + 2,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() * 8 + 4,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10,
                shape: Math.random() > 0.5 ? 'rect' : 'circle'
            });
        }

        return this;
    }

    /**
     * Create floating particles background
     */
    createFloatingParticles(count = 50) {
        this.particles = [];
        const colors = ['rgba(233, 69, 96, 0.5)', 'rgba(255, 215, 0, 0.3)', 'rgba(255, 255, 255, 0.2)'];

        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                color: colors[Math.floor(Math.random() * colors.length)],
                size: Math.random() * 4 + 1,
                alpha: Math.random() * 0.5 + 0.2,
                pulse: Math.random() * Math.PI * 2
            });
        }

        return this;
    }

    /**
     * Create star field effect
     */
    createStarField(count = 100) {
        this.particles = [];

        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 0.5,
                speed: Math.random() * 2 + 0.5,
                brightness: Math.random()
            });
        }

        return this;
    }

    /**
     * Animation loop
     */
    animate() {
        if (!this.isRunning || !this.ctx) return;

        this.animationId = requestAnimationFrame(() => this.animate());

        // Clear canvas with fade effect for trails
        this.ctx.fillStyle = 'rgba(26, 26, 46, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.updateParticles();
        this.drawParticles();
    }

    /**
     * Update particle positions
     */
    updateParticles() {
        this.particles.forEach(p => {
            // Update position
            p.x += p.vx || 0;
            p.y += p.vy || 0;

            // Update rotation if applicable
            if (p.rotation !== undefined) {
                p.rotation += p.rotationSpeed || 0;
            }

            // Update pulse if applicable
            if (p.pulse !== undefined) {
                p.pulse += 0.05;
            }

            // Wrap around screen or reset
            if (p.y > this.canvas.height + 50) {
                p.y = -50;
                p.x = Math.random() * this.canvas.width;
            }

            if (p.x < -50) p.x = this.canvas.width + 50;
            if (p.x > this.canvas.width + 50) p.x = -50;
        });
    }

    /**
     * Draw all particles
     */
    drawParticles() {
        this.particles.forEach(p => {
            this.ctx.save();

            if (p.shape === 'circle') {
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                this.ctx.fillStyle = p.color;
                this.ctx.fill();
            } else if (p.shape === 'rect') {
                this.ctx.translate(p.x, p.y);
                this.ctx.rotate((p.rotation || 0) * Math.PI / 180);
                this.ctx.fillStyle = p.color;
                this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
            } else {
                // Default: glowing circle
                const alpha = p.alpha || 0.5;
                const pulseAlpha = p.pulse ? (Math.sin(p.pulse) * 0.3 + 0.7) : 1;

                this.ctx.globalAlpha = alpha * pulseAlpha;
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                this.ctx.fillStyle = p.color;
                this.ctx.fill();

                // Glow effect
                this.ctx.shadowBlur = 10;
                this.ctx.shadowColor = p.color;
                this.ctx.fill();
            }

            this.ctx.restore();
        });
    }

    /**
     * Start animation
     */
    start() {
        this.isRunning = true;
        this.animate();
        return this;
    }

    /**
     * Stop animation
     */
    stop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        return this;
    }

    /**
     * Clear canvas
     */
    clear() {
        if (this.ctx) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
        return this;
    }

    /**
     * Draw rugby ball shape
     */
    drawRugbyBall(x, y, width, height, rotation = 0) {
        if (!this.ctx) return;

        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.rotate(rotation);

        // Ball body
        this.ctx.beginPath();
        this.ctx.ellipse(0, 0, width / 2, height / 2, 0, 0, Math.PI * 2);

        const gradient = this.ctx.createLinearGradient(-width / 2, -height / 2, width / 2, height / 2);
        gradient.addColorStop(0, '#DEB887');
        gradient.addColorStop(0.3, '#CD853F');
        gradient.addColorStop(0.7, '#A0522D');
        gradient.addColorStop(1, '#8B4513');

        this.ctx.fillStyle = gradient;
        this.ctx.fill();

        // White stripe
        this.ctx.beginPath();
        this.ctx.moveTo(-width * 0.35, 0);
        this.ctx.lineTo(width * 0.35, 0);
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 3;
        this.ctx.stroke();

        // Laces
        this.ctx.beginPath();
        const laceWidth = width * 0.15;
        const laceSpacing = height * 0.15;
        for (let i = -2; i <= 2; i++) {
            this.ctx.moveTo(-laceWidth, i * laceSpacing);
            this.ctx.lineTo(laceWidth, i * laceSpacing);
        }
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        this.ctx.restore();

        return this;
    }

    /**
     * Draw medal shape
     */
    drawMedal(x, y, radius, type = 'gold') {
        if (!this.ctx) return;

        const colors = {
            gold: { main: '#FFD700', light: '#FFE55C', dark: '#B8860B' },
            silver: { main: '#C0C0C0', light: '#E8E8E8', dark: '#808080' },
            bronze: { main: '#CD7F32', light: '#E6A55C', dark: '#8B4513' }
        };

        const c = colors[type] || colors.gold;

        this.ctx.save();

        // Medal ribbon
        this.ctx.beginPath();
        this.ctx.moveTo(x - radius * 0.3, y - radius * 1.5);
        this.ctx.lineTo(x - radius * 0.5, y - radius * 2.5);
        this.ctx.lineTo(x + radius * 0.5, y - radius * 2.5);
        this.ctx.lineTo(x + radius * 0.3, y - radius * 1.5);
        this.ctx.closePath();
        this.ctx.fillStyle = '#e94560';
        this.ctx.fill();

        // Medal shadow
        this.ctx.beginPath();
        this.ctx.arc(x + 3, y + 3, radius, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.fill();

        // Medal body
        const gradient = this.ctx.createRadialGradient(
            x - radius * 0.3, y - radius * 0.3, 0,
            x, y, radius
        );
        gradient.addColorStop(0, c.light);
        gradient.addColorStop(0.5, c.main);
        gradient.addColorStop(1, c.dark);

        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();

        // Inner circle
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius * 0.8, 0, Math.PI * 2);
        this.ctx.strokeStyle = c.dark;
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        this.ctx.restore();

        return this;
    }

    /**
     * Draw progress bar with animation
     */
    drawProgressBar(x, y, width, height, progress, color = '#e94560') {
        if (!this.ctx) return;

        // Background
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.beginPath();
        this.ctx.roundRect(x, y, width, height, height / 2);
        this.ctx.fill();

        // Progress
        const progressWidth = width * Math.min(1, Math.max(0, progress));
        if (progressWidth > 0) {
            const gradient = this.ctx.createLinearGradient(x, y, x + progressWidth, y);
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, this.lightenColor(color, 30));

            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.roundRect(x, y, progressWidth, height, height / 2);
            this.ctx.fill();

            // Shine effect
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            this.ctx.beginPath();
            this.ctx.roundRect(x, y, progressWidth, height / 2, [height / 2, height / 2, 0, 0]);
            this.ctx.fill();
        }

        return this;
    }

    /**
     * Utility: Lighten a hex color
     */
    lightenColor(hex, percent) {
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        return '#' + (
            0x1000000 +
            (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255)
        ).toString(16).slice(1);
    }
}

/**
 * Animated Counter
 */
class AnimatedCounter {
    constructor(element, options = {}) {
        this.element = element;
        this.options = {
            start: 0,
            end: 100,
            duration: 2000,
            prefix: '',
            suffix: '',
            separator: ' ',
            decimals: 0,
            ...options
        };
        this.currentValue = this.options.start;
        this.animationId = null;
    }

    /**
     * Start counting animation
     */
    start() {
        const startTime = performance.now();
        const startValue = this.options.start;
        const endValue = this.options.end;
        const duration = this.options.duration;

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function (ease out)
            const easeOut = 1 - Math.pow(1 - progress, 3);

            this.currentValue = startValue + (endValue - startValue) * easeOut;
            this.updateDisplay();

            if (progress < 1) {
                this.animationId = requestAnimationFrame(animate);
            }
        };

        this.animationId = requestAnimationFrame(animate);
        return this;
    }

    /**
     * Update the display element
     */
    updateDisplay() {
        if (!this.element) return;

        let displayValue = this.currentValue.toFixed(this.options.decimals);

        // Add thousand separators
        if (this.options.separator) {
            displayValue = displayValue.replace(/\B(?=(\d{3})+(?!\d))/g, this.options.separator);
        }

        this.element.textContent = `${this.options.prefix}${displayValue}${this.options.suffix}`;
    }

    /**
     * Stop animation
     */
    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        return this;
    }
}

/**
 * Typewriter Effect
 */
class TypewriterEffect {
    constructor(element, options = {}) {
        this.element = element;
        this.options = {
            text: '',
            speed: 50,
            delay: 0,
            cursor: true,
            cursorChar: '|',
            ...options
        };
        this.currentIndex = 0;
        this.timeoutId = null;
    }

    /**
     * Start typing animation
     */
    start() {
        if (!this.element) return;

        this.element.textContent = '';
        if (this.options.cursor) {
            this.element.classList.add('typewriter-cursor');
        }

        setTimeout(() => {
            this.type();
        }, this.options.delay);

        return this;
    }

    /**
     * Type next character
     */
    type() {
        if (this.currentIndex < this.options.text.length) {
            this.element.textContent = this.options.text.substring(0, this.currentIndex + 1);
            this.currentIndex++;
            this.timeoutId = setTimeout(() => this.type(), this.options.speed);
        } else if (this.options.cursor) {
            this.element.classList.remove('typewriter-cursor');
        }
    }

    /**
     * Stop typing
     */
    stop() {
        if (this.timeoutId) {
            clearTimeout(this.timeoutId);
            this.timeoutId = null;
        }
        return this;
    }
}

// Add CSS for typewriter cursor
const style = document.createElement('style');
style.textContent = `
  .typewriter-cursor::after {
    content: '|';
    animation: blink 0.7s infinite;
  }
  @keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0; }
  }
`;
document.head.appendChild(style);

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CanvasAnimations, AnimatedCounter, TypewriterEffect };
}
