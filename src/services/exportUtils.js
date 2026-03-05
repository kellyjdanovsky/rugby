import html2canvas from 'html2canvas';
import domtoimage from 'dom-to-image-more';

/**
 * Utility to reliably export a DOM element as an image using html2canvas or dom-to-image-more.
 * Addresses common issues like font loading, image loading, style computation,
 * and parent transform interference (preview scale).
 */

// Helper to wait for all fonts to be loaded
export const waitForFonts = async () => {
    try {
        await document.fonts.ready;
    } catch (e) {
        console.warn('Font loading check failed', e);
    }
};

// Helper to wait for all images in an element to be loaded
export const waitForImages = async (element) => {
    const images = element.getElementsByTagName('img');
    const promises = Array.from(images).map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(resolve => {
            img.onload = resolve;
            img.onerror = resolve; // Resolve even on error to avoid hanging
        });
    });
    await Promise.all(promises);
};

// Helper to convert data URL to canvas for compatibility
export const dataUrlToCanvas = (dataUrl, width, height) => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas);
        };
        img.onerror = reject;
        img.src = dataUrl;
    });
};

/**
 * Generate high-res image using dom-to-image-more (Better for SVGs and filters)
 * USES MANUAL CLONING STRATEGY to avoid preview scaling issues.
 */
export const generateHighResImageUsingDomToImage = async (element, options = {}) => {
    console.log("🚀 Starting DOM-TO-IMAGE export...");
    const {
        scale = 3,
        width,
        height,
        backgroundColor,
    } = options;

    const exportWidth = width || element.offsetWidth;
    const exportHeight = height || element.offsetHeight;

    // Scale up for high resolution
    const finalWidth = exportWidth * scale;
    const finalHeight = exportHeight * scale;

    // Detect background color if not provided
    let finalBgColor = backgroundColor;
    if (!finalBgColor) {
        const computedStyle = window.getComputedStyle(element);
        finalBgColor = computedStyle.backgroundColor;
    }

    // Default to a dark background if transparent/invalid to avoid blackness
    if (!finalBgColor || finalBgColor === 'rgba(0, 0, 0, 0)' || finalBgColor === 'transparent') {
        finalBgColor = '#0f172a'; // Default to Navy 900 (Dark Mode)
    }

    // 1. CLONE THE NODE MANUALLY
    const clone = element.cloneNode(true);

    // 2. STYLE THE CLONE
    // Position at 0,0 but behind everything to ensure it is rendered (not culled)
    clone.style.width = `${exportWidth}px`;
    clone.style.height = `${exportHeight}px`;
    clone.style.transform = 'none';
    clone.style.margin = '0';
    clone.style.position = 'fixed';
    clone.style.top = '0';
    clone.style.left = '0';
    clone.style.zIndex = '-9999';
    clone.style.backgroundColor = finalBgColor; // Enforce background

    // 3. APPEND TO BODY
    document.body.appendChild(clone);

    // 4. PREPARE CONFIG
    const config = {
        width: finalWidth,
        height: finalHeight,
        style: {
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            width: `${exportWidth}px`,
            height: `${exportHeight}px`,
            backgroundColor: finalBgColor,
        },
        quality: 1,
        // Manual filter to exclude non-element nodes safely
        filter: (node) => {
            if (!node || node.nodeType !== 1) return true;
            return !node.classList?.contains('no-export');
        },
        imagePlaceholder: 'data:image/svg+xml;charset=utf-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3C/svg%3E',
    };

    try {
        await waitForFonts();
        await waitForImages(clone);

        // 5. CAPTURE
        console.log("📸 Capturing with dom-to-image...");
        const dataUrl = await domtoimage.toPng(clone, config);
        console.log("✅ Capture successful.");

        // 6. CONVERT TO CANVAS
        return await dataUrlToCanvas(dataUrl, finalWidth, finalHeight);
    } catch (error) {
        console.error('❌ dom-to-image export failed:', error);
        throw error;
    } finally {
        // 7. CLEANUP
        if (clone.parentNode) {
            clone.parentNode.removeChild(clone);
        }
    }
};

