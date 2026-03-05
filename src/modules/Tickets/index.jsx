import React, { useState, useEffect } from 'react';
import { Printer, Ticket, Users } from 'lucide-react';
import TicketDesign from './components/TicketDesign';
import FaveurDesign from './components/FaveurDesign';
import { generateTickets, generateFaveurs } from './utils/ticketGenerator';
import storage from '../../services/storage';

const Tickets = () => {
    const [activeTab, setActiveTab] = useState('standard'); // 'standard' or 'faveur'
    const [startNumber, setStartNumber] = useState(1);
    const [quantity, setQuantity] = useState(200);
    const [price, setPrice] = useState(1000);
    const [teams, setTeams] = useState([]);
    const [matchDate, setMatchDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedClubIds, setSelectedClubIds] = useState([]);

    useEffect(() => {
        const loadedTeams = storage.getTeams();
        setTeams(loadedTeams);
    }, []);

    // Derived values
    const endNumber = startNumber + quantity - 1;

    const handlePrint = () => {
        window.print();
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const d = new Date(dateString);
        return d.toLocaleDateString('fr-FR');
    };

    return (
        <div className="tickets-module" style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                        Générateur de Billets
                    </h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        Générez et imprimez des tickets numérotés pour le tournoi ARC.
                    </p>
                </div>
                <button
                    onClick={handlePrint}
                    className="hide-on-print"
                    style={{
                        padding: '0.75rem 1.5rem',
                        backgroundColor: 'var(--primary-color, #10b981)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        cursor: 'pointer',
                        fontWeight: '600'
                    }}
                >
                    <Printer size={20} />
                    Imprimer les Billets
                </button>
            </div>

            {/* Tabs */}
            <div className="hide-on-print" style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <button
                    onClick={() => setActiveTab('standard')}
                    style={{
                        padding: '1rem 2rem',
                        borderRadius: '12px',
                        border: 'none',
                        background: activeTab === 'standard' ? 'var(--primary-color, #10b981)' : 'var(--card-bg)',
                        color: activeTab === 'standard' ? 'white' : 'var(--text-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        cursor: 'pointer',
                        fontWeight: '600',
                        transition: 'all 0.2s',
                        boxShadow: activeTab === 'standard' ? '0 4px 12px rgba(16, 185, 129, 0.3)' : 'none'
                    }}
                >
                    <Ticket size={20} />
                    Billets Standards
                </button>
                <button
                    onClick={() => setActiveTab('faveur')}
                    style={{
                        padding: '1rem 2rem',
                        borderRadius: '12px',
                        border: 'none',
                        background: activeTab === 'faveur' ? 'var(--primary-color, #10b981)' : 'var(--card-bg)',
                        color: activeTab === 'faveur' ? 'white' : 'var(--text-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        cursor: 'pointer',
                        fontWeight: '600',
                        transition: 'all 0.2s',
                        boxShadow: activeTab === 'faveur' ? '0 4px 12px rgba(16, 185, 129, 0.3)' : 'none'
                    }}
                >
                    <Users size={20} />
                    Billets de Faveur (Joueurs)
                </button>
            </div>

            {/* Controls */}
            <div className="hide-on-print" style={{
                background: 'var(--card-bg)',
                padding: '1.5rem',
                borderRadius: '16px',
                marginBottom: '2rem',
                border: '1px solid var(--border-color)',
                display: 'flex',
                gap: '2rem',
                flexWrap: 'wrap'
            }}>
                {activeTab === 'standard' ? (
                    <>
                        <div style={{ flex: 1, minWidth: '200px' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Date du Match</label>
                            <input
                                type="date"
                                value={matchDate}
                                onChange={(e) => setMatchDate(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    borderRadius: '8px',
                                    border: '1px solid var(--border-color)',
                                    background: 'var(--bg-primary)',
                                    color: 'var(--text-primary)'
                                }}
                            />
                        </div>
                        <div style={{ flex: 1, minWidth: '200px' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Numéro de départ</label>
                            <input
                                type="number"
                                value={startNumber}
                                onChange={(e) => setStartNumber(Math.max(1, parseInt(e.target.value) || 1))}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    borderRadius: '8px',
                                    border: '1px solid var(--border-color)',
                                    background: 'var(--bg-primary)',
                                    color: 'var(--text-primary)'
                                }}
                            />
                        </div>

                        <div style={{ flex: 1, minWidth: '200px' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Quantité à imprimer</label>
                            <input
                                type="number"
                                value={quantity}
                                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    borderRadius: '8px',
                                    border: '1px solid var(--border-color)',
                                    background: 'var(--bg-primary)',
                                    color: 'var(--text-primary)'
                                }}
                            />
                            <small style={{ color: 'var(--text-secondary)', display: 'block', marginTop: '0.25rem' }}>
                                Multiple de 30 recommandé (actuellement: {Math.ceil(quantity / 30)} pages)
                            </small>
                        </div>

                        <div style={{ flex: 1, minWidth: '200px' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Prix unitaire (Ar)</label>
                            <select
                                value={price}
                                onChange={(e) => setPrice(parseInt(e.target.value))}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    borderRadius: '8px',
                                    border: '1px solid var(--border-color)',
                                    background: 'var(--bg-primary)',
                                    color: 'var(--text-primary)'
                                }}
                            >
                                <option value={1000}>1000 Ar</option>
                                <option value={500}>500 Ar</option>
                            </select>
                        </div>
                    </>
                ) : (
                    <>
                        <div style={{ flex: 1, minWidth: '200px' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Date du Match</label>
                            <input
                                type="date"
                                value={matchDate}
                                onChange={(e) => setMatchDate(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    borderRadius: '8px',
                                    border: '1px solid var(--border-color)',
                                    background: 'var(--bg-primary)',
                                    color: 'var(--text-primary)'
                                }}
                            />
                        </div>
                        <div style={{ flex: 1, minWidth: '250px' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Clubs à imprimer</label>
                            <div style={{
                                background: 'var(--bg-primary)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '8px',
                                maxHeight: '150px',
                                overflowY: 'auto',
                                padding: '0.5rem',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '0.5rem'
                            }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.25rem', borderBottom: '1px solid var(--border-color)' }}>
                                    <input
                                        type="checkbox"
                                        checked={selectedClubIds.length === 0}
                                        onChange={() => setSelectedClubIds([])}
                                        style={{ accentColor: 'var(--primary-color)' }}
                                    />
                                    <strong>Tous les clubs ({teams.length * 40} billets)</strong>
                                </label>
                                {teams.map(team => (
                                    <label key={team.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.25rem' }}>
                                        <input
                                            type="checkbox"
                                            checked={selectedClubIds.includes(team.id)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setSelectedClubIds(prev => [...prev, team.id]);
                                                } else {
                                                    setSelectedClubIds(prev => prev.filter(id => id !== team.id));
                                                }
                                            }}
                                            style={{ accentColor: 'var(--primary-color)' }}
                                        />
                                        {team.name}
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div style={{ flex: 2, display: 'flex', alignItems: 'center' }}>
                            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>
                                Le système génèrera automatiquement <strong>40 billets de faveur</strong> par club sélectionné. <br />
                                Les billets de faveur incluent le logo du club, l'en-tête ARC, et la date du match.
                            </p>
                        </div>
                    </>
                )}
            </div>

            {/* Print Preview Area */}
            <div
                className="print-area"
                style={{
                    background: '#f1f5f9',
                    padding: '2rem',
                    borderRadius: '16px',
                    minHeight: '400px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2rem',
                    alignItems: 'center'
                }}
            >
                {activeTab === 'standard' ? (
                    generateTickets(startNumber, quantity).map((pageTickets, pageIndex) => (
                        <div
                            key={pageIndex}
                            className="a4-page"
                            style={{
                                width: '210mm',
                                height: '297mm',
                                background: 'white',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                                display: 'grid',
                                gridTemplateColumns: 'repeat(3, 1fr)',
                                gridTemplateRows: 'repeat(10, 1fr)',
                                padding: '5mm', // Margin for printer
                                gap: '2mm'
                            }}
                        >
                            {pageTickets.map(ticketNum => (
                                <TicketDesign
                                    key={ticketNum}
                                    number={ticketNum}
                                    price={price}
                                    matchDate={formatDate(matchDate)}
                                />
                            ))}
                        </div>
                    ))
                ) : (
                    generateFaveurs(teams, selectedClubIds).map((pageTickets, pageIndex) => (
                        <div
                            key={pageIndex}
                            className="a4-page"
                            style={{
                                width: '210mm',
                                height: '297mm',
                                background: 'white',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                                display: 'grid',
                                gridTemplateColumns: 'repeat(3, 1fr)',
                                gridTemplateRows: 'repeat(10, 1fr)',
                                padding: '5mm', // Margin for printer
                                gap: '2mm'
                            }}
                        >
                            {pageTickets.map((ticket, index) => (
                                <FaveurDesign
                                    key={`${ticket.clubName}-${ticket.number}-${index}`}
                                    number={ticket.number}
                                    clubName={ticket.clubName}
                                    abbreviation={ticket.abbreviation}
                                    logoUrl={ticket.logoUrl}
                                    matchDate={formatDate(matchDate)}
                                />
                            ))}
                        </div>
                    ))
                )}
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    @page {
                        size: A4;
                        margin: 0;
                    }
                    body * {
                        visibility: hidden;
                    }
                    .print-area, .print-area * {
                        visibility: visible;
                    }
                    .print-area {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        background: none !important;
                        padding: 0 !important;
                    }
                    .a4-page {
                        box-shadow: none !important;
                        margin: 0 !important;
                        page-break-after: always;
                    }
                    .hide-on-print {
                        display: none !important;
                    }
                }
            `}} />
        </div>
    );
};

export default Tickets;
