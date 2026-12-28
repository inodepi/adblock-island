import { chromium } from '@playwright/test';
const BASE = process.env.BASE || 'http://127.0.0.1:8123';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await ctx.addInitScript(() => {
  localStorage.setItem('adblock-island.settings.v0', JSON.stringify({ christmas: 'off' }));
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(BASE + '/', { waitUntil: 'load' });
await page.waitForTimeout(500);
await page.fill('#nameInput', 'Timers');
await page.click('#startBtn');
await page.waitForTimeout(800);

const out = await page.evaluate(() => {
  const res = {};
  const origCls = player.cls;
  const reset = (wave = 1) => {
    clearAdEvents();
    clearPopups(true);
    monsters.length = 0;
    hazards.length = 0;
    game.state = 'playing';
    game.waveState = 'fight';
    game.modalType = null;
    game.wave = wave;
    game.adEventT = 999;
    game.adEventIdx = 0;
    player.cls = origCls;
    player.dead = false;
    player.hp = player.maxHp;
    player.invuln = 0;
    player.marked = 0;
    player.x = SPAWN.x; player.y = SPAWN.y;
    input.mouse.active = false;
    input.keys = Object.create(null);
  };

  // wave 1: no timed ad events
  reset(1);
  game.adEventT = 0;
  updateAdEvents(0.01);
  res.wave1None = adEvents.length === 0;

  // wave 2: scheduler spawns a Flash Sale crate; one event at a time
  reset(2);
  game.adEventT = 0;
  updateAdEvents(0.01);
  const sale = adEvents[0];
  res.saleSpawn = !!sale && sale.kind === 'sale' && adEvents.length === 1 && world.canWalk(sale.x, sale.y, 18) && sale.life > 5 && sale.life <= 5.5;
  game.adEventT = 0;
  updateAdEvents(0.01);
  res.oneAtATime = adEvents.length === 1 && adEvents[0] === sale;

  // attack closes the crate (blocker swing), rewards Joy, cleanses and hits nearby ads
  player.cls = 'blocker';
  player.facing = 0;
  player.atkCd = 0;
  sale.x = player.x + 50; sale.y = player.y;
  sale.pseudo.x = sale.x; sale.pseudo.y = sale.y;
  const dummy = spawnMonster('popimp', { x: player.x + 64, y: player.y + 18, force: true });
  dummy.spawnT = 0; dummy.hp = dummy.maxHp = 300;
  const joy0 = player.joy;
  doAttack();
  res.saleHit = adEvents.length === 0 && player.joy > joy0 && dummy.hp < dummy.maxHp;
  monsters.length = 0;

  // interact (F / LB) also closes a nearby Flash Sale crate
  reset(2);
  const saleInteract = spawnAdEvent('sale');
  player.x = saleInteract.x + 30; player.y = saleInteract.y;
  const joyInt = player.joy;
  interactBench();
  res.saleInteract = adEvents.length === 0 && player.joy > joyInt;

  // letting the Flash Sale expire damages + marks
  reset(2);
  player.hp = player.maxHp; player.invuln = 0; player.marked = 0;
  const saleFail = spawnAdEvent('sale');
  saleFail.life = 0.01;
  updateAdEvents(0.05);
  res.saleFail = adEvents.length === 0 && player.hp < player.maxHp && player.marked >= 2.5;

  // wave 3: cookie consent bar spawns, reject button closes it with Joy
  reset(3);
  game.adEventT = 0;
  game.adEventIdx = 1; // sale, cookie -> cookie
  updateAdEvents(0.01);
  const cookie = adEvents[0];
  res.cookieSpawn = !!cookie && cookie.kind === 'cookie' && !ui.cookieBar.classList.contains('hidden') && ui.cookieTime.textContent === '6s';
  const joy1 = player.joy;
  ui.cookieReject.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
  res.cookieReject = adEvents.length === 0 && ui.cookieBar.classList.contains('hidden') && player.joy > joy1;

  // accept trap damages + marks 4s
  reset(3);
  spawnAdEvent('cookie');
  player.hp = player.maxHp; player.invuln = 0; player.marked = 0;
  ui.cookieAccept.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
  res.cookieAccept = adEvents.length === 0 && ui.cookieBar.classList.contains('hidden') && player.hp < player.maxHp && player.marked >= 4;

  // interact (F / LB) rejects the bar first, even near the bench
  reset(3);
  spawnAdEvent('cookie');
  player.x = BENCH.x - 26; player.y = BENCH.y + 10;
  const joy2 = player.joy;
  interactBench();
  res.cookieInteract = adEvents.length === 0 && ui.cookieBar.classList.contains('hidden') && game.state === 'playing' && game.modalType === null && player.joy > joy2;

  // cookie timeout = forced consent damage + mark
  reset(3);
  player.hp = player.maxHp; player.invuln = 0; player.marked = 0;
  const cookieFail = spawnAdEvent('cookie');
  cookieFail.life = 0.01;
  updateAdEvents(0.05);
  res.cookieFail = adEvents.length === 0 && ui.cookieBar.classList.contains('hidden') && player.hp < player.maxHp && player.marked >= 3;

  // wave 4: billboard spawns with a walkable Skip ring; standing in it skips the ad
  reset(4);
  game.adEventT = 0;
  game.adEventIdx = 2; // sale, cookie, billboard -> billboard
  updateAdEvents(0.01);
  const bb = adEvents[0];
  res.billboardSpawn = !!bb && bb.kind === 'billboard' && world.canWalk(bb.x, bb.y, 18) && world.canWalk(bb.skipX, bb.skipY, 18) && bb.skipHold > 0.4;
  player.x = bb.skipX; player.y = bb.skipY;
  const joy3 = player.joy;
  updateAdEvents(bb.skipHold + 0.05);
  res.billboardSkip = adEvents.length === 0 && player.joy > joy3;

  // billboard timeout damages + marks
  reset(4);
  player.hp = player.maxHp; player.invuln = 0; player.marked = 0;
  const bbFail = spawnAdEvent('billboard');
  bbFail.life = 0.01;
  updateAdEvents(0.05);
  res.billboardFail = adEvents.length === 0 && player.hp < player.maxHp && player.marked >= 3;

  // projectile classes close a world event through projectile collision
  reset(4);
  player.cls = 'checker';
  player.facing = 0;
  player.atkCd = 0;
  const bbProj = spawnAdEvent('billboard');
  bbProj.x = player.x + 180; bbProj.y = player.y;
  bbProj.pseudo.x = bbProj.x; bbProj.pseudo.y = bbProj.y;
  bbProj.skipX = player.x + 280; bbProj.skipY = player.y;
  doAttack();
  updateProjectiles(0.15);
  updateProjectiles(0.15);
  res.projectileHit = adEvents.length === 0;

  // clearAdEvents wipes everything and hides the bar
  reset(1);
  spawnAdEvent('cookie');
  clearAdEvents();
  res.cleanup = adEvents.length === 0 && ui.cookieBar.classList.contains('hidden');

  clearAdEvents();
  player.cls = origCls;
  game.state = 'playing';
  game.waveState = 'cleared';
  return res;
});

for (const [k, v] of Object.entries(out)) if (!v) throw new Error('failed check: ' + k + ' ' + JSON.stringify(out));
if (errors.length) throw new Error('console errors: ' + errors.slice(0, 3).join(' | '));
console.log('ad-timers ok', JSON.stringify(out));
await browser.close();
