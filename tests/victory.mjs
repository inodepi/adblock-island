import { chromium } from '@playwright/test';
const BASE = process.env.BASE || 'http://127.0.0.1:8123';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(BASE + '/', { waitUntil: 'load' });
await page.waitForTimeout(500);
await page.fill('#nameInput', 'Victory');
await page.click('#startBtn');
await page.waitForTimeout(900);
// clear current wave by marking its ads dead
await page.evaluate(() => {
  window.__sfxLog = [];
  const orig = audio.sfx.bind(audio);
  audio.sfx = (name) => { window.__sfxLog.push(name); return orig(name); };
  for (const m of monsters.slice()) if (m.wave === game.wave) m.dead = true;
});
await page.waitForSelector('.wv-title', { timeout: 5000 });
const title = (await page.textContent('.wv-title')).trim();
if (title !== 'Wave 1 cleared!') throw new Error('bad victory title: ' + title);
const stats = await page.locator('.wv-stat').count();
if (stats !== 4) throw new Error('expected 4 victory stats, got ' + stats);
const sfxLog = await page.evaluate(() => window.__sfxLog);
if (!sfxLog.includes('victory')) throw new Error('victory fanfare did not play: ' + JSON.stringify(sfxLog));
const cont = await page.textContent('[data-panel-action="victorycontinue"]');
if (!/continue/i.test(cont)) throw new Error('missing Continue button');
await page.click('[data-panel-action="victorycontinue"]');
await page.waitForSelector('#modalLayer:not(.hidden) .wave-next', { timeout: 3000 });
const modalTitle = await page.evaluate(() => game.modalType);
if (modalTitle !== 'wave') throw new Error('continue did not open clear card: ' + modalTitle);
const best = await page.evaluate(() => save.bestWave);
if (best !== 1) throw new Error('bestWave not saved: ' + best);
// close the clear card, ensure normal flow still alive
await page.click('[data-panel-action="close"]');
await page.waitForTimeout(350);
if (errors.length) throw new Error(errors.join(' | '));
console.log('victory ok', JSON.stringify({ title, stats, best }));
await browser.close();
