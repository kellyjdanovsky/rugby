/**
 * Script demonstrating how to use Puppeteer for high-fidelity server-side export.
 * 
 * USAGE:
 * 1. npm install puppeteer
 * 2. node scripts/puppeteer-export.js <URL> <OUTPUT_FILE>
 * 
 * Example:
 * node scripts/puppeteer-export.js http://localhost:5173/match/123 export.png
 */

import puppeteer from 'puppeteer';
import path from 'path';

const url = process.argv[2] || 'http://localhost:5173';
const outputPath = process.argv[3] || 'screenshot.png';

(async () => {
    console.log(`📷 Capturing ${url} to ${outputPath}...`);

    try {
        const browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();

        // 4K resolution viewport
        await page.setViewport({ width: 3840, height: 2160, deviceScaleFactor: 1 });

        await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });

        // Wait for any animations or fonts
        await new Promise(r => setTimeout(r, 2000));

        // Locate the export container if possible (adjust selector as needed)
        // const element = await page.$('.poster-container');
        // if (element) {
        //     await element.screenshot({ path: outputPath });
        // } else {
        await page.screenshot({ path: outputPath, fullPage: true });
        // }

        await browser.close();
        console.log('✅ Export complete!');
    } catch (e) {
        console.error('❌ Error:', e);
    }
})();
