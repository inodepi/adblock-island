import { chromium } from '@playwright/test';
const BASE = process.env.BASE || 'http://127.0.0.1:8123';
const browser = await chromium.launch();
const errors = [];
const EXPECT = {
  blocker: 'Firewall', checker: 'Verifier', reader: 'Plaintext', engineer: 'Tinkerer', medic: 'Patcher',
  hacker: 'Glitch Gremlin', streamer: 'Showrunner', archivist: 'Lorekeeper', moderator: 'Arbiter'
};
for (const [id, name] of Object.entries(EXPECT)) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', (e) => errors.push(id + ': ' + e.message));
  await page.goto(BASE + '/', { waitUntil: 'load' });
  await page.waitForTimeout(350);
  await page.evaluate((cid) => selectTitleClass(cid), id);
  const shown = (await page.textContent('.cf-title h3')).trim();
  if (shown !== name) throw new Error(`carousel name mismatch for ${id}: got ${shown}`);
  await page.fill('#nameInput', 'Classy');
  await page.click('#startBtn');
  await page.waitForTimeout(500);
  const meta = await page.evaluate(() => ({ cls: player.cls, name: CLASSES[player.cls].name, state: game.state, wave: game.wave }));
  if (meta.cls !== id || meta.name !== name || meta.state !== 'playing') throw new Error('class start failed: ' + JSON.stringify(meta));
  // fire both skills + attack; small cooldown player can still call functions
  await page.evaluate(() => { useSkill(1); useSkill(2); doAttack(); });
  await page.waitForTimeout(260);
  // give streamer hype and verify empowerment path / other passives basic
  if (id === 'streamer') {
    const hype = await page.evaluate(() => { player.hype = 100; player.skill1Cd = 0; useSkill(1); return player.hype; });
    if (hype >= 100) throw new Error('streamer hype did not consume');
  }
  if (id === 'hacker') {
    await page.evaluate(() => {
      const m = monsters.find((x) => !x.dead); if (m) { m.marked = 3; m.hp = 1; damageMonster(m, 999, { player: true }); }
    });
  }
  await page.waitForTimeout(100);
  await page.close();
}
// Mira wandering + talk
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (e) => errors.push('mira: ' + e.message));
await page.goto(BASE + '/', { waitUntil: 'load' });
await page.waitForTimeout(300);
await page.fill('#nameInput', 'Dockfan');
await page.click('#startBtn');
await page.waitForTimeout(400);
const startX = await page.evaluate(() => { player.x = 1600; player.y = 1200; MIRA.waitT = 0.05; return MIRA.x; });
await page.waitForTimeout(1800);
const later = await page.evaluate(() => ({ x: MIRA.x, y: MIRA.y, moved: MIRA.moving }));
if (Math.abs(later.x - startX) < 3) throw new Error('Mira did not wander: ' + JSON.stringify({ startX, later }));
// teleport near Mira and talk
await page.evaluate(() => { player.x = MIRA.x + 24; player.y = MIRA.y + 10; });
await page.waitForTimeout(500);
const bubble = await page.evaluate(() => ({ bubble: MIRA.bubble, prompt: document.getElementById('interactPrompt').textContent }));
if (!bubble.bubble || !/Mira/i.test(bubble.prompt)) throw new Error('Mira did not greet/prompt: ' + JSON.stringify(bubble));
await page.keyboard.press('f');
await page.waitForTimeout(400);
const panel = await page.evaluate(() => ({ type: game.modalType, title: document.getElementById('modalTitle').textContent }));
if (panel.type !== 'dock' || !/Mira/i.test(panel.title)) throw new Error('F did not open Mira: ' + JSON.stringify(panel));
await page.close();
if (errors.length) throw new Error(errors.slice(0, 4).join(' | '));
console.log('classes ok', Object.keys(EXPECT).length, 'classes + Mira NPC');
await browser.close();
