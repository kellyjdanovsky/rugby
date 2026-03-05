import React, { useState } from 'react';
import { useFinance } from './hooks/useFinance';
import SummaryCards from './components/SummaryCards';
import TransactionTable from './components/TransactionTable';
import TransactionForm from './components/TransactionForm';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { motion, AnimatePresence } from 'framer-motion';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, BarChart, Bar, Legend, Cell, PieChart, Pie
} from 'recharts';
import {
    LayoutDashboard, Wallet, TrendingDown, FileText, Settings,
    LogOut, ChevronRight, Download, Plus, FileSpreadsheet,
    FileType, Calendar, Building2, TrendingUp, PieChart as PieChartIcon,
    ArrowRight, ExternalLink
} from 'lucide-react';

const Finance = () => {
    const {
        encaissements,
        decaissements,
        addEncaissement,
        updateEncaissement,
        deleteEncaissement,
        addDecaissement,
        updateDecaissement,
        deleteDecaissement,
        stats
    } = useFinance();

    const [activeView, setActiveView] = useState('dashboard');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formType, setFormType] = useState('encaissement');
    const [editingItem, setEditingItem] = useState(null);

    // Premium color palette
    const colors = {
        primary: '#0F2A44',
        primaryLight: '#1a3a5c',
        secondary: '#1F8A70',
        warning: '#F4A261',
        danger: '#C44536'
    };

    // --- Actions ---
    const handleOpenForm = (type, item = null) => {
        setFormType(type);
        setEditingItem(item);
        setIsFormOpen(true);
    };

    const handleFormSubmit = (data) => {
        const action = formType === 'encaissement'
            ? (editingItem ? updateEncaissement : addEncaissement)
            : (editingItem ? updateDecaissement : addDecaissement);
        action(editingItem ? editingItem.id : data, editingItem ? data : undefined);
        setIsFormOpen(false);
        setEditingItem(null);
    };

    const handleDelete = (type, id) => {
        if (window.confirm('Confirmer la suppression ? Cette action est irréversible.')) {
            type === 'encaissement' ? deleteEncaissement(id) : deleteDecaissement(id);
        }
    };

    // --- Exports ---
    const exportToExcel = () => {
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(encaissements), "Encaissements");
        XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(decaissements), "Decaissements");
        XLSX.writeFile(wb, "Grand_Livre_Comptable_2026.xlsx");
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.setFillColor(15, 42, 68);
        doc.rect(0, 0, 210, 40, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.text("RAPPORT FINANCIER OFFICIEL", 105, 20, { align: 'center' });
        doc.setFontSize(10);
        doc.text("Trophée des Quartiers 2026 - Association Rugby Club", 105, 30, { align: 'center' });

        doc.setTextColor(46, 52, 64);
        doc.setFontSize(14);
        doc.text("Synthèse de Trésorerie", 14, 50);

        autoTable(doc, {
            startY: 55,
            head: [['Période', 'Total Recettes', 'Total Dépenses', 'Solde Net']],
            body: [['Exercice 2026', `${stats.totalEncaissements.toLocaleString()} Ar`, `${stats.totalDecaissements.toLocaleString()} Ar`, `${stats.balance.toLocaleString()} Ar`]],
            theme: 'grid',
            headStyles: { fillColor: [31, 138, 112] },
            styles: { fontSize: 10, cellPadding: 5 }
        });

        doc.save("Rapport_Financier_Officiel.pdf");
    };

    // --- Charts Data ---
    const chartData = [
        ...encaissements.map(e => ({ date: e.date, amount: Number(e.amount), type: 'Entrée' })),
        ...decaissements.map(d => ({ date: d.date, amount: Number(d.amount), type: 'Sortie' }))
    ].sort((a, b) => new Date(a.date) - new Date(b.date));

    const monthlyData = chartData.reduce((acc, curr) => {
        const month = new Date(curr.date).toLocaleDateString('fr-FR', { month: 'short' });
        if (!acc[month]) acc[month] = { name: month, Entrée: 0, Sortie: 0 };
        acc[month][curr.type] += curr.amount;
        return acc;
    }, {});
    const barChartData = Object.values(monthlyData);

    const expenseCategories = decaissements.reduce((acc, curr) => {
        const cat = curr.motif?.split(' ')[0] || 'Autre';
        acc[cat] = (acc[cat] || 0) + Number(curr.amount);
        return acc;
    }, {});
    const pieChartData = Object.keys(expenseCategories).map(key => ({ name: key, value: expenseCategories[key] }));
    const COLORS = ['#0F2A44', '#1F8A70', '#F4A261', '#C44536', '#6366f1', '#8b5cf6'];

    // Navigation items
    const navItems = [
        { id: 'dashboard', label: 'Tableau de Bord', icon: LayoutDashboard },
        { id: 'encaissements', label: 'Encaissements', icon: Wallet },
        { id: 'decaissements', label: 'Décaissements', icon: TrendingDown },
        { id: 'reports', label: 'Rapports', icon: FileText },
    ];

    // Custom Tooltip for charts
    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white/95 backdrop-blur-sm px-4 py-3 rounded-xl shadow-xl border border-gray-100">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{label}</p>
                    {payload.map((entry, index) => (
                        <p key={index} className="text-sm font-bold" style={{ color: entry.color }}>
                            {entry.name}: {Number(entry.value).toLocaleString('fr-MG')} Ar
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    return (
        <div
            className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50"
            style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        >

            {/* --- Main Content (Full Width) --- */}
            <main className="p-6 max-w-7xl mx-auto">

                {/* Header with Navigation Tabs */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                <Building2 size={24} className="text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-800">
                                    FINANCE<span className="text-emerald-500">PRO</span>
                                </h1>
                                <p className="text-xs text-gray-500">Gestion Comptable</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="bg-white rounded-xl px-4 py-2 shadow-sm border border-gray-100">
                                <p className="text-xs text-gray-500">Solde actuel</p>
                                <p className={`text-lg font-bold font-mono ${stats.balance >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                    {stats.balance.toLocaleString('fr-MG')} Ar
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex gap-2 bg-white p-1.5 rounded-xl shadow-sm border border-gray-100">
                        {navItems.map(item => (
                            <motion.button
                                key={item.id}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setActiveView(item.id)}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                                    ${activeView === item.id
                                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20'
                                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                                    }`}
                            >
                                <item.icon size={16} />
                                <span>{item.label}</span>
                            </motion.button>
                        ))}
                    </div>
                </div>

                {/* Header */}
                <header className="flex flex-col lg:flex-row lg:justify-between lg:items-end mb-8 gap-4">
                    <div>
                        <motion.h2
                            key={activeView}
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-2xl font-bold text-gray-800"
                        >
                            {activeView === 'dashboard' && '📊 Tableau de Bord Financier'}
                            {activeView === 'encaissements' && '💰 Gestion des Encaissements'}
                            {activeView === 'decaissements' && '📤 Gestion des Décaissements'}
                            {activeView === 'reports' && '📑 Rapports & Exports'}
                        </motion.h2>
                        <p className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                            <Calendar size={14} />
                            {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                    </div>
                    <div className="flex gap-3">
                        {(activeView === 'encaissements' || activeView === 'decaissements' || activeView === 'dashboard') && (
                            <motion.button
                                whileHover={{ scale: 1.02, boxShadow: '0 10px 40px -10px rgba(15, 42, 68, 0.3)' }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => handleOpenForm(activeView === 'decaissements' ? 'decaissement' : 'encaissement')}
                                className="flex items-center gap-2 px-5 py-3 text-white rounded-xl font-semibold text-sm shadow-lg transition-all"
                                style={{
                                    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryLight} 100%)`
                                }}
                            >
                                <Plus size={18} />
                                Nouvelle Opération
                            </motion.button>
                        )}
                    </div>
                </header>

                {/* Content Switching */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeView}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    >
                        {/* Dashboard View */}
                        {activeView === 'dashboard' && (
                            <div className="space-y-8">
                                <SummaryCards stats={stats} />

                                {/* Charts Grid */}
                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                                    {/* Monthly Bar Chart */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 }}
                                        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-shadow"
                                    >
                                        <div className="flex items-center justify-between mb-6">
                                            <div>
                                                <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                                                    <TrendingUp size={16} className="text-emerald-500" />
                                                    Flux Mensuels
                                                </h3>
                                                <p className="text-xs text-gray-500 mt-0.5">Recettes vs Dépenses</p>
                                            </div>
                                            <div className="flex gap-3">
                                                <div className="flex items-center gap-1.5">
                                                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                                                    <span className="text-xs text-gray-500">Entrées</span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <div className="w-3 h-3 rounded-full bg-orange-400" />
                                                    <span className="text-xs text-gray-500">Sorties</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="h-72" style={{ minWidth: 0, minHeight: 288 }}>
                                            <ResponsiveContainer width="100%" height={288}>
                                                <BarChart data={barChartData} barCategoryGap="20%">
                                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                                    <XAxis
                                                        dataKey="name"
                                                        axisLine={false}
                                                        tickLine={false}
                                                        tick={{ fontSize: 12, fill: '#64748B' }}
                                                    />
                                                    <YAxis
                                                        axisLine={false}
                                                        tickLine={false}
                                                        tick={{ fontSize: 12, fill: '#64748B' }}
                                                        tickFormatter={(v) => `${v / 1000}k`}
                                                    />
                                                    <Tooltip content={<CustomTooltip />} />
                                                    <Bar dataKey="Entrée" fill="#1F8A70" radius={[6, 6, 0, 0]} />
                                                    <Bar dataKey="Sortie" fill="#F4A261" radius={[6, 6, 0, 0]} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </motion.div>

                                    {/* Pie Chart */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3 }}
                                        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-shadow"
                                    >
                                        <div className="flex items-center justify-between mb-6">
                                            <div>
                                                <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                                                    <PieChartIcon size={16} className="text-blue-500" />
                                                    Répartition des Dépenses
                                                </h3>
                                                <p className="text-xs text-gray-500 mt-0.5">Par catégorie</p>
                                            </div>
                                        </div>
                                        <div className="h-72 flex items-center justify-center" style={{ minWidth: 0, minHeight: 288 }}>
                                            {pieChartData.length > 0 ? (
                                                <ResponsiveContainer width="100%" height={288}>
                                                    <PieChart>
                                                        <Pie
                                                            data={pieChartData}
                                                            cx="50%"
                                                            cy="50%"
                                                            innerRadius={70}
                                                            outerRadius={100}
                                                            paddingAngle={4}
                                                            dataKey="value"
                                                            stroke="none"
                                                        >
                                                            {pieChartData.map((entry, index) => (
                                                                <Cell
                                                                    key={`cell-${index}`}
                                                                    fill={COLORS[index % COLORS.length]}
                                                                />
                                                            ))}
                                                        </Pie>
                                                        <Tooltip content={<CustomTooltip />} />
                                                        <Legend
                                                            verticalAlign="middle"
                                                            align="right"
                                                            layout="vertical"
                                                            iconType="circle"
                                                            wrapperStyle={{ fontSize: '12px' }}
                                                        />
                                                    </PieChart>
                                                </ResponsiveContainer>
                                            ) : (
                                                <div className="text-center">
                                                    <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
                                                        <PieChartIcon size={24} className="text-gray-300" />
                                                    </div>
                                                    <p className="text-sm text-gray-400">Aucune donnée disponible</p>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                </div>

                                {/* Recent Activity */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.4 }}
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                                            <FileText size={16} className="text-violet-500" />
                                            Dernières Écritures
                                        </h3>
                                        <button
                                            onClick={() => setActiveView('encaissements')}
                                            className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 group"
                                        >
                                            Voir tout
                                            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                    <div className="h-[400px]">
                                        <TransactionTable
                                            title="Journal des Opérations"
                                            data={[...encaissements, ...decaissements].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 20)}
                                            type="mixed"
                                            onAdd={() => handleOpenForm('encaissement')}
                                            onEdit={(item) => handleOpenForm(item.type || item.linkedRevenue ? 'encaissement' : 'decaissement', item)}
                                            onDelete={(id) => handleDelete('encaissement', id)}
                                        />
                                    </div>
                                </motion.div>
                            </div>
                        )}

                        {/* Encaissements / Decaissements View */}
                        {(activeView === 'encaissements' || activeView === 'decaissements') && (
                            <div className="h-[calc(100vh-180px)]">
                                <TransactionTable
                                    title={activeView === 'encaissements' ? "Journal des Encaissements" : "Journal des Décaissements"}
                                    data={activeView === 'encaissements' ? encaissements : decaissements}
                                    type={activeView === 'encaissements' ? "encaissement" : "decaissement"}
                                    onAdd={() => handleOpenForm(activeView === 'encaissements' ? 'encaissement' : 'decaissement')}
                                    onEdit={(item) => handleOpenForm(activeView === 'encaissements' ? 'encaissement' : 'decaissement', item)}
                                    onDelete={(id) => handleDelete(activeView === 'encaissements' ? 'encaissement' : 'decaissement', id)}
                                />
                            </div>
                        )}

                        {/* Reports View */}
                        {activeView === 'reports' && (
                            <div className="space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                                    {/* Excel Export Card */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 }}
                                        whileHover={{ y: -5, boxShadow: '0 20px 40px -15px rgba(0,0,0,0.1)' }}
                                        onClick={exportToExcel}
                                        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 cursor-pointer group"
                                    >
                                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-100 
                                            flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                                            <FileSpreadsheet className="text-emerald-600" size={26} />
                                        </div>
                                        <h3 className="font-bold text-gray-800 text-lg mb-2 flex items-center gap-2">
                                            Grand Livre Excel
                                            <ExternalLink size={14} className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </h3>
                                        <p className="text-sm text-gray-500 leading-relaxed">
                                            Export complet de toutes les transactions au format .xlsx pour analyse détaillée.
                                        </p>
                                        <div className="mt-4 pt-4 border-t border-gray-100">
                                            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
                                                Compatible Excel & Google Sheets
                                            </span>
                                        </div>
                                    </motion.div>

                                    {/* PDF Export Card */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 }}
                                        whileHover={{ y: -5, boxShadow: '0 20px 40px -15px rgba(0,0,0,0.1)' }}
                                        onClick={exportToPDF}
                                        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 cursor-pointer group"
                                    >
                                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-50 to-orange-100 
                                            flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                                            <FileType className="text-red-600" size={26} />
                                        </div>
                                        <h3 className="font-bold text-gray-800 text-lg mb-2 flex items-center gap-2">
                                            Rapport PDF Officiel
                                            <ExternalLink size={14} className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </h3>
                                        <p className="text-sm text-gray-500 leading-relaxed">
                                            Document formaté avec en-tête officiel, synthèse des soldes et tableaux récapitulatifs.
                                        </p>
                                        <div className="mt-4 pt-4 border-t border-gray-100">
                                            <span className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-1.5 rounded-full">
                                                Prêt à imprimer
                                            </span>
                                        </div>
                                    </motion.div>

                                    {/* Summary Card */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3 }}
                                        className="bg-gradient-to-br from-[#0F2A44] to-[#1a3a5c] p-6 rounded-2xl shadow-lg text-white"
                                    >
                                        <h3 className="font-bold text-lg mb-4">Résumé de l'exercice</h3>

                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center py-2 border-b border-white/10">
                                                <span className="text-sm text-gray-300">Total Recettes</span>
                                                <span className="font-bold font-mono text-emerald-400">
                                                    +{stats.totalEncaissements.toLocaleString('fr-MG')} Ar
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center py-2 border-b border-white/10">
                                                <span className="text-sm text-gray-300">Total Dépenses</span>
                                                <span className="font-bold font-mono text-orange-400">
                                                    -{stats.totalDecaissements.toLocaleString('fr-MG')} Ar
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center py-2">
                                                <span className="text-sm font-semibold text-white">Solde Net</span>
                                                <span className={`font-bold font-mono text-lg ${stats.balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                                    {stats.balance.toLocaleString('fr-MG')} Ar
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-6 p-3 bg-white/10 rounded-xl">
                                            <p className="text-xs text-gray-300">
                                                📅 Dernière mise à jour : {new Date().toLocaleDateString('fr-FR')}
                                            </p>
                                        </div>
                                    </motion.div>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </main>

            {/* Form Modal */}
            <AnimatePresence>
                {isFormOpen && (
                    <TransactionForm
                        type={formType}
                        initialData={editingItem}
                        onClose={() => setIsFormOpen(false)}
                        onSubmit={handleFormSubmit}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default Finance;
