import React from 'react';

const TicketDesign = ({ number, price, matchDate }) => {
    // Format number to 4 digits
    const formattedNumber = String(number).padStart(4, '0');

    return (
        <div
            style={{
                display: 'flex',
                background: '#ffffff',
                border: '1px solid #000', // Black border for B&W design
                position: 'relative',
                overflow: 'hidden',
                color: '#000000',
                fontFamily: 'var(--font-primary), sans-serif',
                width: '100%',
                height: '100%',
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

            {/* ARC watermark logo / Filigrane Crest */}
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

            {/* Silhouette Rugby - SVG */}
            <div
                style={{
                    position: 'absolute',
                    bottom: '1mm',
                    right: '1mm',
                    opacity: 0.15,
                    zIndex: 1,
                    width: '15mm',
                    height: '15mm'
                }}
            >
                <svg viewBox="0 0 100 100" fill="currentColor">
                    {/* Simplified running rugby player silhouette */}
                    <path d="M50 10 C55 10, 58 13, 58 18 C58 23, 55 26, 50 26 C45 26, 42 23, 42 18 C42 13, 45 10, 50 10 M38 32 C45 30, 52 35, 55 45 L62 65 L52 70 L48 55 L35 75 L38 90 L28 92 L22 75 L36 52 L35 45 C32 40, 25 38, 20 45 L10 50 L8 40 L18 35 C25 28, 32 30, 38 32 Z M65 40 C70 42, 75 40, 78 35 L85 45 C80 50, 72 52, 65 50 C62 55, 65 65, 75 75 L68 85 C58 75, 52 65, 58 55 Z M85 35 C88 35, 90 32, 90 29 C90 26, 88 24, 85 24 C82 24, 80 26, 80 29 C80 32, 82 35, 85 35 Z" />
                </svg>
            </div>

            {/* Client Part (Bigger part, 100% now) */}
            <div
                style={{
                    width: '100%',
                    padding: '2mm',
                    position: 'relative',
                    zIndex: 2,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                }}
            >
                {/* En-tête avec Logo et Titre */}
                <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #000', paddingBottom: '1mm', marginBottom: '1mm' }}>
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
                    <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '6.5pt', fontWeight: '800', lineHeight: 1.1 }}>25ᵉ ANN. ARC</div>
                        <div style={{ fontSize: '5pt', fontWeight: '700' }}>TICKET D'ENTRÉE</div>
                    </div>
                    {matchDate && (
                        <div style={{ fontSize: '5pt', fontWeight: '800', borderLeft: '1px solid #000', paddingLeft: '1mm', height: '100%', display: 'flex', alignItems: 'center' }}>
                            {matchDate}
                        </div>
                    )}
                </div>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <div style={{ fontSize: '5pt', fontStyle: 'italic', textAlign: 'center', margin: '0' }}>
                        Merci de votre participation !
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid #000', paddingTop: '1mm' }}>
                    <div style={{ fontSize: '6.5pt', fontWeight: '900' }}>
                        {price} Ar
                    </div>
                    <div style={{ fontSize: '6.5pt', fontWeight: 'bold' }}>
                        N° {formattedNumber}
                    </div>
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

export default TicketDesign;
