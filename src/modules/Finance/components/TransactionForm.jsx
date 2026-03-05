import React, { useState, useCallback, memo } from 'react';
import { X, Upload, Check, AlertCircle, Calendar, DollarSign, User, FileText, CreditCard, Shield, Sparkles, Receipt, Tag, Hash, Building } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// InputField component moved OUTSIDE to prevent re-creation on each render
const InputField = memo(({ label, name, type = 'text', icon: Icon, required, placeholder, error, value, onChange, themeColors, className = '', ...props }) => (
    <div className={`space-y-2 ${className} group`}>
        <label className="flex items-center gap-2 text-[13px] font-bold text-slate-700 tracking-wide uppercase">
            {Icon && (
                <div className="w-7 h-7 rounded-xl flex items-center justify-center transition-transform group-focus-within:scale-110" style={{ background: `${themeColors.primary}15` }}>
                    <Icon size={14} style={{ color: themeColors.primary }} strokeWidth={2.5} />
                </div>
            )}
            {label}
            {required && <span className="text-red-400 text-xs">*</span>}
        </label>
        <div className="relative">
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={`w-full border-2 rounded-2xl px-5 py-4 text-[15px] font-medium transition-all duration-300
                    focus:outline-none focus:ring-4 focus:ring-opacity-20 shadow-sm hover:shadow-md
                    ${error
                        ? 'border-red-300 focus:ring-red-500 focus:border-red-400 bg-red-50/30'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/50 focus:bg-white'
                    }`}
                style={{
                    '--tw-ring-color': themeColors.primary,
                    borderColor: error ? '' : 'var(--border-color)',
                }}
                onFocus={(e) => { if (!error) e.target.style.borderColor = themeColors.primary; }}
                onBlur={(e) => { if (!error) e.target.style.borderColor = '#e2e8f0'; }} // slate-200
                {...props}
            />
        </div>
        <AnimatePresence>
            {error && (
                <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-xs text-red-500 flex items-center gap-1 mt-1"
                >
                    <AlertCircle size={12} />
                    {error}
                </motion.p>
            )}
        </AnimatePresence>
    </div>
));

InputField.displayName = 'InputField';

