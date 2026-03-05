import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import storage from '../../services/storage';

const Settings = () => {
    const [message, setMessage] = useState({ type: '', text: '' });
    const [isExporting, setIsExporting] = useState(false);

    const handleDownloadBackup = () => {
        setIsExporting(true);
        setTimeout(() => {
            const backup = storage.getBackupData();
            const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `rugby-tournament-backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            setMessage({ type: 'success', text: '✅ Sauvegarde téléchargée avec succès.' });
            setIsExporting(false);
        }, 800);
    };

    const handleRestoreBackup = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const backupData = JSON.parse(e.target.result);
                if (window.confirm('⚠️ ATTENTION: Cette action va écraser toutes les données actuelles. Voulez-vous continuer ?')) {
                    const success = storage.restoreBackup(backupData);
                    if (success) {
                        setMessage({ type: 'success', text: '✅ Données restaurées avec succès.' });
                    } else {
                        setMessage({ type: 'error', text: '❌ Erreur lors de la restauration.' });
                    }
                }
            } catch (err) {
                console.error(err);
                setMessage({ type: 'error', text: '❌ Fichier invalide.' });
            }
        };
        reader.readAsText(file);
    };

    const handleResetAll = () => {
        if (window.confirm('🚨 DANGER: Êtes-vous sûr de vouloir tout effacer ? Cette action est irréversible.')) {
            storage.clearAll();
            setMessage({ type: 'success', text: '✅ Toutes les données ont été effacées.' });
        }
    };

    const SettingCard = ({ icon, title, description, children, variant = 'default' }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="hover-lift"
            style={{
                background: 'var(--color-bg-card)',
                borderRadius: 'var(--radius-xl)',
                padding: '1.5rem',
                border: variant === 'danger'
                    ? '1px solid rgba(239, 68, 68, 0.3)'
                    : '1px solid rgba(0,0,0,0.05)',
                boxShadow: 'var(--shadow-sm)',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            {/* Accent border */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '4px',
                background: variant === 'danger'
                    ? 'linear-gradient(90deg, #ef4444 0%, #f87171 100%)'
                    : 'var(--gradient-primary)',
            }} />

            <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '1rem',
            }}>
                <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: 'var(--radius-lg)',
                    background: variant === 'danger'
                        ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%)'
                        : 'linear-gradient(135deg, rgba(15, 42, 68, 0.08) 0%, rgba(31, 138, 112, 0.05) 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.5rem',
                    flexShrink: 0,
                }}>
                    {icon}
                </div>
                <div style={{ flex: 1 }}>
                    <h3 style={{
                        fontSize: 'var(--text-lg)',
                        fontWeight: 700,
                        margin: 0,
                        marginBottom: '0.25rem',
                        fontFamily: 'var(--font-heading)',
                        color: variant === 'danger' ? '#dc2626' : 'var(--color-text-main)',
                    }}>
                        {title}
                    </h3>
                    <p style={{
                        fontSize: 'var(--text-sm)',
                        color: 'var(--color-text-muted)',
                        margin: 0,
                        lineHeight: 1.5,
                    }}>
                        {description}
                    </p>
                </div>
            </div>

            {children && (
                <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                    {children}
                </div>
            )}
        </motion.div>
    );

    const ActionItem = ({ icon, title, description, action, buttonText, buttonVariant = 'primary', loading = false }) => (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1rem 1.25rem',
            background: 'linear-gradient(135deg, rgba(0,0,0,0.02) 0%, rgba(0,0,0,0.01) 100%)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid rgba(0,0,0,0.04)',
            gap: '1rem',
            flexWrap: 'wrap',
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: '200px' }}>
                <span style={{ fontSize: '1.25rem' }}>{icon}</span>
                <div>
                    <h4 style={{
                        margin: 0,
                        fontSize: 'var(--text-base)',
                        fontWeight: 600,
                        color: 'var(--color-text-main)',
                    }}>
                        {title}
                    </h4>
                    <p style={{
                        margin: 0,
                        fontSize: 'var(--text-xs)',
                        color: 'var(--color-text-muted)',
                    }}>
                        {description}
                    </p>
                </div>
            </div>
            <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`btn ${buttonVariant === 'primary' ? 'btn-gradient' : buttonVariant === 'danger' ? 'btn-danger' : 'btn-secondary'}`}
                onClick={action}
                disabled={loading}
                style={{
                    minWidth: '120px',
                    position: 'relative',
                    overflow: 'hidden',
                }}
            >
                {loading ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <motion.span
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        >
                            ⏳
                        </motion.span>
                        Exportation...
                    </span>
                ) : buttonText}
            </motion.button>
        </div>
    );

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
                maxWidth: '900px',
                margin: '0 auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--spacing-xl)',
            }}
        >
            {/* Header */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--spacing-md)',
            }}>
                <div style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: 'var(--radius-xl)',
                    background: 'var(--gradient-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.75rem',
                    boxShadow: 'var(--shadow-primary)',
                }}>
                    ⚙️
                </div>
                <div>
                    <h1 style={{
                        fontSize: 'var(--text-3xl)',
                        fontWeight: 800,
                        margin: 0,
                        fontFamily: 'var(--font-heading)',
                    }}>
                        Paramètres
                    </h1>
                    <p style={{
                        fontSize: 'var(--text-sm)',
                        color: 'var(--color-text-muted)',
                        margin: 0,
                    }}>
                        Configuration et gestion des données du tournoi
                    </p>
                </div>
            </div>

            {/* Toast Message */}
            <AnimatePresence>
                {message.text && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        style={{
                            padding: '1rem 1.25rem',
                            borderRadius: 'var(--radius-lg)',
                            backgroundColor: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            color: message.type === 'success' ? '#059669' : '#dc2626',
                            border: `1px solid ${message.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            fontWeight: 600,
                        }}
                    >
                        <span>{message.text}</span>
                        <button
                            onClick={() => setMessage({ type: '', text: '' })}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '1.25rem',
                                opacity: 0.6,
                            }}
                        >
                            ×
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Backup Section */}
            <SettingCard
                icon="💾"
                title="Sauvegarde et Restauration"
                description="Téléchargez une copie de vos données pour les mettre en sécurité ou les transférer vers un autre appareil."
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <ActionItem
                        icon="📥"
                        title="Exporter les données"
                        description="Créer un fichier de sauvegarde (.json)"
                        action={handleDownloadBackup}
                        buttonText="Télécharger"
                        buttonVariant="primary"
                        loading={isExporting}
                    />
                    <ActionItem
                        icon="📤"
                        title="Importer une sauvegarde"
                        description="Charger un fichier de sauvegarde existant"
                        action={() => document.getElementById('restore-input').click()}
                        buttonText="Importer"
                        buttonVariant="secondary"
                    />
                    <input
                        id="restore-input"
                        type="file"
                        accept=".json"
                        onChange={handleRestoreBackup}
                        style={{ display: 'none' }}
                    />
                </div>
            </SettingCard>

            {/* Info Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                style={{
                    background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.08) 0%, rgba(99, 102, 241, 0.05) 100%)',
                    borderRadius: 'var(--radius-xl)',
                    padding: '1.25rem 1.5rem',
                    border: '1px solid rgba(59, 130, 246, 0.2)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '1rem',
                }}
            >
                <span style={{ fontSize: '1.5rem' }}>💡</span>
                <div>
                    <h4 style={{
                        margin: 0,
                        marginBottom: '0.25rem',
                        fontSize: 'var(--text-base)',
                        fontWeight: 600,
                        color: '#2563eb',
                    }}>
                        Conseil de sécurité
                    </h4>
                    <p style={{
                        margin: 0,
                        fontSize: 'var(--text-sm)',
                        color: 'var(--color-text-secondary)',
                        lineHeight: 1.5,
                    }}>
                        Nous recommandons de sauvegarder régulièrement vos données,
                        surtout avant les phases importantes du tournoi. Les sauvegardes
                        peuvent être stockées sur un cloud ou un support externe.
                    </p>
                </div>
            </motion.div>

            {/* Danger Zone */}
            <SettingCard
                icon="⚠️"
                title="Zone de Danger"
                description="Ces actions sont irréversibles et peuvent entraîner une perte définitive de données."
                variant="danger"
            >
                <ActionItem
                    icon="🗑️"
                    title="Réinitialiser le Tournoi"
                    description="Efface toutes les équipes, matchs, résultats et finances"
                    action={handleResetAll}
                    buttonText="Tout Effacer"
                    buttonVariant="danger"
                />
            </SettingCard>

            {/* App Info Footer */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                style={{
                    textAlign: 'center',
                    padding: '1.5rem',
                    color: 'var(--color-text-muted)',
                    fontSize: 'var(--text-xs)',
                }}
            >
                <p style={{ margin: 0, marginBottom: '0.25rem' }}>
                    <strong style={{ color: 'var(--color-text-secondary)' }}>Rugby Tournament Manager</strong> v2.0.0
                </p>
                <p style={{ margin: 0 }}>
                    Développé avec ❤️ pour Antsirabe Rugby Club
                </p>
            </motion.div>
        </motion.div>
    );
};

export default Settings;
