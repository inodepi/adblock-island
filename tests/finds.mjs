import { chromium } from '@playwright/test';
const BASE = process.env.BASE || 'http://127.0.0.1:8123';
const browser = await chromium.launch();
const errors = [];
// legacy save migration: old save with items but no finds map
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await ctx.addInitScript(() => {
  localStorage.setItem('adblock-island.settings.v0', JSON.stringify({ christmas: 'off' }));
  if (!localStorage.getItem('adblock-island.save.v0')) {
    localStorage.setItem('adblock-island.save.v0', JSON.stringify({
      name: 'Oldbie', cls: 'reader', cosmetics: ['none', 'scarf'], equipped: 'scarf',
      items: ['spare_broom', 'spare_broom', 'wool_blanket'], achievements: [], stats: { tiles: 9 }
    }));
  }
});
const page = await ctx.newPage();
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(BASE + '/', { waitUntil: 'load' });
await page.waitForTimeout(500);
await page.fill('#nameInput', 'Finder');
await page.click('#startBtn');
await page.waitForTimeout(800);
const legacy = await page.evaluate(() => ({ broom: itemCount('spare_broom'), blanket: itemCount('wool_blanket'), finds: Object.keys(save.finds).sort(), cls: save.cls }));
if (legacy.broom !== 2 || legacy.blanket !== 1) throw new Error('legacy counts lost: ' + JSON.stringify(legacy));
if (!legacy.finds.includes('spare_broom')) throw new Error('legacy finds not migrated');
// finds panel from pause
await page.keyboard.press('Escape');
await page.waitForTimeout(350);
const findsBtn = page.locator('[data-panel-action="finds"]');
if (!(await findsBtn.count())) throw new Error('pause Finds button missing');
await findsBtn.click();
await page.waitForTimeout(350);
const prog = await page.textContent('.fp-pill');
if (prog.trim() !== 'Finds 2/10') throw new Error('bad finds progress: ' + prog);
const locked = await page.locator('.find-card.locked').count();
if (locked !== 8) throw new Error('expected 8 locked, got ' + locked);
// drop cosmetics are in catalog with locked state until unlocked; shell was in legacy items but not cosmetics, equip should be absent until unlocked
const equips = await page.locator('.find-equip').count();
if (equips !== 0) throw new Error('unowned drop cosmetic showed equip');
await page.keyboard.press('Escape');
await page.waitForTimeout(250);
// unlock drop cosmetic as a real reward
const unlocked = await page.evaluate(() => {
  save.cosmetics.push('shell_necklace');
  save.cosmetics.push('flower_crown');
  // add item record if missing
  if (!itemCount('flower_crown')) save.items.push('flower_crown');
  save.finds['flower_crown'] = { firstWave: 4, firstAt: Date.now() - 86400000 };
  player.joy = 200;
  openPanel('finds');
  return findsOwnedCount();
});
if (unlocked !== 3) throw new Error('owned count wrong: ' + unlocked);
await page.waitForTimeout(250);
const equipBtn = page.locator('[data-equip="flower_crown"]');
if (!(await equipBtn.count())) throw new Error('equip button missing for owned cosmetic');
await equipBtn.click();
await page.waitForTimeout(250);
if ((await page.evaluate(() => player.cosmetic)) !== 'flower_crown') throw new Error('equip failed');
// Mira's counter
await page.evaluate(() => openPanel('dock'));
await page.waitForTimeout(300);
const dockTitle = await page.textContent('#modalTitle');
if (!/Mira/i.test(dockTitle)) throw new Error('dock title not Mira: ' + dockTitle);
const courtGrid = await page.locator('.dock-grid .cosmetic').count();
if (courtGrid !== 11) throw new Error('expected 11 looks at Mira, got ' + courtGrid);
const quote = await page.textContent('.mira-quote p');
if (!quote || quote.length < 9) throw new Error('missing Mira greeting');
await page.click('[data-cos="sunhat"]');
await page.waitForTimeout(300);
const after = await page.evaluate(() => ({ eq: player.cosmetic, owned: save.cosmetics.includes('sunhat'), joy: Math.round(player.joy) }));
if (!after.owned || after.eq !== 'sunhat' || after.joy >= 200) throw new Error('Mira purchase failed: ' + JSON.stringify(after));
await page.click('[data-panel-action="close"]');
await page.waitForTimeout(200);
// Upgrade panel no longer holds cosmetics
await page.evaluate(() => openPanel('upgrades'));
await page.waitForTimeout(250);
if (await page.locator('#modalBody .cosmetic').count()) throw new Error('cosmetics still in upgrade shop');
await page.evaluate(() => openPanel('finds'));
await page.waitForTimeout(250);
// find card visual details
const card = await page.evaluate(() => {
  const el = document.querySelector('.find-card.rarity-rare:not(.locked)');
  return el ? { text: el.innerText, canvas: !!el.querySelector('canvas') } : null;
});
if (!card || !card.canvas) throw new Error('rare cosmetic card not rendered');
if (errors.length) throw new Error(errors.join(' | '));
console.log('finds ok', JSON.stringify({ prog, locked, unlocked, after }));
await browser.close();
