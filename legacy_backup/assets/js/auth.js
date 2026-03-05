/**
 * Authentication System
 * Simple localStorage-based authentication
 */

class AuthSystem {
    constructor() {
        this.storageKey = 'rugby_admin_auth';
        this.sessionKey = 'rugby_admin_session';
        // Default credentials (in production, use proper backend authentication)
        this.defaultCredentials = {
            username: 'admin',
            // Password: 'rugby2025' (hashed with simple algorithm)
            passwordHash: this.hashPassword('rugby2025')
        };
    }

    /**
     * Simple password hashing (NOT secure for production - use bcrypt in real app)
     */
    hashPassword(password) {
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString(36);
    }

    /**
     * Login user
     */
    login(username, password) {
        const passwordHash = this.hashPassword(password);

        if (username === this.defaultCredentials.username &&
            passwordHash === this.defaultCredentials.passwordHash) {

            const session = {
                username: username,
                loginTime: new Date().toISOString(),
                token: this.generateToken()
            };

            localStorage.setItem(this.sessionKey, JSON.stringify(session));
            return { success: true, session };
        }

        return { success: false, error: 'Identifiants incorrects' };
    }

    /**
     * Logout user
     */
    logout() {
        localStorage.removeItem(this.sessionKey);
        window.location.href = 'admin-login.html';
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        const session = this.getSession();
        return session !== null;
    }

    /**
     * Get current session
     */
    getSession() {
        const sessionData = localStorage.getItem(this.sessionKey);
        if (!sessionData) return null;

        try {
            return JSON.parse(sessionData);
        } catch (e) {
            return null;
        }
    }

    /**
     * Generate session token
     */
    generateToken() {
        return Math.random().toString(36).substr(2) + Date.now().toString(36);
    }

    /**
     * Require authentication (redirect if not logged in)
     */
    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = 'admin-login.html';
            return false;
        }
        return true;
    }

    /**
     * Get username
     */
    getUsername() {
        const session = this.getSession();
        return session ? session.username : null;
    }
}

// Create global auth instance
const auth = new AuthSystem();

// Export for modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AuthSystem, auth };
}
