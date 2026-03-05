/**
 * Synchronized Storage Service
 * 
 * This service provides cross-port and cross-browser data synchronization:
 * - Uses BroadcastChannel API for same-browser sync across different ports
 * - Provides WebSocket-based sync for cross-browser sharing
 * - Automatic backup to a shared server (optional)
 * - Export/Import functionality for manual cross-browser transfer
 */

const STORAGE_VERSION = '2.0';
const CHANNEL_NAME = 'rugby-tournament-sync';
const SYNC_SERVER_PORT = 3456; // Local sync server port
const STORAGE_PREFIX = 'rugby_tournament_';

// All data keys we want to sync
const SYNC_KEYS = {
    TEAMS: 'rugby_manager_teams',
    POOLS: 'rugby_manager_pools',
    MATCHES: 'rugby_manager_matches',
    SETTINGS: 'rugby_manager_settings',
    FINALS: 'rugby_manager_finals',
    // Finance module keys
    FINANCE_ENCAISSEMENTS: 'finance_encaissements',
    FINANCE_DECAISSEMENTS: 'finance_decaissements',
    FINANCE_FORECASTS: 'finance_forecasts'
};

// Create broadcast channel for same-browser sync
let broadcastChannel = null;
try {
    broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
} catch (e) {
    // BroadcastChannel not supported in this browser - silent fallback
}

// WebSocket for cross-browser sync
let syncSocket = null;
let syncServerAvailable = false;

// Store instance ID to identify this window/tab
const instanceId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Listeners for reactivity
const listeners = new Set();

/**
 * Initialize the sync storage system
 */
const initSync = () => {
    // Listen for BroadcastChannel messages (same browser, different ports)
    if (broadcastChannel) {
        broadcastChannel.onmessage = (event) => {
            const { type, key, value, sender } = event.data;

            // Ignore messages from self
            if (sender === instanceId) return;

            if (type === 'update') {
                // Update local storage without triggering another broadcast
                try {
                    localStorage.setItem(key, JSON.stringify(value));
                    notifyListeners();
                } catch (e) {
                    // Silent error handling
                }
            } else if (type === 'request_sync') {
                // Another tab is requesting full sync
                broadcastFullState();
            } else if (type === 'full_state') {
                // Received full state from another tab
                mergeFullState(value);
            }
        };
    }

    // Listen for localStorage changes (for cross-origin in some browsers)
    window.addEventListener('storage', (event) => {
        if (Object.values(SYNC_KEYS).includes(event.key)) {
            notifyListeners();
        }
    });

    // Try to connect to sync server
    connectToSyncServer();

    // Request sync from other tabs on startup
    requestSync();
};

/**
 * Connect to local sync server for cross-browser sync
 */
const connectToSyncServer = () => {
    // Check if sync server is available - silently
    const checkServerUrl = `http://localhost:${SYNC_SERVER_PORT}/ping`;

    fetch(checkServerUrl, { mode: 'cors' })
        .then(res => {
            if (res.ok) {
                syncServerAvailable = true;
                initWebSocket();
            }
        })
        .catch(() => {
            // Sync server not available - this is expected in most cases
            syncServerAvailable = false;
        });
};

/**
 * Initialize WebSocket connection for real-time sync
 */
const initWebSocket = () => {
    try {
        syncSocket = new WebSocket(`ws://localhost:${SYNC_SERVER_PORT}/sync`);

        syncSocket.onopen = () => {
            // Register this client
            syncSocket.send(JSON.stringify({
                type: 'register',
                instanceId,
                port: window.location.port || '80'
            }));
        };

        syncSocket.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);

                if (data.type === 'update' && data.sender !== instanceId) {
                    localStorage.setItem(data.key, JSON.stringify(data.value));
                    notifyListeners();
                } else if (data.type === 'full_state') {
                    mergeFullState(data.value);
                }
            } catch (e) {
                // Silent error handling
            }
        };

        syncSocket.onclose = () => {
            // Try to reconnect after 10 seconds
            setTimeout(connectToSyncServer, 10000);
        };

        syncSocket.onerror = () => {
            // Silent error handling - WebSocket errors are expected when server is down
        };
    } catch (e) {
        // Silent error handling
    }
};

/**
 * Notify all listeners about data changes
 */
const notifyListeners = () => {
    listeners.forEach(listener => {
        try {
            listener();
        } catch (e) {
            console.error('[SyncStorage] Listener error:', e);
        }
    });
};

/**
 * Broadcast an update to all connected instances
 */
const broadcastUpdate = (key, value) => {
    const message = {
        type: 'update',
        key,
        value,
        sender: instanceId,
        timestamp: Date.now()
    };

    // Broadcast to same browser (different ports/tabs)
    if (broadcastChannel) {
        try {
            broadcastChannel.postMessage(message);
        } catch (e) {
            console.error('[SyncStorage] BroadcastChannel error:', e);
        }
    }

    // Send to sync server for cross-browser sync
    if (syncSocket && syncSocket.readyState === WebSocket.OPEN) {
        try {
            syncSocket.send(JSON.stringify(message));
        } catch (e) {
            console.error('[SyncStorage] WebSocket send error:', e);
        }
    }
};

