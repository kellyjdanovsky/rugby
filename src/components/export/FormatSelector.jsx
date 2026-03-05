/**
 * FormatSelector - Composant de sélection du format d'export
 * Permet de choisir parmi différents formats prédéfinis (A4, réseaux sociaux, etc.)
 */

import React, { useState } from 'react';
import {
    EXPORT_FORMATS,
    FORMAT_CATEGORIES,
    getFormatById,
    getPreviewDimensions,
} from '../../services/exportFormats';

/**
 * Composant principal de sélection de format
 */
const FormatSelector = ({
    currentFormat = 'a4_portrait',
    onFormatChange,
    showPreview = true,
    compact = false,
}) => {
    const [activeCategory, setActiveCategory] = useState('print');
    const format = getFormatById(currentFormat);

    // Mode compact (dropdown)
    if (compact) {
        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
            }}>
                <label style={{
                    fontSize: '0.875rem',
                    color: 'var(--color-text-muted)',
                    whiteSpace: 'nowrap',
                }}>
                    📐 Format :
                </label>
                <select
                    value={currentFormat}
                    onChange={(e) => onFormatChange(e.target.value)}
                    style={{
                        padding: '0.5rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        background: 'rgba(255,255,255,0.1)',
                        color: '#fff',
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        minWidth: '180px',
                    }}
                >
                    {Object.entries(FORMAT_CATEGORIES).map(([catId, category]) => (
                        <optgroup key={catId} label={`${category.icon} ${category.name}`}>
                            {category.formats.map(formatId => {
                                const f = getFormatById(formatId);
                                return (
                                    <option
                                        key={formatId}
                                        value={formatId}
                                        style={{ background: '#1e293b', color: '#fff' }}
                                    >
                                        {f.icon} {f.name}
                                    </option>
                                );
                            })}
                        </optgroup>
                    ))}
                </select>
            </div>
        );
    }

    // Mode complet avec catégories
    return (
        <div style={{
            background: 'rgba(0,0,0,0.2)',
            borderRadius: 'var(--radius-lg)',
            padding: '1rem',
        }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1rem',
            }}>
                <h4 style={{
                    margin: 0,
                    fontSize: '1rem',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                }}>
                    📐 Format d'export
                </h4>
                {format && (
                    <span style={{
                        fontSize: '0.75rem',
                        color: 'rgba(255,255,255,0.6)',
                    }}>
                        {format.width} × {format.height} px
                    </span>
                )}
            </div>

            {/* Category Tabs */}
            <div style={{
                display: 'flex',
                gap: '0.5rem',
                marginBottom: '1rem',
                flexWrap: 'wrap',
            }}>
                {Object.entries(FORMAT_CATEGORIES).map(([catId, category]) => (
                    <button
                        key={catId}
                        onClick={() => setActiveCategory(catId)}
                        style={{
                            padding: '0.4rem 0.8rem',
                            borderRadius: 'var(--radius-md)',
                            border: activeCategory === catId
                                ? '2px solid var(--color-secondary)'
                                : '1px solid rgba(255,255,255,0.15)',
                            background: activeCategory === catId
                                ? 'rgba(251,191,36,0.15)'
                                : 'rgba(255,255,255,0.05)',
                            color: activeCategory === catId
                                ? 'var(--color-secondary)'
                                : 'rgba(255,255,255,0.7)',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                        }}
                    >
                        <span>{category.icon}</span>
                        {category.name}
                    </button>
                ))}
            </div>

            {/* Format Options */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                gap: '0.75rem',
            }}>
                {FORMAT_CATEGORIES[activeCategory]?.formats.map(formatId => {
                    const f = getFormatById(formatId);
                    const isActive = currentFormat === formatId;
                    const preview = getPreviewDimensions(f, 120, 80);

                    return (
                        <button
                            key={formatId}
                            onClick={() => onFormatChange(formatId)}
                            style={{
                                padding: '0.75rem',
                                borderRadius: 'var(--radius-md)',
                                border: isActive
                                    ? '2px solid var(--color-secondary)'
                                    : '1px solid rgba(255,255,255,0.1)',
                                background: isActive
                                    ? 'linear-gradient(135deg, rgba(251,191,36,0.2) 0%, rgba(251,191,36,0.05) 100%)'
                                    : 'rgba(255,255,255,0.03)',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '0.5rem',
                            }}
                        >
                            {/* Format Preview Shape */}
                            {showPreview && (
                                <div style={{
                                    width: `${Math.min(preview.width / 2, 50)}px`,
                                    height: `${Math.min(preview.height / 2, 60)}px`,
                                    minWidth: '30px',
                                    minHeight: '20px',
                                    background: isActive
                                        ? 'var(--gradient-secondary)'
                                        : 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
                                    borderRadius: '4px',
                                    border: `1px solid ${isActive ? 'var(--color-secondary)' : 'rgba(255,255,255,0.15)'}`,
                                }} />
                            )}

                            {/* Format Name */}
                            <span style={{
                                fontSize: '0.75rem',
                                fontWeight: isActive ? 700 : 500,
                                color: isActive ? 'var(--color-secondary)' : 'rgba(255,255,255,0.8)',
                                textAlign: 'center',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                            }}>
                                <span>{f.icon}</span>
                                {f.name}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Format Description */}
            {format && (
                <div style={{
                    marginTop: '1rem',
                    padding: '0.75rem',
                    background: 'rgba(255,255,255,0.05)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.8rem',
                    color: 'rgba(255,255,255,0.7)',
                }}>
                    <strong style={{ color: 'var(--color-secondary)' }}>{format.name}</strong>
                    <span style={{ margin: '0 0.5rem' }}>•</span>
                    {format.description}
                    <br />
                    <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                        💡 {format.usage}
                    </span>
                </div>
            )}
        </div>
    );
};

/**
 * Composant toolbar pour les contrôles d'export
 * Combine FormatSelector avec d'autres options
 */
export const ExportToolbar = ({
    format,
    onFormatChange,
    style,
    onStyleChange,
    darkMode,
    onDarkModeChange,
    onDownloadPng,
    onDownloadPdf,
    onBgUpload,
    onClose,
    showStyleSelector = true,
    showDarkModeToggle = true,
    showBgUpload = true,
}) => {
    const [showFormatPanel, setShowFormatPanel] = useState(false);

    return (
        <div className="export-toolbar" style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            padding: '1rem',
            background: 'rgba(0,0,0,0.4)',
            borderRadius: 'var(--radius-lg)',
            backdropFilter: 'blur(10px)',
        }}>
            {/* Top Row - Main Controls */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1rem',
            }}>
                {/* Left - Format Selector Compact */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    <FormatSelector
                        currentFormat={format}
                        onFormatChange={onFormatChange}
                        compact={true}
                    />

                    {/* Expand Button */}
                    <button
                        onClick={() => setShowFormatPanel(!showFormatPanel)}
                        style={{
                            padding: '0.5rem',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            background: showFormatPanel ? 'rgba(251,191,36,0.2)' : 'transparent',
                            color: '#fff',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                        }}
                        title="Afficher tous les formats"
                    >
                        {showFormatPanel ? '▲' : '▼'}
                    </button>
                </div>

                {/* Right - Action Buttons */}
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {showDarkModeToggle && (
                        <button
                            onClick={() => onDarkModeChange(!darkMode)}
                            style={{
                                padding: '0.5rem 1rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                background: 'transparent',
                                color: '#fff',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                            }}
                        >
                            {darkMode ? '☀️ Light' : '🌙 Dark'}
                        </button>
                    )}

                    {showBgUpload && (
                        <button
                            onClick={onBgUpload}
                            style={{
                                padding: '0.5rem 1rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                background: 'transparent',
                                color: '#fff',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                            }}
                        >
                            🖼️ Fond
                        </button>
                    )}

                    <button
                        onClick={onDownloadPng}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: 'var(--radius-md)',
                            border: 'none',
                            background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)',
                            color: '#fff',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            fontWeight: 600,
                        }}
                    >
                        📷 PNG
                    </button>

                    <button
                        onClick={onDownloadPdf}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: 'var(--radius-md)',
                            border: 'none',
                            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                            color: '#fff',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            fontWeight: 600,
                        }}
                    >
                        📄 PDF
                    </button>

                    <button
                        onClick={onClose}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            background: 'transparent',
                            color: '#fff',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                        }}
                    >
                        ✕ Fermer
                    </button>
                </div>
            </div>

            {/* Expanded Format Panel */}
            {showFormatPanel && (
                <FormatSelector
                    currentFormat={format}
                    onFormatChange={(f) => {
                        onFormatChange(f);
                        setShowFormatPanel(false);
                    }}
                    showPreview={true}
                    compact={false}
                />
            )}
        </div>
    );
};

export default FormatSelector;
