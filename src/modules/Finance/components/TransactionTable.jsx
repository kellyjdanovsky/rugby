import React, { useState, useMemo } from 'react';
import { Search, ChevronLeft, ChevronRight, Edit2, Trash2, Filter, Download as DownloadIcon, Paperclip, CheckCircle, AlertCircle, Clock, ArrowUpDown, ChevronDown, Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TransactionTable = ({
    title,
    data,
    type, // 'encaissement' | 'decaissement' | 'mixed'
    onAdd,
    onEdit,
    onDelete
}) => {
    const isEncaissement = type === 'encaissement';
    const isMixed = type === 'mixed';
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
    const [currentPage, setCurrentPage] = useState(1);
    const [showFilters, setShowFilters] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState('all');
    const itemsPerPage = 10;

    // Premium Corporate Palette
    const colors = {
        primary: '#0F2A44',
        primaryLight: '#1a3a5c',
        success: '#1F8A70',
        successLight: '#e0f5f0',
        warning: '#F4A261',
        warningLight: '#fff7ed',
        danger: '#C44536',
        dangerLight: '#fef2f2',
        text: '#2E3440',
        textMuted: '#64748B',
        bg: '#F9FAFB',
        white: '#FFFFFF',
        border: '#E5E7EB',
        borderLight: '#F3F4F6'
    };

    // Filter & Sort
    const filteredData = useMemo(() => {
        let items = [...data];
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            items = items.filter(item =>
                item.motif?.toLowerCase().includes(lowerTerm) ||
                (item.beneficiary || '').toLowerCase().includes(lowerTerm) ||
                (item.type || '').toLowerCase().includes(lowerTerm) ||
                (item.reference || '').toLowerCase().includes(lowerTerm)
            );
        }
        if (selectedStatus !== 'all') {
            items = items.filter(item =>
                selectedStatus === 'validated' ? (item.status === 'Validé' || !item.status) : item.status === 'En attente'
            );
        }
        items.sort((a, b) => {
            if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
            if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
        return items;
    }, [data, searchTerm, sortConfig, selectedStatus]);

    // Pagination Logic
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
        setSortConfig({ key, direction });
    };

    const StatusBadge = ({ status }) => {
        const isValide = status === 'Validé' || !status;
        return (
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wide transition-all uppercase
                ${isValide
                    ? 'bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20 shadow-sm'
                    : 'bg-orange-500/10 text-orange-700 ring-1 ring-orange-500/20 shadow-sm'
                }`}
            >
                {isValide ? <CheckCircle size={12} strokeWidth={2.5} /> : <Clock size={12} strokeWidth={2.5} />}
                {isValide ? 'Validé' : 'En attente'}
            </span>
        );
    };

    const SortableHeader = ({ label, sortKey, align = 'left' }) => (
        <th
            onClick={() => handleSort(sortKey)}
            className={`px-4 py-4 cursor-pointer hover:bg-gray-100/80 transition-colors group ${align === 'right' ? 'text-right' : ''}`}
        >
            <div className={`flex items-center gap-1.5 ${align === 'right' ? 'justify-end' : ''}`}>
                <span>{label}</span>
                <ArrowUpDown size={12} className={`opacity-0 group-hover:opacity-60 transition-opacity ${sortConfig.key === sortKey ? 'opacity-100 text-primary' : ''}`} />
            </div>
        </th>
    );

    const totalAmount = filteredData.reduce((acc, curr) => acc + Number(curr.amount), 0);

    // Get row type for mixed mode
    const getRowType = (item) => {
        if (isMixed) {
            return item.type || item.linkedRevenue ? 'encaissement' : 'decaissement';
        }
        return type;
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col h-full bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100"
            style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        >

            {/* Enhanced Toolbar */}
            <div className="p-5 border-b border-slate-100 bg-white">
                <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4">
                    {/* Title Section */}
                    <div className="flex items-center gap-4">
                        <h2 className="text-xl font-extrabold tracking-tight" style={{ color: colors.primary }}>
                            {title}
                        </h2>
                        <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200/60 shadow-sm">
                            {filteredData.length} opérations
                        </span>
                    </div>

                    {/* Actions Section */}
                    <div className="flex items-center gap-2">
                        {/* Search Input */}
                        <div className="relative flex-1 lg:w-72">
                            <input
                                type="text"
                                placeholder="Rechercher une transaction..."
                                value={searchTerm}
                                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                                className="w-full pl-10 pr-4 py-2.5 text-[13px] font-medium bg-slate-50 border border-slate-200 rounded-xl 
                                    focus:outline-none focus:ring-4 focus:ring-slate-100 focus:border-slate-300 focus:bg-white
                                    transition-all placeholder:text-slate-400 shadow-sm"
                            />
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            {searchTerm && (
                                <button
                                    onClick={() => setSearchTerm('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-gray-100"
                                >
                                    <X size={14} className="text-gray-400" />
                                </button>
                            )}
                        </div>

                        {/* Filter Button */}
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setShowFilters(!showFilters)}
                            className={`p-2.5 rounded-xl border transition-all flex items-center gap-2 shadow-sm
                                ${showFilters
                                    ? 'bg-blue-50 border-blue-200 text-blue-700'
                                    : 'border-slate-200 text-slate-600 bg-white hover:bg-slate-50'
                                }`}
                        >
                            <Filter size={18} strokeWidth={2} />
                        </motion.button>

                        {/* Add Button */}
                        <motion.button
                            whileHover={{ scale: 1.02, y: -1 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={onAdd}
                            className="flex items-center gap-2 px-5 py-2.5 text-white rounded-xl font-bold text-[13px] shadow-[0_4px_12px_rgba(15,42,68,0.2)]
                                hover:shadow-[0_6px_16px_rgba(15,42,68,0.3)] transition-all uppercase tracking-wider group"
                            style={{
                                background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryLight} 100%)`
                            }}
                        >
                            <Plus size={16} strokeWidth={2.5} className="group-hover:rotate-90 transition-transform duration-300" />
                            <span>Nouvelle</span>
                        </motion.button>
                    </div>
                </div>

                {/* Filter Panel */}
                <AnimatePresence>
                    {showFilters && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                        >
                            <div className="pt-4 mt-4 border-t border-gray-100 flex items-center gap-4">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Filtrer par statut:</span>
                                <div className="flex gap-2">
                                    {[
                                        { id: 'all', label: 'Tous' },
                                        { id: 'validated', label: 'Validés' },
                                        { id: 'pending', label: 'En attente' }
                                    ].map(filter => (
                                        <button
                                            key={filter.id}
                                            onClick={() => { setSelectedStatus(filter.id); setCurrentPage(1); }}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                                                ${selectedStatus === filter.id
                                                    ? 'bg-blue-900 text-white shadow-sm'
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                }`}
                                        >
                                            {filter.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Data Table */}
            <div className="flex-1 overflow-auto custom-scrollbar">
                <table className="w-full text-left border-collapse whitespace-nowrap lg:whitespace-normal">
                    <thead className="bg-slate-50/80 sticky top-0 z-20 text-[11px] font-bold uppercase text-slate-500 tracking-wider border-b border-slate-200 backdrop-blur-md">
                        <tr>
                            <SortableHeader label="Référence" sortKey="reference" />
                            <SortableHeader label="Date" sortKey="date" />
                            <th className="px-4 py-4">Tiers / Bénéficiaire</th>
                            <th className="px-4 py-4">Libellé</th>
                            <th className="px-4 py-4 text-center">Mode de paiement</th>
                            <th className="px-4 py-4 text-center">Pièce justif.</th>
                            <th className="px-4 py-4 text-center">Statut</th>
                            <SortableHeader label="Montant" sortKey="amount" align="right" />
                            <th className="px-4 py-4 text-right w-24">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100/50 text-sm">
                        <AnimatePresence mode="popLayout">
                            {paginatedData.map((item, index) => {
                                const rowType = getRowType(item);
                                const isIncome = rowType === 'encaissement';

                                return (
                                    <motion.tr
                                        key={item.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        transition={{ duration: 0.2, delay: index * 0.02 }}
                                        className={`group transition-all duration-200 bg-white hover:bg-slate-50 relative z-0
                                            border-l-4 border-l-transparent hover:border-l-[${isIncome ? colors.success : colors.danger}]
                                            shadow-[0_1px_0_0_rgba(243,244,246,1)] hover:shadow-md hover:z-10`}
                                    >
                                        <td className="px-4 py-4">
                                            <span className="font-mono text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded">
                                                {item.reference || `TRX-${1000 + index}`}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-gray-700 font-medium">
                                            {new Date(item.date).toLocaleDateString('fr-FR', {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric'
                                            })}
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className="font-medium text-gray-800">
                                                {isIncome ? (item.type || 'Client Divers') : (item.beneficiary || 'Non spécifié')}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-gray-600 max-w-[200px]">
                                            <span className="block truncate" title={item.motif}>
                                                {item.motif}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-center">
                                            <span className="inline-flex px-2.5 py-1 rounded-md bg-gray-100 text-xs font-medium text-gray-600">
                                                {item.method}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-center">
                                            {item.receipt || item.proof ? (
                                                <motion.div
                                                    whileHover={{ scale: 1.2 }}
                                                    className="inline-flex p-1.5 rounded-full bg-blue-50 cursor-pointer"
                                                >
                                                    <Paperclip size={14} className="text-blue-600" />
                                                </motion.div>
                                            ) : (
                                                <span className="text-gray-300">—</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-4 text-center">
                                            <StatusBadge status={item.status} />
                                        </td>
                                        <td className="px-4 py-4 text-right">
                                            <span
                                                className="font-mono font-bold text-sm"
                                                style={{ color: isIncome ? colors.success : colors.danger }}
                                            >
                                                {isIncome ? '+' : '−'} {Number(item.amount).toLocaleString('fr-MG')}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <motion.button
                                                    whileHover={{ scale: 1.1 }}
                                                    whileTap={{ scale: 0.9 }}
                                                    onClick={() => onEdit(item)}
                                                    className="p-2 rounded-lg hover:bg-blue-100 text-gray-500 hover:text-blue-700 transition-colors"
                                                >
                                                    <Edit2 size={15} />
                                                </motion.button>
                                                <motion.button
                                                    whileHover={{ scale: 1.1 }}
                                                    whileTap={{ scale: 0.9 }}
                                                    onClick={() => onDelete(item.id)}
                                                    className="p-2 rounded-lg hover:bg-red-100 text-gray-500 hover:text-red-600 transition-colors"
                                                >
                                                    <Trash2 size={15} />
                                                </motion.button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                );
                            })}
                        </AnimatePresence>
                    </tbody>

                    {/* Footer with Total */}
                    <tfoot className="bg-slate-50/80 font-extrabold border-t-[3px] border-slate-200">
                        <tr>
                            <td colSpan="7" className="px-4 py-5 text-right text-slate-500 uppercase text-[11px] tracking-widest">
                                Total de la période
                            </td>
                            <td
                                className="px-4 py-5 text-right font-mono text-xl tracking-tight"
                                style={{ color: isEncaissement || isMixed ? colors.primary : colors.danger }}
                            >
                                {totalAmount.toLocaleString('fr-MG')} <span className="text-sm font-medium text-slate-400 ml-1">Ar</span>
                            </td>
                            <td></td>
                        </tr>
                    </tfoot>
                </table>

                {/* Empty State */}
                {data.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center justify-center py-24 bg-gradient-to-b from-slate-50/50 to-white relative overflow-hidden"
                    >
                        {/* Decorative background blur */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />

                        <div className="relative mb-8 group">
                            <div className="absolute inset-0 bg-blue-200/50 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500 opacity-50" />
                            <div className="w-24 h-24 bg-gradient-to-tr from-white to-slate-50 border border-slate-100 rounded-3xl rotate-12 flex items-center justify-center shadow-xl relative z-10 transition-transform duration-500 group-hover:rotate-[15deg] group-hover:scale-105">
                                <div className="-rotate-12 bg-white p-4 rounded-2xl shadow-sm border border-slate-50">
                                    <ArrowUpDown size={32} className={type === 'encaissement' || (isMixed && type === 'mixed') ? 'text-emerald-500' : 'text-orange-500'} strokeWidth={1.5} />
                                </div>
                            </div>
                            <div className="absolute -bottom-3 -right-3 bg-white p-2.5 rounded-xl shadow-lg border border-slate-100 z-20 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1">
                                <Search size={18} className="text-blue-500" strokeWidth={2.5} />
                            </div>
                        </div>

                        <h3 className="text-lg font-extrabold text-slate-800 mb-2 relative z-10 tracking-tight">
                            {searchTerm ? "Aucun résultat trouvé" : "Journal vide"}
                        </h3>
                        <p className="text-sm text-slate-500 max-w-[280px] text-center mb-8 relative z-10 leading-relaxed">
                            {searchTerm
                                ? "Essayez de modifier vos critères de recherche pour trouver l'opération souhaitée."
                                : `Aucune opération enregistrée dans le journal des ${isEncaissement ? 'encaissements' : 'décaissements'}.`}
                        </p>

                        {!searchTerm && onAdd && (
                            <motion.button
                                whileHover={{ scale: 1.02, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={onAdd}
                                className="relative z-10 px-6 py-3 text-white rounded-xl font-semibold text-sm shadow-xl shadow-slate-200 hover:shadow-2xl hover:shadow-slate-300 transition-all flex items-center gap-2"
                                style={{
                                    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryLight} 100%)`
                                }}
                            >
                                <Plus size={18} strokeWidth={2.5} />
                                Nouvelle Opération
                            </motion.button>
                        )}
                    </motion.div>
                )}
            </div>

            {/* Enhanced Pagination */}
            {totalPages > 1 && (
                <div className="px-4 py-3 border-t border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <p className="text-xs text-gray-500">
                        Affichage <span className="font-semibold">{(currentPage - 1) * itemsPerPage + 1}</span> à{' '}
                        <span className="font-semibold">{Math.min(currentPage * itemsPerPage, filteredData.length)}</span>{' '}
                        sur <span className="font-semibold">{filteredData.length}</span> entrées
                    </p>
                    <div className="flex items-center gap-2">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="p-2 rounded-lg border border-gray-200 hover:bg-white hover:shadow-sm 
                                disabled:opacity-30 disabled:cursor-not-allowed transition-all text-gray-600"
                        >
                            <ChevronLeft size={16} />
                        </motion.button>

                        <div className="flex gap-1">
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                let pageNum;
                                if (totalPages <= 5) pageNum = i + 1;
                                else if (currentPage <= 3) pageNum = i + 1;
                                else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                                else pageNum = currentPage - 2 + i;

                                return (
                                    <button
                                        key={pageNum}
                                        onClick={() => setCurrentPage(pageNum)}
                                        className={`w-8 h-8 rounded-lg text-xs font-medium transition-all
                                            ${currentPage === pageNum
                                                ? 'bg-blue-900 text-white shadow-sm'
                                                : 'hover:bg-gray-100 text-gray-600'
                                            }`}
                                    >
                                        {pageNum}
                                    </button>
                                );
                            })}
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 rounded-lg border border-gray-200 hover:bg-white hover:shadow-sm 
                                disabled:opacity-30 disabled:cursor-not-allowed transition-all text-gray-600"
                        >
                            <ChevronRight size={16} />
                        </motion.button>
                    </div>
                </div>
            )}
        </motion.div>
    );
};

export default TransactionTable;