const TransactionForm = ({ type, onClose, onSubmit, initialData }) => {
    const isEncaissement = type === 'encaissement';
    const [formData, setFormData] = useState(initialData || {
        date: new Date().toISOString().split('T')[0],
        amount: '',
        motif: '',
        method: 'Espèces',
        type: isEncaissement ? 'Sponsoring' : 'Achat Matériel',
        beneficiary: '',
        reference: '',
        authorizedBy: '',
        category: '',
        proof: null
    });

    const [dragActive, setDragActive] = useState(false);
    const [errors, setErrors] = useState({});

    // Categories
    const encaissementCategories = ['Sponsoring', 'Inscription', 'Subvention', 'Don', 'Vente', 'Autre'];
    const decaissementCategories = ['Achat Matériel', 'Transport', 'Hébergement', 'Restauration', 'Équipement', 'Location', 'Communication', 'Autre'];

    // Use useCallback to prevent handler recreation
    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setErrors(prev => {
            if (prev[name]) {
                return { ...prev, [name]: null };
            }
            return prev;
        });
    }, []);

    const handleFileDrop = (e) => {
        e.preventDefault();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFormData(prev => ({ ...prev, proof: e.dataTransfer.files[0].name }));
        }
    };

    const handleFileSelect = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFormData(prev => ({ ...prev, proof: e.target.files[0].name }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.amount || Number(formData.amount) <= 0) {
            newErrors.amount = 'Le montant est requis';
        }
        if (!formData.motif) {
            newErrors.motif = 'Le libellé est requis';
        }
        if (!isEncaissement && !formData.authorizedBy) {
            newErrors.authorizedBy = "L'autorisation est requise pour un décaissement";
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        onSubmit({
            ...formData,
            id: initialData ? initialData.id : Date.now(),
            reference: formData.reference || `REF-${Math.floor(Math.random() * 10000)}`,
            amount: Number(formData.amount),
            status: 'En attente'
        });
    };

    // Premium color scheme
    const themeColors = isEncaissement
        ? {
            primary: '#1F8A70',
            primaryDark: '#166b57',
            primaryLight: '#e0f5f0',
            gradient: 'linear-gradient(135deg, #1F8A70 0%, #2bb58a 100%)',
            headerBg: 'linear-gradient(135deg, #f0fdf9 0%, #d1fae5 100%)',
            iconBg: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            accent: '#10b981'
        }
        : {
            primary: '#F4A261',
            primaryDark: '#e08c4a',
            primaryLight: '#fff7ed',
            gradient: 'linear-gradient(135deg, #F4A261 0%, #e8834a 100%)',
            headerBg: 'linear-gradient(135deg, #fffbf5 0%, #ffedd5 100%)',
            iconBg: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
            accent: '#f59e0b'
        };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6"
                onClick={onClose}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-white rounded-[2rem] w-full max-w-5xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] overflow-hidden flex flex-col"
                    style={{ fontFamily: 'Inter, system-ui, sans-serif', maxHeight: '90vh' }}
                >
                    {/* Premium Header */}
                    <div
                        className="relative px-10 py-8 shrink-0"
                        style={{ background: themeColors.headerBg }}
                    >
                        {/* Decorative gradient line */}
                        <div
                            className="absolute top-0 left-0 right-0 h-2 opacity-90"
                            style={{ background: themeColors.gradient }}
                        />

                        {/* Decorative circles */}
                        <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full opacity-[0.03] blur-xl" style={{ background: themeColors.primary }} />
                        <div className="absolute right-20 -bottom-10 w-32 h-32 rounded-full opacity-[0.04] blur-lg" style={{ background: themeColors.primary }} />

                        <div className="flex justify-between items-start relative z-10">
                            <div className="flex items-center gap-5">
                                <motion.div
                                    whileHover={{ scale: 1.05, rotate: 5 }}
                                    className="w-16 h-16 rounded-[1.25rem] flex items-center justify-center shadow-xl border border-white/20 backdrop-blur-sm"
                                    style={{ background: themeColors.iconBg }}
                                >
                                    <span className="text-white text-3xl drop-shadow-md">
                                        {isEncaissement ? '📥' : '📤'}
                                    </span>
                                </motion.div>
                                <div>
                                    <h3 className="text-2xl font-extrabold text-slate-800 flex items-center gap-3 tracking-tight">
                                        {initialData ? 'Modifier' : 'Nouvelle'} {isEncaissement ? 'Recette' : 'Dépense'}
                                        <Sparkles size={20} style={{ color: themeColors.accent }} className="animate-pulse" />
                                    </h3>
                                    <p className="text-[15px] font-medium text-slate-500 mt-1">
                                        {isEncaissement ? 'Enregistrer un encaissement dans le journal financier' : 'Enregistrer un décaissement dans le journal financier'}
                                    </p>
                                </div>
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.1, rotate: 90, backgroundColor: 'rgba(255,255,255,0.8)' }}
                                whileTap={{ scale: 0.9 }}
                                onClick={onClose}
                                className="p-3.5 rounded-2xl bg-white/50 text-slate-400 hover:text-slate-600 shadow-sm border border-white/60 transition-all backdrop-blur-md"
                            >
                                <X size={24} strokeWidth={2.5} />
                            </motion.button>
                        </div>
                    </div>

                    {/* Form Content */}
                    <form onSubmit={handleSubmit} className="p-10 overflow-y-auto flex-1 custom-scrollbar">

                        {/* Quick Stats Bar */}
                        <div className="flex gap-6 mb-10 p-5 rounded-2xl shadow-sm border border-slate-100" style={{ background: `${themeColors.primaryLight}40` }}>
                            <div className="flex items-center gap-4 flex-1">
                                <div className="p-2.5 rounded-xl bg-white shadow-sm">
                                    <Receipt size={24} style={{ color: themeColors.primary }} strokeWidth={2} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold text-slate-400 tracking-widest uppercase mb-0.5">Type d'opération</p>
                                    <p className="font-extrabold text-slate-800">
                                        {isEncaissement ? 'Encaissement' : 'Décaissement'}
                                    </p>
                                </div>
                            </div>
                            <div className="w-px bg-slate-200/60 my-2" />
                            <div className="flex items-center gap-4 flex-1 justify-center">
                                <div className="p-2.5 rounded-xl bg-white shadow-sm">
                                    <Hash size={24} style={{ color: themeColors.primary }} strokeWidth={2} />
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold text-slate-400 tracking-widest uppercase mb-0.5">Référence Opération</p>
                                    <p className="font-extrabold text-slate-800 font-mono tracking-tight">
                                        {formData.reference || `AUTO-${Date.now().toString().slice(-6)}`}
                                    </p>
                                </div>
                            </div>
                            <div className="w-px bg-slate-200/60 my-2" />
                            <div className="flex items-center gap-4 flex-1 justify-end">
                                <div className="p-2.5 rounded-xl bg-white shadow-sm">
                                    <DollarSign size={24} style={{ color: themeColors.primary }} strokeWidth={2} />
                                </div>
                                <div className="text-right">
                                    <p className="text-[11px] font-bold text-slate-400 tracking-widest uppercase mb-0.5">Montant</p>
                                    <p className="font-extrabold text-2xl tracking-tight" style={{ color: themeColors.primary }}>
                                        {formData.amount ? Number(formData.amount).toLocaleString('fr-MG') : '0'} Ar
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

                            {/* Column 1: Core Info */}
                            <div className="space-y-6">
                                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-gray-100">
                                    <Calendar size={14} />
                                    Informations Principales
                                </h4>

                                <InputField
                                    label="Date de l'opération"
                                    name="date"
                                    type="date"
                                    icon={Calendar}
                                    required
                                    value={formData.date}
                                    onChange={handleChange}
                                    themeColors={themeColors}
                                />

                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: `${themeColors.primary}15` }}>
                                            <DollarSign size={14} style={{ color: themeColors.primary }} />
                                        </div>
                                        Montant (Ar)
                                        <span className="text-red-400 text-xs">*</span>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            name="amount"
                                            value={formData.amount}
                                            onChange={handleChange}
                                            className={`w-full border-2 rounded-xl px-4 py-4 text-right text-2xl font-bold font-mono transition-all duration-300
                                                focus:outline-none focus:ring-4 focus:ring-offset-0
                                                ${errors.amount
                                                    ? 'border-red-300 focus:ring-red-100 bg-red-50/50'
                                                    : 'border-gray-200 focus:ring-blue-50 focus:border-blue-400'
                                                }`}
                                            placeholder="0"
                                            min="0"
                                            step="100"
                                            style={{ paddingRight: '50px' }}
                                        />
                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-base text-gray-400 font-bold pointer-events-none">
                                            Ar
                                        </span>
                                    </div>
                                    {errors.amount && (
                                        <motion.p
                                            initial={{ opacity: 0, y: -5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="text-xs text-red-500 flex items-center gap-1"
                                        >
                                            <AlertCircle size={12} />
                                            {errors.amount}
                                        </motion.p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: `${themeColors.primary}15` }}>
                                            <CreditCard size={14} style={{ color: themeColors.primary }} />
                                        </div>
                                        Mode de paiement
                                    </label>
                                    <select
                                        name="method"
                                        value={formData.method}
                                        onChange={handleChange}
                                        className="w-full border-2 border-gray-200 rounded-xl px-4 py-3.5 text-sm bg-white 
                                            focus:outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-400
                                            hover:border-gray-300 transition-all cursor-pointer font-medium"
                                        style={{ fontSize: '15px' }}
                                    >
                                        <option>Espèces</option>
                                        <option>Virement Bancaire</option>
                                        <option>Mobile Money</option>
                                        <option>Chèque</option>
                                    </select>
                                </div>
                            </div>

                            {/* Column 2: Details */}
                            <div className="space-y-6">
                                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-gray-100">
                                    <FileText size={14} />
                                    Détails de l'Opération
                                </h4>

                                <InputField
                                    label="Libellé / Description"
                                    name="motif"
                                    icon={FileText}
                                    required
                                    placeholder="Ex: Facture #1234 - Fournitures"
                                    error={errors.motif}
                                    value={formData.motif}
                                    onChange={handleChange}
                                    themeColors={themeColors}
                                />

                                <InputField
                                    label={isEncaissement ? 'Source / Payeur' : 'Bénéficiaire'}
                                    name="beneficiary"
                                    icon={User}
                                    placeholder={isEncaissement ? "Nom du payeur" : "Nom du bénéficiaire"}
                                    value={formData.beneficiary}
                                    onChange={handleChange}
                                    themeColors={themeColors}
                                />

                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: `${themeColors.primary}15` }}>
                                            <Tag size={14} style={{ color: themeColors.primary }} />
                                        </div>
                                        Catégorie
                                    </label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        className="w-full border-2 border-gray-200 rounded-xl px-4 py-3.5 text-sm bg-white 
                                            focus:outline-none focus:ring-4 focus:ring-blue-50 focus:border-blue-400
                                            hover:border-gray-300 transition-all cursor-pointer font-medium"
                                        style={{ fontSize: '15px' }}
                                    >
                                        <option value="">Sélectionner...</option>
                                        {(isEncaissement ? encaissementCategories : decaissementCategories).map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Authorization field for disbursements */}
                                {!isEncaissement && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="p-5 rounded-2xl border-2"
                                        style={{
                                            borderColor: `${themeColors.primary}40`,
                                            backgroundColor: themeColors.primaryLight
                                        }}
                                    >
                                        <label className="flex items-center justify-between text-sm font-bold mb-3"
                                            style={{ color: themeColors.primary }}
                                        >
                                            <span className="flex items-center gap-2">
                                                <Shield size={16} />
                                                Autorisé par
                                            </span>
                                            <span className="text-xs font-medium px-2 py-1 rounded-full" style={{ background: `${themeColors.primary}20` }}>
                                                Obligatoire
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            name="authorizedBy"
                                            value={formData.authorizedBy}
                                            onChange={handleChange}
                                            className={`w-full border-2 rounded-xl px-4 py-3 text-sm bg-white transition-all
                                                focus:outline-none focus:ring-4
                                                ${errors.authorizedBy
                                                    ? 'border-red-300 focus:ring-red-100'
                                                    : 'border-orange-200 focus:ring-orange-100 focus:border-orange-400'
                                                }`}
                                            placeholder="Nom du responsable"
                                            style={{ fontSize: '15px' }}
                                        />
                                        {errors.authorizedBy && (
                                            <motion.p
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="text-xs text-red-500 flex items-center gap-1 mt-2"
                                            >
                                                <AlertCircle size={12} />
                                                {errors.authorizedBy}
                                            </motion.p>
                                        )}
                                    </motion.div>
                                )}
                            </div>

                            {/* Column 3: File Upload */}
                            <div className="space-y-6">
                                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-gray-100">
                                    <Upload size={14} />
                                    Pièce Justificative
                                </h4>

                                <motion.div
                                    whileHover={{ scale: 1.02 }}
                                    className={`relative border-3 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center 
                                        text-center transition-all cursor-pointer group min-h-[280px]
                                        ${dragActive
                                            ? 'border-blue-400 bg-blue-50/50'
                                            : formData.proof
                                                ? 'border-green-300 bg-green-50/30'
                                                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                        }`}
                                    style={{ borderWidth: '3px' }}
                                    onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                                    onDragLeave={() => setDragActive(false)}
                                    onDrop={handleFileDrop}
                                    onClick={() => document.getElementById('file-input').click()}
                                >
                                    <input
                                        type="file"
                                        id="file-input"
                                        className="hidden"
                                        onChange={handleFileSelect}
                                        accept=".pdf,.jpg,.jpeg,.png"
                                    />

                                    {formData.proof ? (
                                        <motion.div
                                            initial={{ scale: 0.8 }}
                                            animate={{ scale: 1 }}
                                            className="flex flex-col items-center gap-4"
                                        >
                                            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
                                                <Check size={36} className="text-green-600" />
                                            </div>
                                            <span className="text-base font-semibold text-green-700 truncate max-w-[220px]">
                                                {formData.proof}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); setFormData(prev => ({ ...prev, proof: null })); }}
                                                className="text-sm text-gray-400 hover:text-red-500 transition-colors px-4 py-2 rounded-lg hover:bg-red-50"
                                            >
                                                🗑️ Supprimer
                                            </button>
                                        </motion.div>
                                    ) : (
                                        <>
                                            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4 
                                                group-hover:bg-gray-200 transition-colors">
                                                <Upload size={32} className="text-gray-400 group-hover:text-gray-500" />
                                            </div>
                                            <p className="text-base text-gray-600 mb-2">
                                                <span className="font-bold" style={{ color: themeColors.primary }}>
                                                    Cliquez pour télécharger
                                                </span>
                                            </p>
                                            <p className="text-sm text-gray-400">
                                                ou glisser-déposer votre fichier
                                            </p>
                                            <div className="mt-4 flex gap-2">
                                                <span className="text-xs bg-gray-100 text-gray-500 px-3 py-1 rounded-full">PDF</span>
                                                <span className="text-xs bg-gray-100 text-gray-500 px-3 py-1 rounded-full">JPG</span>
                                                <span className="text-xs bg-gray-100 text-gray-500 px-3 py-1 rounded-full">PNG</span>
                                            </div>
                                            <p className="text-xs text-gray-400 mt-3">
                                                Maximum 5 Mo
                                            </p>
                                        </>
                                    )}
                                </motion.div>

                                {/* Reference field */}
                                <InputField
                                    label="Référence (optionnel)"
                                    name="reference"
                                    icon={Hash}
                                    placeholder="Ex: FAC-2026-001"
                                    value={formData.reference}
                                    onChange={handleChange}
                                    themeColors={themeColors}
                                />
                            </div>
                        </div>

                        {/* Form Actions */}
                        <div className="mt-12 pt-8 border-t-2 border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-6">
                            <p className="text-sm font-medium text-slate-400">
                                <span className="text-red-400 mr-1">*</span> Champs obligatoires
                            </p>
                            <div className="flex gap-4">
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    type="button"
                                    onClick={onClose}
                                    className="px-8 py-4 rounded-2xl text-[15px] font-bold text-slate-600 bg-slate-50 border border-slate-200 
                                        hover:bg-slate-100 hover:text-slate-800 transition-all"
                                >
                                    Annuler
                                </motion.button>
                                <motion.button
                                    whileHover={{ scale: 1.02, y: -2 }}
                                    whileTap={{ scale: 0.98 }}
                                    type="submit"
                                    className="px-10 py-4 rounded-2xl text-[15px] font-bold text-white shadow-xl hover:shadow-2xl transition-all flex items-center gap-2"
                                    style={{
                                        background: themeColors.gradient,
                                        boxShadow: `0 10px 25px -5px ${themeColors.primary}40`
                                    }}
                                >
                                    <Check size={20} strokeWidth={2.5} />
                                    {initialData ? 'Enregistrer les modifications' : (isEncaissement ? 'Valider la Recette' : 'Valider la Dépense')}
                                </motion.button>
                            </div>
                        </div>
                    </form>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default TransactionForm;
