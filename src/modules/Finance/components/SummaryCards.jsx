import React from 'react';
import { TrendingUp, TrendingDown, Wallet, Target, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { motion } from 'framer-motion';

const Card = ({ title, amount, icon: Icon, type, subtext, trend, delay }) => {
    // Elegant, ultra-premium color mapping
    const colorMap = {
        primary: {
            bg: 'bg-white',
            gradient: 'linear-gradient(135deg, #0f172a 0%, #334155 100%)',
            iconBg: 'bg-slate-50',
            iconColor: '#334155',
            accent: 'bg-slate-900',
            text: 'text-slate-800'
        },
        success: {
            bg: 'bg-white',
            gradient: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
            iconBg: 'bg-emerald-50',
            iconColor: '#059669',
            accent: 'bg-emerald-500',
            text: 'text-emerald-900'
        },
        warning: {
            bg: 'bg-white',
            gradient: 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)',
            iconBg: 'bg-orange-50',
            iconColor: '#ea580c',
            accent: 'bg-orange-500',
            text: 'text-orange-900'
        },
        danger: {
            bg: 'bg-white',
            gradient: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
            iconBg: 'bg-red-50',
            iconColor: '#dc2626',
            accent: 'bg-red-500',
            text: 'text-red-900'
        }
    };

    const theme = colorMap[type] || colorMap.primary;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: delay * 0.1, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="group relative"
        >
            {/* Soft backdrop shadow */}
            <div className={`absolute -inset-0.5 rounded-2xl opacity-0 group-hover:opacity-20 transition duration-500 blur-lg`} style={{ background: theme.gradient }} />

            <div className={`relative ${theme.bg} rounded-2xl p-6 shadow-sm border border-gray-100 hover:border-transparent hover:shadow-xl transition-all duration-300 overflow-hidden`}>

                {/* Elegant subtle top gradient line */}
                <div className="absolute top-0 left-0 right-0 h-[3px] opacity-80" style={{ background: theme.gradient }} />

                <div className="flex justify-between items-start mb-6">
                    <div className="space-y-1">
                        <h3 className="text-[12px] font-semibold tracking-widest text-gray-400 uppercase">{title}</h3>
                        <div className="flex items-baseline gap-1.5">
                            <motion.span
                                className={`text-3xl font-extrabold tracking-tight ${theme.text}`}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: delay * 0.1 + 0.2 }}
                            >
                                {Number(amount).toLocaleString('fr-MG')}
                            </motion.span>
                            <span className="text-sm font-medium text-gray-400">Ar</span>
                        </div>
                    </div>

                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${theme.iconBg} group-hover:scale-110 transition-transform duration-500`}>
                        <Icon size={24} style={{ color: theme.iconColor }} strokeWidth={1.5} />
                    </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-50/80">
                    <p className="text-[13px] text-gray-500 flex items-center gap-2 font-medium">
                        <span className={`w-1.5 h-1.5 rounded-full ${theme.accent}`} />
                        {subtext}
                    </p>
                    {trend !== undefined && (
                        <div className={`flex items-center gap-1 text-[13px] font-semibold px-2 py-1 rounded-md ${trend >= 0 ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50'}`}>
                            {trend >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                            {Math.abs(trend).toFixed(1)}%
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

const SummaryCards = ({ stats }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card
                title="Encaissements Réels"
                amount={stats.totalEncaissements}
                icon={TrendingUp}
                type="success"
                subtext="Recettes comptabilisées"
                delay={0}
            />
            <Card
                title="Décaissements"
                amount={stats.totalDecaissements}
                icon={TrendingDown}
                type="warning"
                subtext="Dépenses comptabilisées"
                delay={1}
            />
            <Card
                title="Solde Net"
                amount={stats.balance}
                icon={Wallet}
                type={stats.balance >= 0 ? "primary" : "danger"}
                subtext="Trésorerie disponible"
                delay={2}
            />
        </div>
    );
};

export default SummaryCards;
