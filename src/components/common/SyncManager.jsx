import React, { useState, useEffect } from 'react';
import {
    RefreshCw,
    Download,
    Upload,
    Share2,
    Copy,
    Check,
    Wifi,
    WifiOff,
    Server,
    Monitor,
    Globe
} from 'lucide-react';
import storage from '../../services/storage';

/**
 * SyncManager - Component for managing data synchronization
 * 
 * Features:
 * - Shows sync status (BroadcastChannel, WebSocket)
 * - Export/Import data
 * - Generate/Import share codes
 * - Force sync button
 */
const SyncManager = ({ isOpen, onClose }) => {
    const [syncStatus, setSyncStatus] = useState(null);
    const [shareCode, setShareCode] = useState('');
    const [importCode, setImportCode] = useState('');
    const [copied, setCopied] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            updateSyncStatus();
            const interval = setInterval(updateSyncStatus, 2000);
            return () => clearInterval(interval);
        }
    }, [isOpen]);

    const updateSyncStatus = () => {
        setSyncStatus(storage.getSyncStatus());
    };

    const handleGenerateShareCode = () => {
        const code = storage.generateShareCode();
        setShareCode(code);
    };

    const handleCopyShareCode = () => {
        navigator.clipboard.writeText(shareCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleImportFromCode = () => {
        if (!importCode.trim()) {
            setMessage({ type: 'error', text: 'Veuillez entrer un code de partage' });
            return;
        }

        setIsLoading(true);
        const result = storage.importFromShareCode(importCode.trim());

        if (result.success) {
            setMessage({ type: 'success', text: 'Données importées avec succès!' });
            setImportCode('');
        } else {
            setMessage({ type: 'error', text: result.message || 'Erreur lors de l\'import' });
        }

        setIsLoading(false);
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    };

    const handleDownloadBackup = () => {
        storage.downloadBackup();
        setMessage({ type: 'success', text: 'Sauvegarde téléchargée!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    };

    const handleUploadRestore = async () => {
        setIsLoading(true);
        try {
            const result = await storage.uploadRestore();
            if (result.success) {
                setMessage({ type: 'success', text: 'Données restaurées avec succès!' });
            } else {
                setMessage({ type: 'error', text: result.message || 'Erreur lors de la restauration' });
            }
        } catch (e) {
            setMessage({ type: 'error', text: e.message || 'Erreur lors de la restauration' });
        }
        setIsLoading(false);
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    };

    const handleForceSync = () => {
        storage.forceSync();
        setMessage({ type: 'success', text: 'Synchronisation forcée envoyée!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div
                className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl shadow-2xl 
                           max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-700"
            >
                {/* Header */}
                <div className="sticky top-0 bg-gradient-to-r from-emerald-600 to-teal-600 
                                px-6 py-4 rounded-t-2xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/20 rounded-xl">
                            <RefreshCw className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Synchronisation des Données</h2>
                            <p className="text-emerald-100 text-sm">Gérer le partage entre ports et navigateurs</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
                    >
                        ✕
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Sync Status */}
                    <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Server className="w-5 h-5 text-emerald-400" />
                            État de la Synchronisation
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* BroadcastChannel Status */}
                            <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg">
                                <div className={`p-2 rounded-lg ${syncStatus?.broadcastChannel ? 'bg-emerald-500/20' : 'bg-red-500/20'}`}>
                                    <Monitor className={`w-5 h-5 ${syncStatus?.broadcastChannel ? 'text-emerald-400' : 'text-red-400'}`} />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-white">Onglets/Ports</p>
                                    <p className={`text-xs ${syncStatus?.broadcastChannel ? 'text-emerald-400' : 'text-red-400'}`}>
                                        {syncStatus?.broadcastChannel ? 'Actif' : 'Inactif'}
                                    </p>
                                </div>
                            </div>

                            {/* WebSocket Status */}
                            <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg">
                                <div className={`p-2 rounded-lg ${syncStatus?.websocket ? 'bg-emerald-500/20' : 'bg-yellow-500/20'}`}>
                                    {syncStatus?.websocket ? (
                                        <Wifi className="w-5 h-5 text-emerald-400" />
                                    ) : (
                                        <WifiOff className="w-5 h-5 text-yellow-400" />
                                    )}
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-white">Serveur Sync</p>
                                    <p className={`text-xs ${syncStatus?.websocket ? 'text-emerald-400' : 'text-yellow-400'}`}>
                                        {syncStatus?.websocket ? 'Connecté' : 'Non connecté'}
                                    </p>
                                </div>
                            </div>

                            {/* Cross-Browser Status */}
                            <div className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg">
                                <div className={`p-2 rounded-lg ${syncStatus?.syncServer ? 'bg-emerald-500/20' : 'bg-slate-500/20'}`}>
                                    <Globe className={`w-5 h-5 ${syncStatus?.syncServer ? 'text-emerald-400' : 'text-slate-400'}`} />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-white">Cross-Browser</p>
                                    <p className={`text-xs ${syncStatus?.syncServer ? 'text-emerald-400' : 'text-slate-400'}`}>
                                        {syncStatus?.syncServer ? 'Disponible' : 'Manuel requis'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {!syncStatus?.syncServer && (
                            <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                                <p className="text-sm text-amber-200">
                                    💡 Pour la sync cross-browser, lancez: <code className="bg-slate-700 px-2 py-0.5 rounded">node sync-server.js</code>
                                </p>
                            </div>
                        )}

                        <button
                            onClick={handleForceSync}
                            className="mt-4 w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white 
                                       rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                        >
                            <RefreshCw className="w-4 h-4" />
                            Forcer la Synchronisation
                        </button>
                    </div>

                    {/* Export/Import Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Download Backup */}
                        <button
                            onClick={handleDownloadBackup}
                            className="flex items-center gap-3 p-4 bg-blue-600/20 hover:bg-blue-600/30 
                                       border border-blue-500/30 rounded-xl transition-colors group"
                        >
                            <div className="p-3 bg-blue-500/20 rounded-lg group-hover:bg-blue-500/30 transition-colors">
                                <Download className="w-6 h-6 text-blue-400" />
                            </div>
                            <div className="text-left">
                                <p className="font-medium text-white">Télécharger Sauvegarde</p>
                                <p className="text-sm text-slate-400">Exporter en fichier JSON</p>
                            </div>
                        </button>

                        {/* Upload Restore */}
                        <button
                            onClick={handleUploadRestore}
                            disabled={isLoading}
                            className="flex items-center gap-3 p-4 bg-purple-600/20 hover:bg-purple-600/30 
                                       border border-purple-500/30 rounded-xl transition-colors group
                                       disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <div className="p-3 bg-purple-500/20 rounded-lg group-hover:bg-purple-500/30 transition-colors">
                                <Upload className="w-6 h-6 text-purple-400" />
                            </div>
                            <div className="text-left">
                                <p className="font-medium text-white">Restaurer Sauvegarde</p>
                                <p className="text-sm text-slate-400">Importer depuis fichier</p>
                            </div>
                        </button>
                    </div>

                    {/* Share Code Section */}
                    <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700">
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Share2 className="w-5 h-5 text-teal-400" />
                            Partage par Code
                        </h3>

                        {/* Generate Share Code */}
                        <div className="mb-4">
                            <p className="text-sm text-slate-400 mb-2">
                                Générer un code pour partager les données avec un autre navigateur:
                            </p>
                            <div className="flex gap-2">
                                <button
                                    onClick={handleGenerateShareCode}
                                    className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white 
                                               rounded-lg font-medium transition-colors"
                                >
                                    Générer Code
                                </button>
                                {shareCode && (
                                    <button
                                        onClick={handleCopyShareCode}
                                        className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white 
                                                   rounded-lg font-medium transition-colors flex items-center gap-2"
                                    >
                                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                        {copied ? 'Copié!' : 'Copier'}
                                    </button>
                                )}
                            </div>
                            {shareCode && (
                                <div className="mt-2 p-2 bg-slate-900 rounded-lg overflow-x-auto">
                                    <code className="text-xs text-emerald-400 break-all">{shareCode.substring(0, 100)}...</code>
                                </div>
                            )}
                        </div>

                        {/* Import from Code */}
                        <div>
                            <p className="text-sm text-slate-400 mb-2">
                                Importer les données depuis un code de partage:
                            </p>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={importCode}
                                    onChange={(e) => setImportCode(e.target.value)}
                                    placeholder="Coller le code de partage ici..."
                                    className="flex-1 px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg 
                                               text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
                                />
                                <button
                                    onClick={handleImportFromCode}
                                    disabled={isLoading || !importCode.trim()}
                                    className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white 
                                               rounded-lg font-medium transition-colors
                                               disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Importer
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Message */}
                    {message.text && (
                        <div className={`p-4 rounded-lg ${message.type === 'success'
                                ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-300'
                                : 'bg-red-500/20 border border-red-500/30 text-red-300'
                            }`}>
                            {message.text}
                        </div>
                    )}

                    {/* Instructions */}
                    <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
                        <h4 className="font-medium text-white mb-2">📋 Instructions</h4>
                        <ul className="text-sm text-slate-400 space-y-1">
                            <li>• <strong>Même navigateur, ports différents:</strong> Les données se synchronisent automatiquement</li>
                            <li>• <strong>Navigateurs différents:</strong> Utilisez le Code de Partage ou le fichier JSON</li>
                            <li>• <strong>Sync en temps réel:</strong> Lancez le serveur sync pour une synchronisation instantanée</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SyncManager;
