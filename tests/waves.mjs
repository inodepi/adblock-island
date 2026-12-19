import { chromium } from '@playwright/test';
const BASE = process.env.BASE || 'http://127.0.0.1:8123';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(BASE + '/', { waitUntil: 'load' });
await page.waitForTimeout(500);
const res = await page.evaluate(() => {
  const rows = [];
  for (let n = 1; n <= 40; n++) {
    const pl = wavePlan(n);
    rows.push({ n, count: pl.count, hp: pl.hp, dmg: pl.dmg, speed: pl.speed, pressure: damagePressure(n), note: pl.note });
  }
  const bad = [];
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1], b = rows[i];
    const threatA = a.count * a.hp * a.dmg * a.pressure * (1 + (a.speed - 1) * 0.5);
    const threatB = b.count * b.hp * b.dmg * b.pressure * (1 + (b.speed - 1) * 0.5);
    if (!(threatB > threatA)) bad.push([a.n, b.n, threatA, threatB]);
  }
  return {
    bad, p10: rows[9], p11: rows[10], p20: rows[19], p40: rows[39],
    hasTierSymbols: typeof WAVE_TIERS !== 'undefined',
    labels: document.getElementById('waveLabel')?.textContent,
    chip: document.getElementById('waveChipLabel')?.textContent
  };
});
if (res.hasTierSymbols) throw new Error('retired WAVE_TIERS still exists');
if (res.bad.length) throw new Error('difficulty not monotonic: ' + JSON.stringify(res.bad.slice(0, 3)));
if (!(res.p11.hp > res.p10.hp && res.p11.dmg > res.p10.dmg && res.p11.pressure > res.p10.pressure)) throw new Error('wave 11 not harder than 10');
if (!(res.p40.hp > res.p20.hp && res.p40.pressure > res.p20.pressure)) throw new Error('late waves flat: ' + JSON.stringify(res.p40));
if (res.pressure !== undefined) {}
if (res.p20.pressure <= 1.6) throw new Error('uncapped pressure regression');
if (errors.length) throw new Error(errors.join(' | '));
console.log('waves ok', JSON.stringify({ w10: res.p10, w11: res.p11, w20: res.p20, w40: res.p40 }));
await browser.close();
