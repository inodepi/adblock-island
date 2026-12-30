import { chromium } from '@playwright/test';
const BASE = process.env.BASE || 'http://127.0.0.1:8123';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await ctx.addInitScript(() => localStorage.setItem('adblock-island.settings.v0', JSON.stringify({ christmas: 'off' })));
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(BASE + '/', { waitUntil: 'load' });
await page.waitForTimeout(500);
const title = await page.evaluate(() => {
  const cv = document.querySelector('#titleScene');
  const r = cv.getBoundingClientRect();
  return {
    ver: VERSION,
    backingW: cv.width, cssW: r.width, backingH: cv.height, cssH: r.height,
    img: getComputedStyle(cv).imageRendering,
    radius: getComputedStyle(document.documentElement).getPropertyValue('--radius').trim()
  };
});
if (title.ver !== '0.12.3') throw new Error('version not 0.12.3: ' + title.ver);
if (title.backingW > Math.ceil(title.cssW / 2) + 1 || title.backingH > Math.ceil(title.cssH / 2) + 1) throw new Error('title canvas not pixelated: ' + JSON.stringify(title));
if (title.img !== 'pixelated') throw new Error('title canvas image-rendering not pixelated: ' + title.img);
await page.fill('#nameInput', 'PixelTest');
await page.click('#startBtn');
await page.waitForTimeout(1400);
const info = await page.evaluate(() => {
  const decorKinds = ['tree', 'palm', 'bush', 'rock', 'flower', 'tuft', 'shell', 'pebble', 'mushroom', 'umbrella', 'lighthouse', 'arcade', 'sign', 'lantern'];
  const decor = decorKinds.map((k) => [k, pixelDecorSprite(k, 0, 0).width, pixelDecorSprite(k, 0, 0).height]);
  const landmarks = ['wall', 'bench', 'dock', 'stall'].map((k) => [k, pixelLandmarkSprite(k).width, pixelLandmarkSprite(k).height]);
  const xmas = [pixelXmasSprite('tree').width, pixelXmasSprite('gift').width];
  const mons = ['popimp', 'behemoth', 'mimic', 'banner', 'algorithm'].map((t) => [t, pixelMonsterSprite(t).width, pixelMonsterSprite(t).height]);
  const ads = [pixelAdSprite('sale').width, pixelAdSprite('billboard').width];
  const tiles = [
    pixelTileSprite(T_GRASS, 0).width, pixelTileSprite(T_MEADOW, 1).width,
    pixelTileSprite(T_SAND, 2).width, pixelTileSprite(T_PATH, 3).width, pixelTileSprite(T_PLAZA, 0).width
  ];
  const pb = ensurePixelBuf(window.innerWidth, window.innerHeight);
  const action = document.querySelector('.actionbar');
  const btns = [...document.querySelectorAll('.action-btn')];
  const style = getComputedStyle(action);
  document.body.classList.add('touch');
  const touchDisplay = getComputedStyle(action).display;
  document.body.classList.remove('touch');
  const sale = spawnAdEvent('sale');
  const labelOk = !!sale && !!document.querySelector('.hint-bar');
  clearAdEvents();
  return {
    gameImg: getComputedStyle(document.querySelector('#game')).imageRendering,
    bufW: pb.canvas.width, bufH: pb.canvas.height, winW: innerWidth, winH: innerHeight,
    decor, landmarks, xmas, mons, ads, tiles, playerVector: drawPlayer.toString().includes('drawVectorHeroPixelated'), heroResample: drawVectorHeroPixelated.toString().includes('drawHeroBody'), avatarPixelatedVector: drawAvatarPortrait.toString().includes('drawAvatarPortraitVector'),
    playerTab: getComputedStyle(document.querySelector('.player-card'), '::before').content,
    waveTab: getComputedStyle(document.querySelector('.wave-card'), '::before').content,
    actionDisplay: style.display, actionCols: style.gridTemplateColumns.split(' ').length,
    names: btns.map((b) => (b.querySelector('.act-name') || {}).textContent || '').filter(Boolean),
    touchDisplay, labelOk,
    border: getComputedStyle(document.querySelector('.player-card')).borderRadius
  };
});
if (info.gameImg !== 'pixelated') throw new Error('game canvas not pixelated');
if (info.bufW > Math.ceil(info.winW / 2) + 1 || info.bufH > Math.ceil(info.winH / 2) + 1) throw new Error('world buffer not low-res: ' + JSON.stringify({w:info.bufW,h:info.bufH}));
if (info.decor.length !== 14 || info.decor.some(([, w, h]) => !(w > 0 && h > 0))) throw new Error('map decor sprites missing: ' + JSON.stringify(info.decor));
if (info.landmarks.length !== 4 || info.landmarks.some(([, w, h]) => !(w > 0 && h > 0))) throw new Error('landmark sprites missing: ' + JSON.stringify(info.landmarks));
if (info.xmas.some((w) => !(w > 0))) throw new Error('xmas sprites missing');
if (!info.playerVector || !info.heroResample) throw new Error('player should use the original vector art nearest-pixelated');
if (!info.avatarPixelatedVector) throw new Error('avatar should use the pixelated vector portrait wrapper');
if (info.mons.some(([, w, h]) => !(w > 0 && h > 0)) || info.mons.length !== 5) throw new Error('monster sprites missing');
if (info.ads.some((w) => !(w > 0))) throw new Error('timed ad sprites missing');
if (info.tiles.some((w) => w !== 32)) throw new Error('tile sprites bad: ' + JSON.stringify(info.tiles));
if (!/PLAYER/i.test(info.playerTab) || !/ENCOUNTER/i.test(info.waveTab)) throw new Error('battle tabs missing: ' + info.playerTab + '/' + info.waveTab);
if (info.actionDisplay !== 'grid' || info.names.length !== 4) throw new Error('battle move grid missing: ' + JSON.stringify([info.actionDisplay, info.names]));
if (info.touchDisplay !== 'none') throw new Error('desktop move grid not hidden on touch: ' + info.touchDisplay);
if (parseFloat(info.border) > 14) throw new Error('battle box radius too round: ' + info.border);
if (errors.length) throw new Error('console errors: ' + errors.slice(0, 3).join(' | '));
console.log('pixel-art ok', JSON.stringify({ ver: title.ver, decor: info.decor.length, landmarks: info.landmarks.length, monsters: info.mons.length, ads: info.ads.length, tiles: info.tiles.length, moves: info.names }));
await browser.close();