/**
 * Request full state sync from other instances
 */
const requestSync = () => {
    if (broadcastChannel) {
        broadcastChannel.postMessage({
            type: 'request_sync',
            sender: instanceId
        });
    }
};

/**
 * Broadcast full state to other instances
 */
const broadcastFullState = () => {
    const fullState = getAllData();

    if (broadcastChannel) {
        broadcastChannel.postMessage({
            type: 'full_state',
            value: fullState,
            sender: instanceId
        });
    }
};

/**
 * Merge received full state with local state
 */
const mergeFullState = (remoteState) => {
    if (!remoteState) return;

    Object.entries(remoteState).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
            const localValue = localStorage.getItem(key);
            const localData = localValue ? JSON.parse(localValue) : null;

            // Merge strategy: take the most recent or most complete data
            // For arrays, take the longer one (assuming more data is better)
            if (Array.isArray(value) && Array.isArray(localData)) {
                if (value.length > localData.length) {
                    localStorage.setItem(key, JSON.stringify(value));
                }
            } else if (!localData) {
                localStorage.setItem(key, JSON.stringify(value));
            }
        }
    });

    notifyListeners();
};

/**
 * Get all synced data
 */
const getAllData = () => {
    const data = {};
    Object.values(SYNC_KEYS).forEach(key => {
        try {
            const value = localStorage.getItem(key);
            if (value) {
                data[key] = JSON.parse(value);
            }
        } catch (e) {
            console.error(`[SyncStorage] Error reading ${key}:`, e);
        }
    });
    return data;
};

// ============ Public API ============