/**
 * Main export function.
 * Now supports 'engine' option to switch between html2canvas and dom-to-image.
 * 
 * IMPORTANT: This function accepts explicit width/height/windowWidth/windowHeight
 * from the caller (e.g. PosterPreviewWrapper) to override element.offsetWidth/Height.
 * This is critical because the captured element may be inside a CSS-transformed 
 * (scaled-down) container for preview purposes.
 * 
 * The onclone callback also removes any ancestor transforms so the clone
 * renders at full, unscaled size.
 */
export const generateHighResCanvas = async (element, options = {}) => {
    if (!element) return null;

    const {
        scale = 3,
        backgroundColor = null,
        onClone = null,
        // Accept explicit dimensions from caller — these override offsetWidth/Height
        width: customWidth,
        height: customHeight,
        windowWidth: customWindowWidth,
        windowHeight: customWindowHeight,
        useDomToImage = true, // Default to true for better quality with complex styles
    } = options;

    try {
        // 1. Ensure everything is ready
        await waitForFonts();
        await waitForImages(element);

        // Wait for layout to stabilize (double requestAnimationFrame)
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

        // 2. Determine capture dimensions
        // Prefer explicit dimensions (from PosterPreviewWrapper which knows the real size)
        // Fallback to element's layout dimensions
        const captureWidth = customWidth || element.offsetWidth;
        const captureHeight = customHeight || element.offsetHeight;

        if (useDomToImage) {
            return await generateHighResImageUsingDomToImage(element, { ...options, width: captureWidth, height: captureHeight });
        }

        // 3. Configure and run html2canvas (Fallback)
        const canvas = await html2canvas(element, {
            scale: scale,
            useCORS: true,
            allowTaint: true,
            backgroundColor: backgroundColor,
            logging: false,
            width: captureWidth,
            height: captureHeight,
            windowWidth: customWindowWidth || captureWidth,
            windowHeight: customWindowHeight || captureHeight,
            scrollX: 0,
            scrollY: 0,
            x: 0,
            y: 0,
            onclone: (clonedDoc, clonedElement) => {
                // CRITICAL: Remove all ancestor transforms (preview scale)
                // so the clone renders at full, unscaled size.
                let parent = clonedElement.parentElement;
                while (parent) {
                    const currentTransform = parent.style.transform;
                    if (currentTransform && currentTransform !== 'none') {
                        parent.style.transform = 'none';
                    }
                    parent = parent.parentElement;
                }

                // Force the cloned element to the correct export dimensions
                clonedElement.style.width = captureWidth + 'px';
                clonedElement.style.height = captureHeight + 'px';

                // Ensure images are visible in clone
                const allImages = clonedElement.getElementsByTagName('img');
                Array.from(allImages).forEach(img => {
                    img.style.visibility = 'visible';
                    img.style.opacity = '1';
                });

                // Run caller's custom onClone if provided
                if (onClone) {
                    onClone(clonedDoc, clonedElement);
                }
            },
            ignoreElements: (node) => node.classList && node.classList.contains('no-export'),
        });

        return canvas;

    } catch (error) {
        console.error('Export failed:', error);
        throw error;
    }
};

export const downloadCanvas = (canvas, filename) => {
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    link.click();
};

export const copyComputedStyles = (source, target) => {
    const computed = window.getComputedStyle(source);
    Array.from(computed).forEach(key => {
        target.style.setProperty(key, computed.getPropertyValue(key), computed.getPropertyPriority(key));
    });

    // Recursive for children
    for (let i = 0; i < source.children.length; i++) {
        if (target.children[i]) {
            copyComputedStyles(source.children[i], target.children[i]);
        }
    }
};


