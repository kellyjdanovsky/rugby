import { useState, useEffect, useMemo } from 'react';
import storage from '../../../services/storage';

const INITIAL_ENCAISSEMENTS = [
    { id: '001', date: '2026-05-10', motif: 'Inscription Équipe A', type: 'Inscription équipes', method: 'Virement', amount: 600000, reference: 'VR-1258', receipt: 'reçu_A.pdf', responsible: 'Trésorier', observation: 'Payé' },
    { id: '002', date: '2026-05-12', motif: 'Sponsor Local X', type: 'Sponsoring', method: 'Mobile Money', amount: 1200000, reference: 'MM-7789', receipt: 'sponsorX.jpg', responsible: 'Président', observation: 'OK' },
    { id: '003', date: '2026-05-15', motif: 'Billetterie Jour J', type: 'Billetterie', method: 'Espèces', amount: 750000, reference: 'CASH-J1', receipt: 'photo_cash.jpg', responsible: 'Caissier', observation: 'Jour J' },
];

const INITIAL_DECAISSEMENTS = [
    { id: '001', date: '2026-05-13', motif: 'Location terrain', beneficiary: 'Commune', method: 'Virement', amount: 900000, proof: 'facture.pdf', authorizedBy: 'Président', observation: 'OK' },
    { id: '002', date: '2026-05-15', motif: 'Arbitrage', beneficiary: 'Arbitres', method: 'Espèces', amount: 600000, proof: 'reçu_arbitres.jpg', authorizedBy: 'Trésorier', observation: 'Jour J' },
    { id: '003', date: '2026-05-15', motif: 'Achat boissons', beneficiary: 'Fournisseur', method: 'Mobile Money', amount: 450000, proof: 'reçu_shop.jpg', authorizedBy: 'Logisticien', observation: 'Buvette' },
];

const INITIAL_FORECASTS = [
    { id: '1', type: 'Inscription équipes', detail: '12 équipes', quantity: 12, unitAmount: 600000 },
    { id: '2', type: 'Sponsoring', detail: 'Partenaires', quantity: 1, unitAmount: 4000000 },
    { id: '3', type: 'Billetterie', detail: 'Public', quantity: 400, unitAmount: 5000 },
    { id: '4', type: 'Buvette', detail: 'Ventes', quantity: 1, unitAmount: 1500000 },
];

export const useFinance = () => {
    // Load from synchronized storage or use initial data
    const [encaissements, setEncaissements] = useState(() => {
        return storage.get('finance_encaissements', INITIAL_ENCAISSEMENTS);
    });

    const [decaissements, setDecaissements] = useState(() => {
        return storage.get('finance_decaissements', INITIAL_DECAISSEMENTS);
    });

    const [forecasts, setForecasts] = useState(() => {
        return storage.get('finance_forecasts', INITIAL_FORECASTS);
    });

    // Save to synchronized storage when data changes
    useEffect(() => {
        storage.set('finance_encaissements', encaissements);
    }, [encaissements]);

    useEffect(() => {
        storage.set('finance_decaissements', decaissements);
    }, [decaissements]);

    useEffect(() => {
        storage.set('finance_forecasts', forecasts);
    }, [forecasts]);

    // Subscribe to storage changes from other tabs/browsers
    useEffect(() => {
        const unsubscribe = storage.subscribe(() => {
            const newEncaissements = storage.get('finance_encaissements', INITIAL_ENCAISSEMENTS);
            const newDecaissements = storage.get('finance_decaissements', INITIAL_DECAISSEMENTS);
            const newForecasts = storage.get('finance_forecasts', INITIAL_FORECASTS);

            setEncaissements(newEncaissements);
            setDecaissements(newDecaissements);
            setForecasts(newForecasts);
        });
        return unsubscribe;
    }, []);

    const addEncaissement = (item) => {
        setEncaissements(prev => [...prev, { ...item, id: Date.now().toString() }]);
    };

    const updateEncaissement = (id, updatedItem) => {
        setEncaissements(prev => prev.map(item => item.id === id ? { ...updatedItem, id } : item));
    };

    const deleteEncaissement = (id) => {
        setEncaissements(prev => prev.filter(item => item.id !== id));
    };

    const addDecaissement = (item) => {
        setDecaissements(prev => [...prev, { ...item, id: Date.now().toString() }]);
    };

    const updateDecaissement = (id, updatedItem) => {
        setDecaissements(prev => prev.map(item => item.id === id ? { ...updatedItem, id } : item));
    };

    const deleteDecaissement = (id) => {
        setDecaissements(prev => prev.filter(item => item.id !== id));
    };

    const addForecast = (item) => {
        setForecasts(prev => [...prev, { ...item, id: Date.now().toString() }]);
    };

    const stats = useMemo(() => {
        const totalEncaissements = encaissements.reduce((acc, curr) => acc + Number(curr.amount), 0);
        const totalDecaissements = decaissements.reduce((acc, curr) => acc + Number(curr.amount), 0);
        const totalForecast = forecasts.reduce((acc, curr) => acc + (Number(curr.quantity || 1) * Number(curr.unitAmount || 0)), 0);
        const balance = totalEncaissements - totalDecaissements;

        return {
            totalEncaissements,
            totalDecaissements,
            totalForecast,
            balance
        };
    }, [encaissements, decaissements, forecasts]);

    return {
        encaissements,
        decaissements,
        forecasts,
        addEncaissement,
        updateEncaissement,
        deleteEncaissement,
        addDecaissement,
        updateDecaissement,
        deleteDecaissement,
        addForecast,
        stats
    };
};