const syncStorage = {
    /**
     * Get a value from storage
     */
    get: (key, defaultValue = null) => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.error(`[SyncStorage] Error reading ${key}:`, e);
            return defaultValue;
        }
    },

    /**
     * Set a value in storage and broadcast to other instances
     */
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            broadcastUpdate(key, value);
            notifyListeners();
        } catch (e) {
            console.error(`[SyncStorage] Error writing ${key}:`, e);
            if (e.name === 'QuotaExceededError' || e.message.includes('QuotaExceeded')) {
                alert("Erreur: Mémoire pleine (QuotaExceededError). L'opération n'a pas été sauvegardée de façon permanente. Réduisez la taille des images ou supprimez des données.");
            }
        }
    },

    // ============ Data Accessors ============

    // Teams
    getTeams: () => syncStorage.get(SYNC_KEYS.TEAMS, []),
    saveTeams: (teams) => syncStorage.set(SYNC_KEYS.TEAMS, teams),

    // Pools
    getPools: () => syncStorage.get(SYNC_KEYS.POOLS, []),
    savePools: (pools) => syncStorage.set(SYNC_KEYS.POOLS, pools),

    // Matches
    getMatches: () => {
        const matches = syncStorage.get(SYNC_KEYS.MATCHES, []);
        const teams = syncStorage.get(SYNC_KEYS.TEAMS, []);
        if (!Array.isArray(matches)) return [];
        if (!Array.isArray(teams)) return matches;

        // Rehydrate heavy base64 strings and long arrays from the central teams list
        return matches.map(m => {
            const teamAInfo = m.teamA ? teams.find(t => String(t.id) === String(m.teamA.id)) : null;
            const teamBInfo = m.teamB ? teams.find(t => String(t.id) === String(m.teamB.id)) : null;
            return {
                ...m,
                teamA: m.teamA ? { ...m.teamA, logo: teamAInfo?.logo || m.teamA.logo, players: teamAInfo?.players || m.teamA.players } : m.teamA,
                teamB: m.teamB ? { ...m.teamB, logo: teamBInfo?.logo || m.teamB.logo, players: teamBInfo?.players || m.teamB.players } : m.teamB
            };
        });
    },
    saveMatches: (matches) => {
        if (!Array.isArray(matches)) return syncStorage.set(SYNC_KEYS.MATCHES, matches);

        // Strip out heavy data before saving to prevent LocalStorage QuotaExceeded errors
        const lightMatches = matches.map(m => ({
            ...m,
            teamA: m.teamA ? { ...m.teamA, logo: undefined, players: undefined } : m.teamA,
            teamB: m.teamB ? { ...m.teamB, logo: undefined, players: undefined } : m.teamB
        }));
        syncStorage.set(SYNC_KEYS.MATCHES, lightMatches);
    },

    // Settings
    getSettings: () => syncStorage.get(SYNC_KEYS.SETTINGS, {
        tournamentName: '25ème ANNIVERSAIRE - ANTSIRABE RUGBY CLUB'
    }),
    saveSettings: (settings) => syncStorage.set(SYNC_KEYS.SETTINGS, settings),

    // Finals
    getFinals: () => syncStorage.get(SYNC_KEYS.FINALS, { qf: [], sf: [], final: null }),
    saveFinals: (finals) => syncStorage.set(SYNC_KEYS.FINALS, finals),

    // ============ Match Day Logic ============

    getCurrentMatchDay: () => {
        const matches = syncStorage.get(SYNC_KEYS.MATCHES, []);
        if (!matches || matches.length === 0) {
            return { day: 1, date: null, status: 'pending', label: 'Journée 1' };
        }

        // Group matches by date
        const matchesByDate = {};
        matches.forEach(m => {
            if (!m.date) return;
            const dateKey = m.date;
            if (!matchesByDate[dateKey]) matchesByDate[dateKey] = [];
            matchesByDate[dateKey].push(m);
        });

        const sortedDates = Object.keys(matchesByDate).sort((a, b) =>
            new Date(a) - new Date(b)
        );

        for (let i = 0; i < sortedDates.length; i++) {
            const date = sortedDates[i];
            const dayMatches = matchesByDate[date];

            const allFinished = dayMatches.every(m =>
                m.status && m.status.toLowerCase().trim() === 'finished'
            );

            if (!allFinished) {
                const labelIndex = Math.max(1, i);
                return {
                    day: i + 1,
                    date: date,
                    status: 'active',
                    label: `Journée ${labelIndex}`
                };
            }
        }

        const lastDate = sortedDates.length > 0
            ? sortedDates[sortedDates.length - 1]
            : new Date().toISOString().split('T')[0];
        const finalDay = sortedDates.length > 0 ? sortedDates.length : 1;

        return {
            day: finalDay,
            date: lastDate,
            status: 'finished',
            label: `Journée ${finalDay} (Terminée)`
        };
    },

    // ============ Sync & Export ============

    /**
     * Force sync with other instances
     */
    forceSync: () => {
        requestSync();
    },

    /**
     * Export all data to a sharable format
     */
    exportData: () => {
        const data = getAllData();
        return {
            version: STORAGE_VERSION,
            exportedAt: new Date().toISOString(),
            instanceId,
            data
        };
    },

    /**
     * Import data from another instance/browser
     */
    importData: (exportedData) => {
        try {
            if (!exportedData || !exportedData.data) {
                throw new Error('Invalid export format');
            }

            Object.entries(exportedData.data).forEach(([key, value]) => {
                if (value !== null && value !== undefined) {
                    syncStorage.set(key, value);
                }
            });

            return { success: true, message: 'Data imported successfully' };
        } catch (e) {
            console.error('[SyncStorage] Import error:', e);
            return { success: false, message: e.message };
        }
    },

    /**
     * Download data as JSON file
     */
    downloadBackup: () => {
        const exportData = syncStorage.exportData();
        const blob = new Blob([JSON.stringify(exportData, null, 2)], {
            type: 'application/json'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `rugby-tournament-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },

    /**
     * Upload and restore from JSON file
     */
    uploadRestore: () => {
        return new Promise((resolve, reject) => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.json';

            input.onchange = async (e) => {
                const file = e.target.files[0];
                if (!file) {
                    reject(new Error('No file selected'));
                    return;
                }

                try {
                    const text = await file.text();
                    const data = JSON.parse(text);
                    const result = syncStorage.importData(data);
                    resolve(result);
                } catch (err) {
                    reject(err);
                }
            };

            input.click();
        });
    },

    /**
     * Generate a shareable link/code (base64 encoded data)
     */
    generateShareCode: () => {
        const exportData = syncStorage.exportData();
        const compressed = JSON.stringify(exportData);
        return btoa(unescape(encodeURIComponent(compressed)));
    },

    /**
     * Import from share code
     */
    importFromShareCode: (code) => {
        try {
            const decompressed = decodeURIComponent(escape(atob(code)));
            const data = JSON.parse(decompressed);
            return syncStorage.importData(data);
        } catch (e) {
            console.error('[SyncStorage] Share code import error:', e);
            return { success: false, message: 'Invalid share code' };
        }
    },

    /**
     * Clear all data
     */
    clearAll: () => {
        Object.values(SYNC_KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
        notifyListeners();
        broadcastUpdate('_clear', null);
    },

    // ============ Reactivity ============

    /**
     * Subscribe to storage changes
     */
    subscribe: (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
    },

    /**
     * Check if sync server is available
     */
    isSyncServerAvailable: () => syncServerAvailable,

    /**
     * Get sync status
     */
    getSyncStatus: () => ({
        broadcastChannel: !!broadcastChannel,
        syncServer: syncServerAvailable,
        websocket: syncSocket?.readyState === WebSocket.OPEN,
        instanceId
    }),

    // Expose KEYS for external use
    KEYS: SYNC_KEYS
};

// Initialize on load
initSync();

export default syncStorage;
