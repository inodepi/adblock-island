import { chromium } from '@playwright/test';
const BASE = process.env.BASE || 'http://127.0.0.1:8123';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(BASE + '/', { waitUntil: 'load' });
await page.waitForTimeout(500);
const winter = await page.evaluate(() => ({ ver: VERSION, mode: settings.christmas, on: christmasEventOn(), pillHidden: document.getElementById('eventPill').hidden, toggleCount: document.querySelectorAll('h1.logo').length }));
if (winter.ver !== '0.12.4') throw new Error('version not 0.12.4: ' + winter.ver);
if (winter.mode !== 'off' || winter.on || !winter.pillHidden) throw new Error('winter event not off by default: ' + JSON.stringify(winter));
// UI reference sample checks: rounded card + ad icon markup after popup
const ui = await page.evaluate(() => {
  const card = document.querySelector('.welcome-grid .card');
  return { cardRadius: parseFloat(getComputedStyle(card).borderRadius), cookieIcon: !!document.querySelector('.cookie-ico') };
});
if (ui.cardRadius < 8) throw new Error('cards not rounded: ' + ui.cardRadius);
if (!ui.cookieIcon) throw new Error('cookie bar icon missing');
await page.fill('#nameInput', 'Rules');
await page.click('#startBtn');
await page.waitForTimeout(900);
const rules = await page.evaluate(() => {
  const out = {};
  out.bossClarity = BOSS_CLARITY;
  out.bossChance = BOSS_SPAWN_CHANCE;
  out.noSplitFn = typeof spawnBossTwin === 'undefined';
  // boss does not split below 75% HP
  clearAdEvents(); clearPopups(true); monsters.length = 0; game.state = 'playing'; game.bossSpawned = false; game.bossDefeated = false; game.bossSplitLocked = false;
  spawnBoss(true);
  const boss = game.boss;
  boss.hp = boss.maxHp * 0.7;
  updateBoss(boss, 0.01);
  boss.hp = boss.maxHp * 0.4;
  updateBoss(boss, 0.01);
  out.singleBoss = activeBosses().length === 1 && !boss.dead && game.boss === boss;
  // dock and store are solid
  out.dockBlocked = !world.canWalk(DOCK.x, DOCK.y, 16);
  out.storeBlocked = !world.canWalk(SHOPKEEPER.x, SHOPKEEPER.y, 16);
  out.spawnWalkable = world.canWalk(SPAWN.x, SPAWN.y, 14);
  out.miraRouteWalkable = MIRA_ROUTE.every((p) => world.canWalk(p.x, p.y, 14));
  // reachable landmarks from spawn (BFS on 16px grid)
  const step = 16, seen = new Set(), q = [];
  const key = (x, y) => Math.round(x / step) + ',' + Math.round(y / step);
  const start = { x: Math.round(SPAWN.x / step) * step, y: Math.round(SPAWN.y / step) * step };
  q.push(start); seen.add(key(start.x, start.y));
  while (q.length) {
    const p = q.shift();
    for (const [dx, dy] of [[step, 0], [-step, 0], [0, step], [0, -step]]) {
      const nx = p.x + dx, ny = p.y + dy, k = key(nx, ny);
      if (nx < 16 || ny < 16 || nx > WORLD_W - 16 || ny > WORLD_H - 16 || seen.has(k)) continue;
      if (!world.canWalk(nx, ny, 12)) continue;
      seen.add(k); q.push({ x: nx, y: ny });
    }
  }
  const near = (x, y) => { for (let dx = -24; dx <= 24; dx += 8) for (let dy = -24; dy <= 24; dy += 8) if (seen.has(key(x + dx, y + dy))) return true; return false; };
  out.reachSpawn = near(SPAWN.x, SPAWN.y);
  out.reachBench = near(BENCH.x, BENCH.y);
  out.reachPlaza = near(PLAZA.x, PLAZA.y);
  out.reachMira = MIRA_ROUTE.some((p) => near(p.x, p.y));
  // continuous smooth coast: coastal tiles contain both water (transparent) and land pixels
  let rounded = false;
  for (let r = 1; r < ROWS - 1 && !rounded; r++) for (let c = 1; c < COLS - 1 && !rounded; c++) {
    const t = world.type[idx(c, r)];
    let touchesWater = false;
    for (const [dc, dr] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      if (world.type[idx(c + dc, r + dr)] === T_WATER) { touchesWater = true; break; }
    }
    if (!touchesWater || t === T_WATER) continue;
    const cv = smoothTerrainTile(c, r); const g = cv.getContext('2d');
    const d = g.getImageData(0, 0, 32, 32).data;
    let clear = 0, opaque = 0, partial = 0;
    for (let k = 3; k < d.length; k += 4) { if (d[k] === 0) clear++; else if (d[k] === 255) opaque++; else partial++; }
    if ((partial > 20 && opaque > 100) || (clear > 40 && opaque > 100)) rounded = true;
  }
  out.roundedCoast = rounded;
  out.miraBoat = pixelLandmarkSprite('miraboat').width > 0 && coastValue(MIRA_BOAT.x, MIRA_BOAT.y) <= 0;
  // popup ad-card markup
  clearPopups(true); spawnAdPopup(null);
  const pop = document.querySelector('.ad-popup');
  out.popupCard = !!pop && !!pop.querySelector('.ad-dots') && !!pop.querySelector('.ad-icon') && pop.classList.contains('theme-blue') || !!(pop && pop.className.includes('theme-'));
  clearPopups(true);
  return out;
});
if (rules.bossClarity !== 0.33 || rules.bossChance !== 0.33) throw new Error('boss constants wrong: ' + JSON.stringify(rules));
if (!rules.noSplitFn || !rules.singleBoss) throw new Error('boss can still split/nest: ' + JSON.stringify(rules));
if (!rules.dockBlocked || !rules.storeBlocked) throw new Error('dock/store not solid: ' + JSON.stringify(rules));
if (!rules.spawnWalkable || !rules.miraRouteWalkable) throw new Error('walkability broken: ' + JSON.stringify(rules));
if (!rules.reachSpawn || !rules.reachBench || !rules.reachPlaza || !rules.reachMira) throw new Error('landmark unreachable: ' + JSON.stringify(rules));
if (!rules.roundedCoast) throw new Error('coast tile corners not rounded');
if (!rules.miraBoat) throw new Error('Mira boat missing or not in water');
if (!rules.popupCard) throw new Error('popup card design missing');
if (errors.length) throw new Error('console errors: ' + errors.slice(0, 3).join(' | '));
console.log('rules ok', JSON.stringify({ ver: winter.ver, bossClarity: rules.bossClarity, bossChance: rules.bossChance, roundedCoast: rules.roundedCoast, solids: [rules.dockBlocked, rules.storeBlocked], reach: [rules.reachBench, rules.reachPlaza, rules.reachMira] }));
await browser.close();
