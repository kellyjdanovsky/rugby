import React from 'react';
import { motion } from 'framer-motion';
import { Target, TrendingUp, Info } from 'lucide-react';

const ForecastTable = ({ data }) => {
    const grandTotal = data.reduce((acc, curr) => acc + ((Number(curr.quantity) || 1) * Number(curr.unitAmount)), 0);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-lg transition-shadow"
            style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        >
            {/* Header */}
            <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 
                            flex items-center justify-center shadow-lg shadow-emerald-500/20">
                            <Target size={20} className="text-white" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                Recettes Prévisionnelles
                            </h2>
                            <p className="text-xs text-gray-500">Estimations des revenus attendus</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-xl border border-emerald-100">
                            <TrendingUp size={14} className="text-emerald-600" />
                            <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">
                                Objectif Budget
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50/80 text-[11px] font-semibold uppercase text-gray-500 tracking-wider border-b border-gray-100">
                        <tr>
                            <th className="px-6 py-4">Type de recette</th>
                            <th className="px-6 py-4">Détail</th>
                            <th className="px-6 py-4 text-right">Quantité</th>
                            <th className="px-6 py-4 text-right">Montant Unitaire</th>
                            <th className="px-6 py-4 text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {data.map((item, index) => {
                            const total = (Number(item.quantity) || 1) * Number(item.unitAmount);
                            const percentage = grandTotal > 0 ? (total / grandTotal) * 100 : 0;

                            return (
                                <motion.tr
                                    key={item.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="group hover:bg-emerald-50/30 transition-colors"
                                >
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="w-1 h-8 rounded-full"
                                                style={{
                                                    background: `linear-gradient(to bottom, #1F8A70, #2bb58a)`,
                                                    opacity: 0.3 + (percentage / 100) * 0.7
                                                }}
                                            />
                                            <span className="font-semibold text-gray-800">{item.type}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 text-gray-600 group-hover:text-gray-800 transition-colors">
                                        {item.detail}
                                    </td>
                                    <td className="px-6 py-5 text-right">
                                        <span className="font-mono text-gray-500">
                                            {item.quantity || '–'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5 text-right">
                                        <span className="font-mono text-gray-500">
                                            {item.unitAmount ? Number(item.unitAmount).toLocaleString('fr-MG') : '–'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5 text-right">
                                        <div className="flex flex-col items-end">
                                            <span className="font-bold font-mono text-emerald-600 text-lg">
                                                {total.toLocaleString('fr-MG')}
                                            </span>
                                            <span className="text-[10px] text-gray-400 font-mono">
                                                {percentage.toFixed(1)}% du total
                                            </span>
                                        </div>
                                    </td>
                                </motion.tr>
                            );
                        })}
                    </tbody>

                    {/* Footer with Grand Total */}
                    <tfoot>
                        <tr className="bg-gradient-to-r from-emerald-50 to-teal-50 border-t-2 border-emerald-200">
                            <td colSpan="4" className="px-6 py-5 text-right">
                                <span className="text-sm font-bold text-gray-700 uppercase tracking-wider">
                                    Total Recettes Prévues
                                </span>
                            </td>
                            <td className="px-6 py-5 text-right">
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: 0.3, type: "spring" }}
                                    className="inline-flex flex-col items-end"
                                >
                                    <span className="text-2xl font-bold font-mono text-emerald-600">
                                        {grandTotal.toLocaleString('fr-MG')}
                                    </span>
                                    <span className="text-xs text-emerald-500 font-medium">Ariary</span>
                                </motion.div>
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            {/* Info Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                <p className="text-xs text-gray-500 flex items-center gap-2">
                    <Info size={12} className="text-gray-400" />
                    Les montants prévisionnels sont indicatifs et peuvent varier selon la réalisation des objectifs.
                </p>
            </div>
        </motion.div>
    );
};

export default ForecastTable;
