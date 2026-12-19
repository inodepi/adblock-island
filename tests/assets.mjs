import { chromium } from '@playwright/test';
const BASE = process.env.BASE || 'http://127.0.0.1:8123';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [], failed = [], assets = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('request', (r) => { if (r.url().includes('/assets/')) assets.push(r.url()); });
page.on('response', (r) => { if (r.url().includes('/assets/') && r.status() >= 400) failed.push(r.status() + ' ' + r.url()); });
await page.goto(BASE + '/', { waitUntil: 'load' });
await page.waitForTimeout(400);
const ver = await page.evaluate(() => VERSION);
if (ver !== '0.11.3') throw new Error('version not 0.11.3: ' + ver);
// verify key asset URLs are reachable
const checks = await page.evaluate(async () => {
  const paths = [
    'assets/cc0/tiles/towerDefense_tile130.png', 'assets/cc0/tiles/towerDefense_tile226.png',
    'assets/cc0/fx/slash_02.png', 'assets/cc0/fx/magic_01.png', 'assets/cc0/fx/smoke_01.png',
    'assets/cc0/audio/ui/click_001.ogg', 'assets/cc0/audio/sfx80/spell_01.ogg', 'assets/cc0/audio/rpg/cloth1.ogg',
    'assets/cc0/audio/music/island_loop.ogg', 'assets/cc0/audio/music/waves.ogg',
    'assets/cc0/title/beach_menu.jpg'
  ];
  const out = [];
  for (const p of paths) {
    const r = await fetch(p);
    out.push([p, r.status, (await r.arrayBuffer()).byteLength]);
  }
  return out;
});
for (const [p, status, len] of checks) {
  if (status !== 200 || len < 100) throw new Error('asset bad: ' + p + ' ' + status + ' ' + len);
}
await page.fill('#nameInput', 'Scenery');
await page.click('#startBtn');
await page.waitForTimeout(1300);
await page.evaluate(() => { doAttack(); useSkill(1); useSkill(2); audio.sfx('coin'); audio.sfx('heal'); });
await page.waitForTimeout(600);
const info = await page.evaluate(() => {
  const at = (x, y) => world.tileAt(x, y);
  const pts = { spawn: SPAWN, bench: BENCH, plaza: PLAZA, dock: DOCK, mira: SHOPKEEPER, lookout: LOOKOUT };
  const can = {};
  for (const [k, p] of Object.entries(pts)) can[k] = world.canWalk(p.x, p.y, 16);
  // BFS across walkable tile centers from spawn
  const start = [Math.floor(SPAWN.x / TILE), Math.floor(SPAWN.y / TILE)];
  const seen = new Set([start.join(',')]); const q = [start];
  while (q.length) {
    const [c, r] = q.shift();
    for (const [dc, dr] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nc = c + dc, nr = r + dr, key = nc + ',' + nr;
      if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS || seen.has(key)) continue;
      if (!world.canWalk((nc + .5) * TILE, (nr + .5) * TILE, 12)) continue;
      seen.add(key); q.push([nc, nr]);
    }
  }
  const reach = {};
  for (const [k, p] of Object.entries(pts)) reach[k] = seen.has(Math.floor(p.x / TILE) + ',' + Math.floor(p.y / TILE));
  // corruption only on land
  let badCorrupt = 0;
  for (let i = 0; i < world.corrupt.length; i++) if (world.type[i] === T_WATER && world.corrupt[i] > 0) badCorrupt++;
  // solid props block movement
  const blocker = world.blockers[0];
  const blocked = blocker ? !world.canWalk(blocker.x, blocker.y, 14) : false;
  const cc0Props = world.decor.filter((d) => d.kind === 'cc0').length;
  const loadedImgs = Object.values(cc0ImgCache).filter((im) => cc0Ready(im)).length;
  const requestedImgs = Object.keys(cc0ImgCache).length;
  const titleBg = getComputedStyle(document.querySelector('#titleScreen'), '::after').backgroundImage;
  return {
    titleBg: titleBg.includes('beach_menu.jpg'),
    types: { spawn: at(SPAWN.x, SPAWN.y), bench: at(BENCH.x, BENCH.y), plaza: at(PLAZA.x, PLAZA.y), dock: at(DOCK.x, DOCK.y), mira: at(SHOPKEEPER.x, SHOPKEEPER.y), lookout: at(LOOKOUT.x, LOOKOUT.y), pond: at(2260, 1300) },
    can, reach, badCorrupt, blocker, blocked, cc0Props,
    uniqueTiles: new Set(world.tileImg).size,
    loadedImgs, requestedImgs, fx: visualFx.length,
    fileMusic: !!(audio.fileMusicEl && audio.fileMusicEl.src.includes('island_loop.ogg')),
    ambient: !!(audio.ambientEl && audio.ambientEl.src.includes('waves.ogg')),
    samples: Object.keys(audio.samplePools).length,
    clarity: world.cleansePercent(),
    blockers: world.blockers.length
  };
});
if (!info.titleBg) throw new Error('painted main-menu backdrop is not applied');
if (info.types.pond !== 0) throw new Error('pond is not water');
if (info.types.spawn === 0 || info.types.dock === 0 || info.types.mira === 0 || info.types.bench === 0 || info.types.plaza === 0 || info.types.lookout === 0) throw new Error('landmark on water: ' + JSON.stringify(info.types));
for (const k of ['spawn', 'bench', 'plaza', 'dock', 'mira', 'lookout']) {
  if (!info.can[k]) throw new Error(k + ' not walkable');
  if (!info.reach[k]) throw new Error(k + ' unreachable from spawn');
}
if (info.badCorrupt) throw new Error('corruption on water cells: ' + info.badCorrupt);
if (!info.blocker || !info.blocked) throw new Error('solid prop collision missing');
if (info.cc0Props < 80) throw new Error('too few CC0 props: ' + info.cc0Props);
if (info.uniqueTiles < 20) throw new Error('terrain tiles not autotiled: ' + info.uniqueTiles);
if (info.loadedImgs < 20 || info.loadedImgs < info.requestedImgs - 2) throw new Error('CC0 tile images not loaded: ' + info.loadedImgs + '/' + info.requestedImgs);
if (!info.fx || info.fx < 1) throw new Error('visual FX did not fire');
if (!info.fileMusic || !info.ambient) throw new Error('CC0 music/ambience elements missing');
if (info.samples < 2) throw new Error('CC0 SFX samples not played: ' + info.samples);
if (info.clarity < 0.35 || info.clarity > 0.66) throw new Error('starting clarity odd: ' + info.clarity);
if (failed.length) throw new Error('asset requests failed: ' + failed.join(' | '));
if (errors.length) throw new Error('console errors: ' + errors.slice(0, 3).join(' | '));
console.log('assets ok', JSON.stringify({ assetsLoaded: assets.length, ...info }));
await browser.close();
