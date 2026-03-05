import React from 'react';

const FaveurDesign = ({ number, clubName, abbreviation, logoUrl, matchDate }) => {
    // Format number to 2 or 3 digits
    const formattedNumber = String(number).padStart(3, '0');

    // Use abbreviation as fallback if no abbreviation is provided
    const displayAbbr = abbreviation || clubName.substring(0, 3).toUpperCase();

    return (
        <div
            style={{
                display: 'flex',
                background: '#ffffff',
                border: '1px solid #000',
                position: 'relative',
                overflow: 'hidden',
                color: '#000000',
                fontFamily: 'var(--font-primary), sans-serif',
                width: '100%',
                height: '100%',
                flexDirection: 'column', // Not divided in two vertically
                padding: '2mm',
                justifyContent: 'space-between',
                boxSizing: 'border-box'
            }}
        >
            {/* White diagonal pattern background overlay */}
            <div
                style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'repeating-linear-gradient(45deg, #f3f4f6 0px, #f3f4f6 2px, #ffffff 2px, #ffffff 6px)',
                    zIndex: 0,
                    opacity: 0.5
                }}
            />

            {/* Filigrane (Club ou ARC par défaut) */}
            {logoUrl ? (
                <div
                    style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        opacity: 0.08,
                        zIndex: 1,
                        width: '30mm',
                        height: '30mm',
                        backgroundImage: `url(${logoUrl})`,
                        backgroundSize: 'contain',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat',
                        filter: 'grayscale(100%)' // Black and white
                    }}
                />
            ) : (
                <div
                    style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        opacity: 0.05,
                        zIndex: 1,
                        width: '35mm',
                        height: '35mm',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <svg viewBox="0 0 100 100" fill="none" stroke="#000" strokeWidth="2">
                        <circle cx="50" cy="50" r="48" strokeWidth="1" strokeDasharray="2,2" />
                        <circle cx="50" cy="50" r="42" strokeWidth="3" />
                        <path d="M50 15 L80 30 L80 70 L50 85 L20 70 L20 30 Z" fill="none" strokeWidth="2" />
                        <text x="50" y="55" fontSize="22" fontWeight="900" textAnchor="middle" fill="#000" stroke="none" fontFamily="Arial, sans-serif">ARC</text>
                        <text x="50" y="72" fontSize="9" fontWeight="bold" textAnchor="middle" fill="#000" stroke="none" letterSpacing="2" fontFamily="Arial, sans-serif">25 ANS</text>
                    </svg>
                </div>
            )}

            {/* En-tête */}
            <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #000', paddingBottom: '1mm' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    {/* ARC Small Logo Placeholder */}
                    <div style={{
                        width: '5mm',
                        height: '5mm',
                        background: '#000',
                        color: '#fff',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '4pt',
                        fontWeight: 'bold',
                        marginRight: '1mm'
                    }}>
                        ARC
                    </div>
                    <div>
                        <div style={{ fontSize: '6pt', fontWeight: '800', lineHeight: 1.1 }}>25ᵉ ANN. ARC</div>
                        <div style={{ fontSize: '4.5pt', fontWeight: '700' }}>BILLET DE FAVEUR</div>
                    </div>
                    {matchDate && (
                        <div style={{ fontSize: '5pt', fontWeight: '800', borderLeft: '1px solid #000', paddingLeft: '1mm', marginLeft: '1mm', height: '100%', display: 'flex', alignItems: 'center' }}>
                            {matchDate}
                        </div>
                    )}
                </div>
                <div style={{ fontSize: '7pt', fontWeight: 'bold' }}>
                    N° {formattedNumber}
                </div>
            </div>

            {/* Body */}
            <div style={{ position: 'relative', zIndex: 2, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '3mm', marginBottom: '1mm' }}>
                    {logoUrl ? (
                        <img
                            src={logoUrl}
                            alt={clubName}
                            style={{
                                width: '15mm',
                                height: '15mm',
                                objectFit: 'contain',
                                filter: 'grayscale(100%) contrast(1.2)'
                            }}
                        />
                    ) : (
                        <div style={{
                            width: '15mm',
                            height: '15mm',
                            border: '1.5px solid #000',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '6pt',
                            fontWeight: 'bold'
                        }}>
                            {displayAbbr}
                        </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                        {logoUrl && (
                            <div style={{ fontSize: '11pt', fontWeight: '900', letterSpacing: '0.05em', lineHeight: 1 }}>
                                {displayAbbr}
                            </div>
                        )}
                        {/* Full Club Name */}
                        <div style={{ fontSize: '6pt', fontWeight: '700', textTransform: 'uppercase', color: '#000', marginTop: logoUrl ? '0.5mm' : '0' }}>
                            {clubName}
                        </div>
                    </div>
                </div>

                <div style={{ fontSize: '6pt', fontWeight: '800', color: '#000', marginTop: '1mm', padding: '0.5mm 3mm', border: '1px solid #000', borderRadius: '3mm' }}>
                    JOUEUR / STAFF
                </div>
            </div>

            {/* Footer */}
            <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', borderTop: '1px solid #000', paddingTop: '1mm' }}>
                <div style={{ fontSize: '5pt', fontStyle: 'italic', fontWeight: 'bold' }}>
                    Entrée Gratuite
                </div>
            </div>

            {/* White border inside simulation */}
            <div style={{
                position: 'absolute',
                inset: '0.5mm',
                border: '0.5mm solid #fff',
                pointerEvents: 'none',
                zIndex: 3
            }}></div>
        </div>
    );
};

export default FaveurDesign;
