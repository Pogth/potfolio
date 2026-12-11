// Headless smoke test: serves the site, opens every page in Chrome, checks for breakage.
// Run: npm test   (set CHROME_PATH if Chrome is not in the default Windows location)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import puppeteer from 'puppeteer-core';

const root = normalize(join(import.meta.dirname, '..'));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.pdf': 'application/pdf', '.txt': 'text/plain', '.xml': 'application/xml' };
const server = http.createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.endsWith('/')) path += 'index.html';
    const file = normalize(join(root, path));
    if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
    let body;
    try { body = await readFile(file); } catch { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(body);
}).listen(0);
const base = `http://localhost:${server.address().port}`;

const pages = ['index.html',
    'experience/afame-technologies.html', 'experience/freelance.html', 'experience/giit-solutions.html', 'experience/iit-delhi.html',
    'projects/chat-app.html', 'projects/diabetic-foot.html', 'projects/doctor-appointment.html', 'projects/skin-disease.html',
    '404.html'];

const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true,
});
const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function open(url, viewport, skipBoot = false) {
    const page = await browser.newPage();
    await page.setViewport(viewport);
    if (skipBoot) await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('bootComplete', 'true'); } catch {} });
    // Seed GitHub stats so test runs never hit the GitHub API rate limit.
    await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('ghStats', JSON.stringify({ repos: 6, stars: 0, lang: 'JavaScript / Python', pushed: '2026-01-01T00:00:00Z' })); } catch {} });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('requestfailed', r => { if (r.url().startsWith(base)) errors.push('request failed ' + r.url()); });
    page.on('response', r => { if (r.url().startsWith(base) && r.status() >= 400 && !r.url().endsWith('/does-not-exist')) errors.push(r.status() + ' ' + r.url()); });
    await page.goto(url, { waitUntil: 'load' });
    return { page, errors };
}

// 1. Every page loads cleanly, local links resolve, nothing overflows sideways on a phone.
for (const p of pages) {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 375, height: 812, isMobile: true, hasTouch: true }]) {
        const { page, errors } = await open(`${base}/${p}`, viewport, true);
        await sleep(600);
        const info = await page.evaluate(async () => {
            const hrefs = [...new Set([...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')))];
            const bad = [];
            for (const h of hrefs) {
                if (/^(https?:|mailto:|tel:|javascript:)/.test(h)) continue;
                if (h.startsWith('#')) { if (h.length > 1 && !document.querySelector(h)) bad.push(h); continue; }
                const r = await fetch(new URL(h, location.href));
                if (!r.ok) bad.push(h);
            }
            const gh = document.getElementById('github-stats');
            return { bad, overflow: document.documentElement.scrollWidth - innerWidth, ghShown: gh ? !gh.hidden : null };
        });
        check(errors.length === 0, `${p} @${viewport.width}: console/page errors: ${errors.join(' | ')}`);
        check(info.bad.length === 0, `${p}: broken links ${info.bad.join(', ')}`);
        check(info.ghShown !== false, `${p}: GitHub stats strip stayed hidden`);
        check(info.overflow <= 0, `${p} @${viewport.width}: page overflows horizontally by ${info.overflow}px`);
        await page.close();
    }
}

// 2. Boot intro can be skipped with Esc.
{
    const { page } = await open(`${base}/`, { width: 1440, height: 900 });
    await sleep(800);
    await page.keyboard.press('Escape');
    await sleep(300);
    const hidden = await page.$eval('#mac-boot-screen', el => getComputedStyle(el).display === 'none');
    check(hidden, 'Esc did not skip the boot intro');
    await page.close();
}

// 3. Mute toggle flips state and is remembered.
{
    const { page } = await open(`${base}/`, { width: 1440, height: 900 });
    await page.keyboard.press('Escape');
    await page.click('#sound-toggle');
    const state = await page.evaluate(() => [localStorage.getItem('soundMuted'), document.getElementById('sound-toggle').getAttribute('aria-pressed')]);
    check(state[0] === 'true' && state[1] === 'true', `mute toggle state wrong: ${state}`);
    await page.reload({ waitUntil: 'load' });
    const kept = await page.$eval('#sound-toggle', el => el.getAttribute('aria-pressed'));
    check(kept === 'true', 'mute state not remembered after reload');
    await page.evaluate(() => localStorage.clear());
    await page.close();
}

// 4. Arrow keys move between sections on desktop, including repeated presses.
{
    const { page } = await open(`${base}/`, { width: 1440, height: 900 });
    await page.keyboard.press('Escape');
    await sleep(500);
    const ids = [];
    for (let i = 0; i < 3; i++) {
        await page.keyboard.press('ArrowRight');
        await sleep(1500);
        ids.push(await page.evaluate(() => document.querySelector('.nav-link.active-nav-link')?.getAttribute('href')));
    }
    check(ids.join() === '#about,#projects,#research', `ArrowRight sequence wrong: ${ids.join()}`);
    await page.keyboard.press('ArrowLeft');
    await sleep(1500);
    const back = await page.evaluate(() => document.querySelector('.nav-link.active-nav-link')?.getAttribute('href'));
    check(back === '#projects', `ArrowLeft went to ${back}`);
    await page.close();
}

// 5. Sidebar links scroll to their section on desktop.
{
    const { page } = await open(`${base}/`, { width: 1440, height: 900 });
    await page.keyboard.press('Escape');
    await sleep(500);
    for (const id of ['summary', 'about', 'education']) {
        await page.click(`#sidebar .nav-link[href="#${id}"]`);
        await sleep(2000);
        const left = await page.$eval(`#${id}`, el => Math.round(el.getBoundingClientRect().left));
        check(Math.abs(left - 220) < 5, `nav to #${id} landed at left=${left}`);
    }
    await page.close();
}

await browser.close();
server.close();
if (failures.length) {
    console.error(`FAIL (${failures.length})\n - ` + failures.join('\n - '));
    process.exit(1);
}
console.log('PASS: all smoke checks');
