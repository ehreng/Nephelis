// Renders the current Nephelis site to a multi-page PDF deck (one tall page per section group). See decks/README.md.
// Usage: node render-deck.mjs <baseUrl> <outDir>   (needs puppeteer-core + google-chrome)
import puppeteer from 'puppeteer-core';
const base = process.argv[2] || 'http://localhost:3111';
const out = process.argv[3] || '.';
const W = 1600;
const groups = {
  '/': [[0, 1], [2], [3], [4], [5], [6, 7], [8], [9], [10, 11, 12, 13]],
  '/roadmap': [['all']],
  '/status': [['all']],
};
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
  headless: 'new',
});
let n = 0;
for (const [path, gs] of Object.entries(groups)) {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: 900, deviceScaleFactor: 1 });
  await page.goto(base + path, { waitUntil: 'networkidle0', timeout: 60000 });
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += 500) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await new Promise((r) => setTimeout(r, 150));
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 800));
  await page.addStyleTag({ content: 'header.fixed{position:static !important} .scanline-overlay{display:none !important} html,body{overflow:visible !important}' });
  for (let gi = 0; gi < gs.length; gi++) {
    const g = gs[gi];
    await page.evaluate((g, first, isHome) => {
      const main = document.querySelector('main');
      const root = main.children[0];
      const kids = isHome ? [...root.children] : [root];
      const footer = document.querySelector('body > footer');
      kids.forEach((e, i) => { e.style.display = g[0] === 'all' || g.includes(i) ? '' : 'none'; });
      if (footer) footer.style.display = g.includes(13) || g[0] === 'all' ? '' : 'none';
      const header = document.querySelector('header');
      if (header) header.style.display = first ? '' : 'none';
      main.style.paddingTop = first ? '' : '0px';
    }, g, gi === 0 && path === '/', path === '/');
    await new Promise((r) => setTimeout(r, 400));
    const h = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
    const file = `${out}/p${String(++n).padStart(2, '0')}.pdf`;
    await page.pdf({ path: file, width: `${W}px`, height: `${Math.min(h, 19000) + 1}px`, printBackground: true, pageRanges: '1', margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    console.log(file, path, JSON.stringify(g), h);
  }
  await page.close();
}
await browser.close();
