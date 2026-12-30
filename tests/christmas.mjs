import { chromium } from '@playwright/test';
const BASE = process.env.BASE || 'http://127.0.0.1:8123';
const browser = await chromium.launch();
// date boundaries
const p0 = await browser.newPage();
await p0.goto(BASE + '/', { waitUntil: 'load' });
await p0.waitForTimeout(300);
const dates = await p0.evaluate(() => ({
  dec1: christmasInSeason(new Date(2026, 11, 1, 12)),
  dec31: christmasInSeason(new Date(2026, 11, 31, 23)),
  jan6: christmasInSeason(new Date(2027, 0, 6, 12)),
  jan7: christmasInSeason(new Date(2027, 0, 7, 0)),
  nov30: christmasInSeason(new Date(2026, 10, 30, 23))
}));
if (!dates.dec1 || !dates.dec31 || !dates.jan6 || dates.jan7 || dates.nov30) throw new Error('date window wrong: ' + JSON.stringify(dates));
await p0.close();
// default is now OFF (no snow/lights/pill) and old saved "auto" migrates off
const defCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const defPage = await defCtx.newPage();
await defPage.goto(BASE + '/', { waitUntil: 'load' });
await defPage.waitForTimeout(350);
const defState = await defPage.evaluate(() => ({ mode: settings.christmas, on: christmasEventOn(), body: document.body.classList.contains('christmas'), pillHidden: document.getElementById('eventPill').hidden }));
if (defState.mode !== 'off' || defState.on || defState.body || !defState.pillHidden) throw new Error('default winter event not off: ' + JSON.stringify(defState));
await defCtx.close();
const autoCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await autoCtx.addInitScript(() => localStorage.setItem('adblock-island.settings.v0', JSON.stringify({ christmas: 'auto' })));
const autoPage = await autoCtx.newPage();
await autoPage.goto(BASE + '/', { waitUntil: 'load' });
await autoPage.waitForTimeout(350);
const migState = await autoPage.evaluate(() => ({ mode: settings.christmas, on: christmasEventOn(), fixed: settings.xmasDefaultFixed }));
if (migState.mode !== 'off' || migState.on || migState.fixed !== 1) throw new Error('old auto did not migrate off: ' + JSON.stringify(migState));
// explicit auto still works once migrated
await autoPage.evaluate(() => { settings.christmas = 'auto'; saveSettings(); applyEventState(); });
const autoOn = await autoPage.evaluate(() => ({ mode: settings.christmas, on: christmasEventOn() }));
if (autoOn.mode !== 'auto') throw new Error('auto toggle stopped working: ' + JSON.stringify(autoOn));
await autoCtx.close();
// event off by setting: no event visuals, no event rewards
const offCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await offCtx.addInitScript(() => localStorage.setItem('adblock-island.settings.v0', JSON.stringify({ christmas: 'off' })));
const off = await offCtx.newPage();
const offErr = []; off.on('pageerror', (e) => offErr.push(e.message));
await off.goto(BASE + '/', { waitUntil: 'load' });
await off.waitForTimeout(400);
const offBoot = await off.evaluate(() => ({ on: christmasEventOn(), body: document.body.classList.contains('christmas'), pillHidden: document.getElementById('eventPill').hidden }));
if (offBoot.on || offBoot.body || !offBoot.pillHidden) throw new Error('off mode still active: ' + JSON.stringify(offBoot));
await off.fill('#nameInput', 'Scrooge'); await off.click('#startBtn'); await off.waitForTimeout(500);
await off.evaluate(() => { game.wave = 3; waveCleared(3); });
const offRewards = await off.evaluate(() => ({ santa: save.cosmetics.includes('santa_hat'), ach: save.achievements.includes('winter_warmth') }));
if (offRewards.santa || offRewards.ach) throw new Error('event reward unlocked while off: ' + JSON.stringify(offRewards));
if (offErr.length) throw new Error(offErr.join(' | '));
await offCtx.close();
// event on: visuals, toggle UI, rewards, Mira counter
const onCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const on = await onCtx.newPage();
const errs = []; on.on('pageerror', (e) => errs.push(e.message));
await on.goto(BASE + '/', { waitUntil: 'load' });
await on.waitForTimeout(400);
// default auto should reflect actual date; toggle on via settings panel from title
await on.evaluate(() => openPanel('settings'));
await on.waitForTimeout(300);
if (!(await on.locator('[data-xmas]').count())) throw new Error('event selector missing in Settings');
await on.click('[data-xmas="on"]');
await on.waitForTimeout(300);
const onState = await on.evaluate(() => ({ on: christmasEventOn(), body: document.body.classList.contains('christmas'), pillHidden: document.getElementById('eventPill').hidden, stored: JSON.parse(localStorage.getItem('adblock-island.settings.v0') || '{}').christmas }));
if (!onState.on || !onState.body || onState.pillHidden || onState.stored !== 'on') throw new Error('event on state wrong: ' + JSON.stringify(onState));
await on.evaluate(() => closePanel());
await on.fill('#nameInput', 'Cocoa'); await on.click('#startBtn'); await on.waitForTimeout(600);
const started = await on.evaluate(() => ({ state: game.state, body: document.body.classList.contains('christmas'), hasTreeFn: typeof drawXmasTree === 'function', hasSnowFn: typeof drawSnowfall === 'function', xmasChat: Array.isArray(CHAT_XMAS.idle) && CHAT_XMAS.idle.length > 0, xmasAds: AD_TITLES_XMAS.length > 0 }));
if (started.state !== 'playing' || !started.body || !started.hasTreeFn || !started.hasSnowFn || !started.xmasChat || !started.xmasAds) throw new Error('event world not ready: ' + JSON.stringify(started));
// Mira counter shows event looks
await on.evaluate(() => openPanel('dock'));
await on.waitForTimeout(300);
const dock = await on.evaluate(() => ({ count: document.querySelectorAll('.dock-grid .cosmetic').length, text: document.getElementById('modalBody').innerText }));
if (dock.count !== 13 || !/Santa Hat/.test(dock.text) || !/Reindeer Antlers/.test(dock.text)) throw new Error('event looks missing from Mira: ' + JSON.stringify({ count: dock.count }));
await on.evaluate(() => closePanel());
await on.waitForTimeout(250);
// locked event cosmetic can't be equipped before earning
await on.evaluate(() => { selectCosmetic('santa_hat'); });
const lockedEquip = await on.evaluate(() => ({ cos: player.cosmetic, owned: save.cosmetics.includes('santa_hat') }));
if (lockedEquip.owned || lockedEquip.cos === 'santa_hat') throw new Error('locked event look equipped: ' + JSON.stringify(lockedEquip));
// wave 3 unlocks Winter Warmth + Santa Hat, auto-equips
await on.evaluate(() => { game.wave = 3; waveCleared(3); });
const reward3 = await on.evaluate(() => ({ ach: save.achievements.includes('winter_warmth'), owned: save.cosmetics.includes('santa_hat'), cos: player.cosmetic, modal: game.modalType }));
if (!reward3.ach || !reward3.owned || reward3.cos !== 'santa_hat') throw new Error('wave 3 event reward failed: ' + JSON.stringify(reward3));
await on.waitForSelector('.wv-title', { timeout: 4000 });
await on.evaluate(() => { closePanel(); });
await on.waitForTimeout(300);
// wave 10 unlocks Cozy Christmas + Reindeer Antlers
await on.evaluate(() => { game.state = 'playing'; game.modalType = null; game.wave = 10; waveCleared(10); });
const reward10 = await on.evaluate(() => ({ ach: save.achievements.includes('cozy_christmas'), owned: save.cosmetics.includes('reindeer_antlers'), cos: player.cosmetic }));
if (!reward10.ach || !reward10.owned || reward10.cos !== 'reindeer_antlers') throw new Error('wave 10 event reward failed: ' + JSON.stringify(reward10));
// medals exist in gallery data
const medals = await on.evaluate(() => ['winter_warmth', 'cozy_christmas'].map((id) => !!ALL_ACHIEVEMENTS.find((a) => a.id === id)));
if (!medals.every(Boolean)) throw new Error('event medals missing from list');
// toggle off in settings hides event again
await on.evaluate(() => { closePanel(); openPanel('settings'); });
await on.waitForTimeout(300);
await on.click('[data-xmas="off"]');
await on.waitForTimeout(300);
const toggledOff = await on.evaluate(() => ({ on: christmasEventOn(), body: document.body.classList.contains('christmas'), pillHidden: document.getElementById('eventPill').hidden }));
if (toggledOff.on || toggledOff.body || !toggledOff.pillHidden) throw new Error('off toggle failed: ' + JSON.stringify(toggledOff));
if (errs.length) throw new Error(errs.slice(0, 4).join(' | '));
console.log('christmas ok', JSON.stringify({ dates, onState, reward3, reward10 }));
await onCtx.close();
await browser.close();
