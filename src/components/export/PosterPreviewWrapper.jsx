import React, { useRef, useState, useEffect, useCallback } from "react";
import { generateHighResCanvas, downloadCanvas } from "../../services/exportUtils";
import jsPDF from "jspdf";

// Calculate scale to fit content in a container
const getPreviewScale = (containerWidth, containerHeight, targetW, targetH, mode) => {
    const scaleX = containerWidth / targetW;
    if (mode === 'scroll') {
        // Fit width only (or 100% if container is wider, capped at 1 for quality)
        return Math.min(scaleX, 1);
    }
    // Fit Contain
    const scaleY = containerHeight / targetH;
    return Math.min(scaleX, scaleY, 1);
};

export const PosterPreviewWrapper = ({
    children,
    width = 1200,
    height = 1080,
    containerWidth: propContainerWidth,
    containerHeight: propContainerHeight,
    filename = "export",
    onClone = null,
    fitMode = 'contain' // 'contain' | 'scroll'
}) => {
    const cardRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [loadingType, setLoadingType] = useState(null);
    const [exportProgress, setExportProgress] = useState(0);

    // View State
    const [viewMode, setViewMode] = useState(fitMode);
    const [availableDims, setAvailableDims] = useState({ w: 800, h: 600 });
    const [contentHeight, setContentHeight] = useState(height);

    // Sync viewMode with prop if it changes
    useEffect(() => {
        setViewMode(fitMode);
    }, [fitMode]);

    // Responsive container sizing
    useEffect(() => {
        const updateDims = () => {
            if (typeof window !== 'undefined') {
                // Approximate available space in the modal considering toolbar and padding
                // Toolbar ~80px, Padding ~40px
                setAvailableDims({
                    w: Math.min(window.innerWidth - 64, 1600), // Max width cap
                    h: Math.max(400, window.innerHeight - 160) // Min height cap
                });
            }
        };

        updateDims();
        window.addEventListener('resize', updateDims);
        return () => window.removeEventListener('resize', updateDims);
    }, []);

    const finalCW = propContainerWidth || availableDims.w;
    const finalCH = propContainerHeight || availableDims.h;

    const scale = getPreviewScale(finalCW, finalCH, width, height, viewMode);

    // Track content height for scroll mode
    useEffect(() => {
        const updateHeight = () => {
            if (cardRef.current) {
                // Always track the full scroll height
                setContentHeight(Math.max(height, cardRef.current.scrollHeight));
            }
        };

        updateHeight();
        // Use resize observer to track content changes
        if (cardRef.current) {
            const observer = new ResizeObserver(updateHeight);
            observer.observe(cardRef.current);
            return () => observer.disconnect();
        }
    }, [height, children]); // Re-run if children change

    const [useNewEngine, setUseNewEngine] = useState(true);

    const handleExport = useCallback(async (type) => {
        setLoading(true);
        setLoadingType(type);
        setExportProgress(10);

        try {
            // Determine the full export height
            // We trust scrollHeight if it's larger than nominal height
            const fullHeight = cardRef.current ? Math.max(height, cardRef.current.scrollHeight) : height;

            setExportProgress(30);

            const canvas = await generateHighResCanvas(cardRef.current, {
                scale: 3, // High Quality export
                width: width,
                height: fullHeight,
                windowWidth: width,
                windowHeight: fullHeight,
                useDomToImage: useNewEngine, // Pass the engine selection
                onClone: (clonedDoc, clonedElement) => {
                    // Reset sizing on cloned ancestors to ensure full capture
                    let parent = clonedElement.parentElement;
                    while (parent) {
                        if (parent.style.width && parent.style.width.includes('px')) {
                            const parentWidth = parseFloat(parent.style.width);
                            if (parentWidth < width && parentWidth > 0) {
                                parent.style.width = width + 'px';
                            }
                        }
                        parent = parent.parentElement;
                    }
                    if (onClone) onClone(clonedDoc, clonedElement);
                }
            });

            setExportProgress(80);

            if (type === "png") {
                downloadCanvas(canvas, `${filename}.png`);
            } else {
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF({
                    orientation: width > fullHeight ? 'landscape' : 'portrait',
                    unit: 'px',
                    format: [width, fullHeight]
                });
                pdf.addImage(imgData, 'PNG', 0, 0, width, fullHeight);
                pdf.save(`${filename}.pdf`);
            }

            setExportProgress(100);
            await new Promise(resolve => setTimeout(resolve, 300));
        } catch (e) {
            console.error("Export failed:", e);
            alert("Erreur lors de l'export. Essayez l'autre moteur de rendu.");
        } finally {
            setLoading(false);
            setLoadingType(null);
            setExportProgress(0);
        }
    }, [cardRef, height, width, filename, onClone, useNewEngine]);

    // Helper Styles
    const btnBase = {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 20px',
        borderRadius: '10px',
        border: 'none',
        fontSize: '14px',
        fontWeight: 700,
        cursor: loading ? 'wait' : 'pointer',
        transition: 'all 0.2s ease',
        fontFamily: "'Inter', sans-serif",
        position: 'relative',
        overflow: 'hidden',
    };

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1rem',
            width: '100%',
        }}>
            {/* Control Bar */}
            <div className="no-export" style={{
                display: "flex",
                gap: "12px",
                marginBottom: "4px",
                alignItems: 'center',
                flexWrap: 'wrap',
                justifyContent: 'center',
            }}>
                {/* Engine Toggle */}
                <button
                    style={{
                        ...btnBase,
                        background: useNewEngine ? '#ecfdf5' : '#fff1f2',
                        color: useNewEngine ? '#059669' : '#e11d48',
                        border: `1px solid ${useNewEngine ? '#10b981' : '#f43f5e'}`,
                    }}
                    onClick={() => setUseNewEngine(!useNewEngine)}
                    title="Basculer le moteur de rendu"
                >
                    {useNewEngine ? '🚀 Moteur: SVG (Nouveau)' : '🐢 Moteur: Legacy'}
                </button>

                {/* View Mode Toggle */}
                <button
                    style={{
                        ...btnBase,
                        background: '#f1f5f9',
                        color: '#475569',
                        border: '1px solid #cbd5e1',
                    }}
                    onClick={() => setViewMode(m => m === 'contain' ? 'scroll' : 'contain')}
                    title={viewMode === 'contain' ? "Passer en mode zoom/défilement" : "Passer en mode vue d'ensemble"}
                >
                    {viewMode === 'contain' ? '🔍 Zoom / Scroll' : '🖼️ Vue d\'ensemble'}
                </button>

                <div style={{ width: '1px', height: '24px', background: '#cbd5e1', margin: '0 4px' }} />

                {/* Export PNG */}
                <button
                    style={{
                        ...btnBase,
                        background: loading && loadingType === 'png'
                            ? '#1e40af' : 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
                        color: '#fff',
                        opacity: loading ? 0.8 : 1,
                        boxShadow: '0 4px 12px rgba(37,99,235,0.2)',
                    }}
                    onClick={() => handleExport("png")}
                    disabled={loading}
                >
                    {loading && loadingType === "png" ? `Export... ${exportProgress}%` : '📸 Télécharger HD'}
                </button>

                {/* Export PDF */}
                <button
                    style={{
                        ...btnBase,
                        background: loading && loadingType === 'pdf'
                            ? '#9f1239' : 'linear-gradient(135deg, #e11d48 0%, #f43f5e 100%)',
                        color: '#fff',
                        opacity: loading ? 0.8 : 1,
                        boxShadow: '0 4px 12px rgba(225,29,72,0.2)',
                    }}
                    onClick={() => handleExport("pdf")}
                    disabled={loading}
                >
                    {loading && loadingType === "pdf" ? `Export... ${exportProgress}%` : '📄 PDF'}
                </button>
            </div>

            {/* Preview Window */}
            <div style={{
                width: finalCW,
                // In contain mode, we fit exactly. In scroll mode, we fill container height.
                height: viewMode === 'contain' ? (height * scale) : finalCH,
                maxHeight: finalCH,
                overflowY: viewMode === 'scroll' ? "auto" : "hidden",
                overflowX: "hidden",
                borderRadius: "16px",
                boxShadow: "0 20px 50px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.1)",
                backgroundColor: "#0f172a", // Dark background for preview
                position: 'relative',
                display: 'flex',
                justifyContent: 'center', // Center content horizontally
                alignItems: viewMode === 'contain' ? 'center' : 'flex-start', // Center vertically if contained
                padding: viewMode === 'contain' ? '20px' : '0', // Add padding in contain mode for aesthetics
                border: '1px solid rgba(255,255,255,0.1)',
                transition: 'all 0.3s ease',
            }}>
                {/* 
                    Scaling Wrapper 
                    - In 'contain', this wraps exactly around the scaled content.
                    - In 'scroll', this grows with content height.
                */}
                <div style={{
                    width: width * scale,
                    height: (viewMode === 'scroll' ? contentHeight : height) * scale,
                    position: 'relative',
                    overflow: 'hidden',
                    transform: 'translateZ(0)', // GPU assist
                    boxShadow: viewMode === 'contain' ? '0 10px 30px rgba(0,0,0,0.5)' : 'none',
                    borderRadius: viewMode === 'contain' ? '8px' : '0',
                }}>
                    {/* The Scale Transform */}
                    <div style={{
                        transform: `scale(${scale})`,
                        transformOrigin: "top left",
                        width: width,
                        height: viewMode === 'scroll' ? 'auto' : height,
                        minHeight: height,
                    }}>
                        {/* The Actual Content */}
                        <div ref={cardRef} style={{
                            width: width,
                            minHeight: height,
                            display: 'flex',
                            flexDirection: 'column',
                        }}>
                            {children}
                        </div>
                    </div>
                </div>
            </div>

            {/* Info Hint */}
            <div style={{
                color: 'rgba(255,255,255,0.5)',
                fontSize: '12px',
                textAlign: 'center',
                marginTop: '-8px'
            }}>
                {viewMode === 'contain'
                    ? "Mode Vue d'ensemble : L'image est ajustée à l'écran."
                    : "Mode Zoom : Défilez pour voir les détails."}
            </div>
        </div>
    );
};
