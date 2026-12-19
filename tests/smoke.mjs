import { chromium } from '@playwright/test';
const BASE = process.env.BASE || 'http://127.0.0.1:8123';
const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const netCalls = [];
page.on('request', (r) => { if (/\/(api|rest)\//.test(r.url())) netCalls.push(r.url()); });
await page.goto(BASE + '/', { waitUntil: 'load' });
await page.waitForTimeout(700);
const boot = await page.evaluate(() => ({
  version: eval('typeof VERSION !== "undefined" ? VERSION : null'),
  kicker: document.querySelector('.logo-kicker')?.textContent || '',
  onlineBtn: !!document.getElementById('onlineBtn'),
  pills: document.querySelectorAll('.mania-pill,.halloween-pill').length,
  carousel: !!document.getElementById('classCards'),
  scene: !!document.getElementById('titleScene'),
  scoreboardBtn: !!document.getElementById('scoreboardBtn'),
  startLabel: document.getElementById('startBtn')?.textContent || ''
}));
if (boot.version !== '0.11.1') throw new Error('version mismatch: ' + boot.version);
if (!/cozy wave RPG/i.test(boot.kicker)) throw new Error('not branded cozy wave RPG: ' + boot.kicker);
if (boot.onlineBtn) throw new Error('retired online button still present');
if (boot.pills) throw new Error('retired holiday/mania UI still present');
if (!boot.carousel || !boot.scene) throw new Error('welcome redesign missing');
if (!boot.scoreboardBtn) throw new Error('scoreboard button missing');
if (!/wash ashore as Firewall/i.test(boot.startLabel)) throw new Error('start button missing class: ' + boot.startLabel);
await page.click('#classNext');
const nextName = await page.textContent('.cf-title h3');
if (nextName.trim() !== 'Verifier') throw new Error('carousel next failed: ' + nextName);
await page.fill('#nameInput', 'Smoke');
await page.click('#startBtn');
await page.waitForTimeout(1400);
const state = await page.evaluate(() => ({ state: game.state, wave: game.wave, ads: monsters.length, cls: player.cls }));
if (state.state !== 'playing' || state.wave !== 1 || state.ads < 1) throw new Error('solo did not start: ' + JSON.stringify(state));
if (netCalls.length) throw new Error('boot/game made network calls: ' + netCalls.join(', '));
if (errors.length) throw new Error('console errors: ' + errors.slice(0, 3).join(' | '));
console.log('smoke ok', JSON.stringify({ boot, state }));
await browser.close();
