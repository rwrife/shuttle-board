// Usage: npm run build && node scripts/screenshots.mjs  (needs a Chromium; set CHROME_PATH or install via `npx playwright install chromium`)
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { mkdirSync } from 'node:fs';

const ics = (uid, title, loc, d, sh, eh) =>
  `BEGIN:VEVENT\r\nUID:${uid}\r\nDTSTART:${d}T${sh}00Z\r\nDTEND:${d}T${eh}00Z\r\nSUMMARY:${title}\r\nLOCATION:${loc}\r\nEND:VEVENT\r\n`;
const wrap = (b) => `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//demo//EN\r\n${b}END:VCALENDAR\r\n`;

// Demo events this week (UTC times chosen to fall in daytime US hours)
const now = new Date();
const sun = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
const day = (n) => { const d = new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() + n); return d.toISOString().slice(0, 10).replace(/-/g, ''); };
const data = {
  version: 1,
  kids: [{ id: 'k1', name: 'Ava' }, { id: 'k2', name: 'Ben' }],
  people: [],
  feeds: [
    { id: 'f1', kidId: 'k1', url: '', name: 'Soccer', lastFetched: 1, icsText: wrap(ics('a', 'Soccer practice', 'Field A', day(2), '2200', '2300') + ics('b', 'Game', 'Field B', day(6), '1700', '1900')) },
    { id: 'f2', kidId: 'k2', url: '', name: 'Piano', lastFetched: 1, icsText: wrap(ics('c', 'Piano lesson', 'Music Hall', day(2), '2230', '2330') + ics('d', 'Swim', 'Pool', day(4), '2300', '0000'.replace('0000', '2359'))) },
  ],
  travel: { defaultMinutes: 15, pairs: {} },
  assignments: {},
};

mkdirSync('docs/screenshots', { recursive: true });
const server = await preview({ preview: { port: 4173 } });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
for (const [name, w, h] of [['desktop-1280x800', 1280, 800], ['mobile-412x915', 412, 915]]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  await page.addInitScript((d) => localStorage.setItem('shuttle-board', JSON.stringify(d)), data);
  await page.goto('http://localhost:4173/');
  await page.waitForSelector('.chip');
  await page.screenshot({ path: `docs/screenshots/board-${name}.png` });
}
await browser.close();
server.httpServer.close();
