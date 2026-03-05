import React, { useState } from 'react';

const TeamForm = ({ initialData, onSave, onCancel }) => {
    const defaultData = {
        id: Date.now().toString(),
        name: '',
        abbreviation: '',
        coach: '',
        city: '',
        colorPrimary: '#059669',
        colorSecondary: '#f59e0b',
        colorTertiary: '#ffffff',
        colorQuaternary: '#000000',
        colorCount: 4,
        logo: null,
        players: []
    };

    const [formData, setFormData] = useState(() => {
        if (initialData) {
            return {
                ...defaultData,
                ...initialData,
                colorCount: initialData.colorCount || 4
            };
        }
        return defaultData;
    });

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'playersText') {
            // Handle 3-column paste from Excel (Tab) or Markdown Table (Pipe)
            const rawLines = value.split('\n');
            const parsedPlayers = rawLines.map(line => {
                // Clean pipes for markdown tables (e.g. "| 1 | Name | Pos |")
                let cleanLine = line.trim();
                // If line starts/ends with pipe, remove them
                if (cleanLine.startsWith('|')) cleanLine = cleanLine.substring(1);
                if (cleanLine.endsWith('|')) cleanLine = cleanLine.substring(0, cleanLine.length - 1);

                // Split by Pipe OR Tab
                let parts = [];
                if (cleanLine.includes('|')) {
                    parts = cleanLine.split('|');
                } else if (cleanLine.includes('\t')) {
                    parts = cleanLine.split('\t');
                } else {
                    // fall back to rough split
                    parts = cleanLine.split(/[\t,]+/);
                }

                parts = parts.map(p => p.trim()).filter(p => p !== '');

                if (parts.length >= 3) {
                    // Check if headers/dashes
                    if (!/^\d+$/.test(parts[0])) return null;

                    // Standard: Num | Name | Pos
                    const num = parts[0];
                    const name = parts[1];
                    const pos = parts[2];
                    return `${num} - ${name} - ${pos}`;
                } else if (parts.length === 2) {
                    if (/^\d+$/.test(parts[0])) {
                        // Num | Name
                        return `${parts[0]} - ${parts[1]} - Joueur`;
                    }
                    // Name | Pos
                    return `0 - ${parts[0]} - ${parts[1]}`;
                }
                return null;
            }).filter(x => x !== null && x.trim().length > 0);

            setFormData(prev => ({ ...prev, players: parsedPlayers }));
        } else if (name === 'logo') {
            if (files && files[0]) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                    const img = new Image();
                    img.onload = () => {
                        const MAX_WIDTH = 300;
                        const MAX_HEIGHT = 300;
                        let width = img.width;
                        let height = img.height;

                        if (width > height) {
                            if (width > MAX_WIDTH) {
                                height *= MAX_WIDTH / width;
                                width = MAX_WIDTH;
                            }
                        } else {
                            if (height > MAX_HEIGHT) {
                                width *= MAX_HEIGHT / height;
                                height = MAX_HEIGHT;
                            }
                        }

                        const canvas = document.createElement('canvas');
                        canvas.width = width;
                        canvas.height = height;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0, width, height);

                        // Use webp or png to preserve quality / transparency while remaining small
                        const compressedBase64 = canvas.toDataURL('image/png');
                        setFormData(prev => ({ ...prev, logo: compressedBase64 }));
                    };
                    img.src = ev.target.result;
                };
                reader.readAsDataURL(files[0]);
            }
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const dataToSave = { ...formData };
        if (dataToSave.colorCount < 4) dataToSave.colorQuaternary = '';
        if (dataToSave.colorCount < 3) dataToSave.colorTertiary = '';
        onSave(dataToSave);
    };

    return (
        <div className="card">
            <h3 style={{ marginBottom: 'var(--spacing-md)' }}>
                {initialData ? "Modifier l'Équipe" : 'Ajouter une Nouvelle Équipe'}
            </h3>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', fontWeight: 500 }}>
                            Nom de l'Équipe
                        </label>
                        <input
                            type="text"
                            name="name"
                            required
                            value={formData.name}
                            onChange={handleChange}
                            style={{
                                width: '100%',
                                padding: '0.5rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid #cbd5e1'
                            }}
                            placeholder="e.g. Thunderbolts RC"
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', fontWeight: 500 }}>
                            Abbréviation
                        </label>
                        <input
                            type="text"
                            name="abbreviation"
                            value={formData.abbreviation || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, abbreviation: e.target.value.toUpperCase() }))}
                            style={{
                                width: '100%',
                                padding: '0.5rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid #cbd5e1'
                            }}
                            placeholder="e.g. T RC"
                        />
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', fontWeight: 500 }}>
                            Ville / Origine
                        </label>
                        <input
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            style={{
                                width: '100%',
                                padding: '0.5rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid #cbd5e1'
                            }}
                            placeholder="e.g. Antananarivo"
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', fontWeight: 500 }}>
                            Logo (Image)
                        </label>
                        <input
                            type="file"
                            name="logo"
                            accept="image/*"
                            onChange={handleChange}
                            style={{
                                width: '100%',
                                padding: '0.5rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid #cbd5e1'
                            }}
                        />
                        {formData.logo && (
                            <div style={{ marginTop: '0.5rem' }}>
                                <img src={formData.logo} alt="Preview" style={{ height: '40px', objectFit: 'contain' }} />
                            </div>
                        )}
                    </div>
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', fontWeight: 500 }}>
                        Nom de l'Entraîneur
                    </label>
                    <input
                        type="text"
                        name="coach"
                        value={formData.coach}
                        onChange={handleChange}
                        style={{
                            width: '100%',
                            padding: '0.5rem',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid #cbd5e1'
                        }}
                        placeholder="e.g. Rabe Pierre"
                    />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', fontWeight: 500 }}>
                            Nombre de Couleurs du Club
                        </label>
                        <select
                            value={formData.colorCount || 4}
                            onChange={(e) => {
                                const count = parseInt(e.target.value);
                                setFormData(prev => ({
                                    ...prev,
                                    colorCount: count
                                }));
                            }}
                            style={{
                                width: '100%',
                                maxWidth: '200px',
                                padding: '0.5rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid #cbd5e1'
                            }}
                        >
                            <option value={2}>2 Couleurs</option>
                            <option value={3}>3 Couleurs</option>
                            <option value={4}>4 Couleurs</option>
                        </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 'var(--spacing-md)' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', fontWeight: 500 }}>
                                Couleur Principale
                            </label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                                <input
                                    type="color"
                                    name="colorPrimary"
                                    value={formData.colorPrimary || '#059669'}
                                    onChange={handleChange}
                                    style={{ height: '40px', width: '60px', padding: 0, border: 'none', cursor: 'pointer' }}
                                />
                                <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{formData.colorPrimary}</span>
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', fontWeight: 500 }}>
                                Couleur Secondaire
                            </label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                                <input
                                    type="color"
                                    name="colorSecondary"
                                    value={formData.colorSecondary || '#f59e0b'}
                                    onChange={handleChange}
                                    style={{ height: '40px', width: '60px', padding: 0, border: 'none', cursor: 'pointer' }}
                                />
                                <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{formData.colorSecondary}</span>
                            </div>
                        </div>

                        {formData.colorCount >= 3 && (
                            <div>
                                <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', fontWeight: 500 }}>
                                    Couleur (3ème)
                                </label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                                    <input
                                        type="color"
                                        name="colorTertiary"
                                        value={formData.colorTertiary || '#ffffff'}
                                        onChange={handleChange}
                                        style={{ height: '40px', width: '60px', padding: 0, border: 'none', cursor: 'pointer' }}
                                    />
                                    <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{formData.colorTertiary}</span>
                                </div>
                            </div>
                        )}

                        {formData.colorCount >= 4 && (
                            <div>
                                <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', fontWeight: 500 }}>
                                    Couleur (4ème)
                                </label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                                    <input
                                        type="color"
                                        name="colorQuaternary"
                                        value={formData.colorQuaternary || '#000000'}
                                        onChange={handleChange}
                                        style={{ height: '40px', width: '60px', padding: 0, border: 'none', cursor: 'pointer' }}
                                    />
                                    <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{formData.colorQuaternary}</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.875rem', fontWeight: 500 }}>
                        Liste des Joueurs
                    </label>
                    <textarea
                        name="playersText"
                        defaultValue={formData.players ? formData.players.map(p => p.replace(/ - /g, '\t')).join('\n') : ''}
                        onChange={handleChange}
                        placeholder={"1\tJean Rakoto\tPillier\n9\tPaul Randria\tDemi de mêlée"}
                        rows="10"
                        style={{
                            width: '100%',
                            padding: '0.5rem',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid #cbd5e1',
                            fontFamily: 'monospace',
                            whiteSpace: 'pre'
                        }}
                    />
                    <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
                        Copiez-collez depuis Excel (3 colonnes): <strong>Numéro | Nom | Poste</strong>
                        <br />
                        Exemple: <code>1   Jean   Pillier</code>
                    </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-sm)' }}>
                    <button type="button" onClick={onCancel} className="btn btn-secondary">
                        Annuler
                    </button>
                    <button type="submit" className="btn btn-primary">
                        {initialData ? 'Mettre à jour' : "Créer l'Équipe"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default TeamForm;
