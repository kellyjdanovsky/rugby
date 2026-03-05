/**
 * Storage Service - Enhanced with Cross-Port & Cross-Browser Sync
 * 
 * This service now supports:
 * - Local storage with automatic sync across different ports (5173, 5174, etc.)
 * - Cross-browser synchronization via optional sync server
 * - Export/Import for manual data transfer
 * - Backward compatible with existing code
 */

import syncStorage from './syncStorage.js';

// Re-export the sync storage with the same interface
// This maintains backward compatibility with existing code
const storage = {
    // Core methods
    get: syncStorage.get,
    set: syncStorage.set,

    // Teams
    getTeams: syncStorage.getTeams,
    saveTeams: syncStorage.saveTeams,

    // Pools
    getPools: syncStorage.getPools,
    savePools: syncStorage.savePools,

    // Matches
    getMatches: syncStorage.getMatches,
    saveMatches: syncStorage.saveMatches,

    // Match Day Logic
    getCurrentMatchDay: syncStorage.getCurrentMatchDay,

    // Settings
    getSettings: syncStorage.getSettings,
    saveSettings: syncStorage.saveSettings,

    // Finals
    getFinals: syncStorage.getFinals,
    saveFinals: syncStorage.saveFinals,

    // Clear all data
    clearAll: syncStorage.clearAll,

    // Backup & Restore (Enhanced)
    getBackupData: () => {
        const exportData = syncStorage.exportData();
        return {
            timestamp: exportData.exportedAt,
            version: exportData.version,
            data: exportData.data
        };
    },

    restoreBackup: (backupData) => {
        const result = syncStorage.importData(backupData);
        return result.success;
    },

    // Reactivity System
    listeners: [],

    subscribe: (listener) => {
        const unsubscribe = syncStorage.subscribe(listener);
        storage.listeners.push(listener);
        return () => {
            storage.listeners = storage.listeners.filter(l => l !== listener);
            unsubscribe();
        };
    },

    notify: () => {
        storage.listeners.forEach(listener => listener());
    },

    // New Enhanced Methods

    /**
     * Force synchronization with other instances
     */
    forceSync: syncStorage.forceSync,

    /**
     * Download backup as JSON file
     */
    downloadBackup: syncStorage.downloadBackup,

    /**
     * Upload and restore from JSON file
     */
    uploadRestore: syncStorage.uploadRestore,

    /**
     * Generate a shareable code for cross-browser transfer
     */
    generateShareCode: syncStorage.generateShareCode,

    /**
     * Import data from a share code
     */
    importFromShareCode: syncStorage.importFromShareCode,

    /**
     * Get current sync status
     */
    getSyncStatus: syncStorage.getSyncStatus,

    /**
     * Check if sync server is available
     */
    isSyncServerAvailable: syncStorage.isSyncServerAvailable,

    // Expose keys
    KEYS: syncStorage.KEYS
};

export default storage;
