import { chromium } from '@playwright/test';
const BASE = process.env.BASE || 'http://127.0.0.1:8123';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await ctx.addInitScript(() => {
  const mkPad = (index) => ({
    index, id: 'Mock Controller (STANDARD GAMEPAD Vendor: 0000 Product: 0001)', mapping: 'standard', connected: true,
    axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 }))
  });
  const pads = [mkPad(0), mkPad(1)];
  pads[1].connected = false;
  navigator.getGamepads = () => pads.filter((p) => p.connected);
  window.__pads = pads;
  window.__padAxes = (i, axes) => { pads[i].axes = axes; };
  window.__padBtn = (i, idx, down) => { pads[i].buttons[idx] = { pressed: !!down, value: down ? 1 : 0 }; };
  window.__padConnect = (i, on) => { pads[i].connected = !!on; };
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(BASE + '/', { waitUntil: 'load' });
await page.waitForTimeout(500);
// title: D-pad right switches class, left stick right switches again, A starts
const before = (await page.textContent('.cf-title h3')).trim();
if (before !== 'Firewall') throw new Error('unexpected starting class: ' + before);
await page.evaluate(() => window.__padBtn(0, 15, true));
await page.waitForTimeout(120);
await page.evaluate(() => window.__padBtn(0, 15, false));
await page.waitForTimeout(100);
const afterDpad = (await page.textContent('.cf-title h3')).trim();
if (afterDpad !== 'Verifier') throw new Error('dpad carousel failed: ' + afterDpad);
await page.evaluate(() => window.__padAxes(0, [0.9, 0, 0, 0]));
await page.waitForTimeout(120);
await page.evaluate(() => window.__padAxes(0, [0, 0, 0, 0]));
await page.waitForTimeout(80);
const afterStick = (await page.textContent('.cf-title h3')).trim();
if (afterStick === afterDpad) throw new Error('stick carousel failed: ' + afterStick);
// local co-op on before starting
await page.click('#coopBtn');
// A starts
await page.evaluate(() => window.__padBtn(0, 0, true));
await page.waitForTimeout(100);
await page.evaluate(() => window.__padBtn(0, 0, false));
await page.waitForTimeout(400);
let st = await page.evaluate(() => ({ state: game.state, coop: game.coop, human: bots.filter((b) => b.human).length }));
if (st.state !== 'playing' || !st.coop || st.human !== 1) throw new Error('A did not start local co-op: ' + JSON.stringify(st));
// movement with left stick
const x0 = await page.evaluate(() => player.x);
await page.evaluate(() => window.__padAxes(0, [1, 0, 0, 0]));
await page.waitForTimeout(450);
await page.evaluate(() => window.__padAxes(0, [0, 0, 0, 0]));
await page.waitForTimeout(80);
const x1 = await page.evaluate(() => player.x);
if (x1 - x0 < 15) throw new Error('left stick did not move player: ' + x0 + ' -> ' + x1);
// right stick aim
await page.evaluate(() => window.__padAxes(0, [0, 0, 1, 0]));
await page.waitForTimeout(180);
const facing = await page.evaluate(() => ({ facing: player.facing, aimActive: input.pad.aimActive }));
await page.evaluate(() => window.__padAxes(0, [0, 0, 0, 0]));
if (!facing.aimActive || Math.abs(facing.facing) > 0.2) throw new Error('right stick aim failed: ' + JSON.stringify(facing));
// buttons: A attack, X skill1, Y skill2, B dash
const tap = async (idx) => {
  await page.evaluate((i) => window.__padBtn(0, i, true), idx);
  await page.waitForTimeout(80);
  await page.evaluate((i) => window.__padBtn(0, i, false), idx);
  await page.waitForTimeout(50);
};
await page.evaluate(() => { player.atkCd = 0; player.skill1Cd = 0; player.skill2Cd = 0; player.dashCd = 0; });
await tap(0);
let cds = await page.evaluate(() => ({ atk: player.atkCd, s1: player.skill1Cd, s2: player.skill2Cd, dash: player.dashCd }));
if (!(cds.atk > 0)) throw new Error('A attack failed: ' + JSON.stringify(cds));
await tap(2);
cds = await page.evaluate(() => ({ s1: player.skill1Cd }));
if (!(cds.s1 > 0)) throw new Error('X skill 1 failed');
await tap(3);
cds = await page.evaluate(() => ({ s2: player.skill2Cd }));
if (!(cds.s2 > 0)) throw new Error('Y skill 2 failed');
await tap(1);
cds = await page.evaluate(() => ({ dash: player.dashCd }));
if (!(cds.dash > 0)) throw new Error('B dash failed');
// hints switched to controller labels
const hint = await page.textContent('#hintBar');
if (!/LB/.test(hint) || !/bonk/i.test(hint)) throw new Error('controller hint bar not active: ' + hint);
// Start pauses, B closes
await tap(9);
await page.waitForTimeout(150);
if ((await page.evaluate(() => game.modalType)) !== 'pause') throw new Error('Start did not open pause');
await tap(1);
await page.waitForTimeout(300);
if ((await page.evaluate(() => game.modalType)) !== null) throw new Error('B did not close pause');
// View opens Finds, B closes
await tap(8);
await page.waitForTimeout(200);
if ((await page.evaluate(() => game.modalType)) !== 'finds') throw new Error('View did not open Finds');
await tap(1);
await page.waitForTimeout(300);
// LB interact near Mira opens counter: teleport near Mira then LB
await page.evaluate(() => { player.x = MIRA.x + 10; player.y = MIRA.y + 10; });
await page.waitForTimeout(200);
await tap(4);
await page.waitForTimeout(300);
const miraState = await page.evaluate(() => ({ modal: game.modalType, state: game.state, dist: Math.hypot(player.x - MIRA.x, player.y - MIRA.y), near: nearDock(), dead: player.dead, hp: player.hp, x: player.x, y: player.y, mx: MIRA.x, my: MIRA.y }));
if (miraState.modal !== 'dock') throw new Error('LB did not interact with Mira: ' + JSON.stringify(miraState));
await tap(1);
await page.waitForTimeout(300);
// second controller drives player 2
const p2x0 = await page.evaluate(() => { const b = bots.find((x) => x.human); return b ? b.x : null; });
if (p2x0 == null) throw new Error('no local co-op partner');
await page.evaluate(() => { window.__padConnect(1, true); window.__padAxes(1, [1, 0, 0, 0]); });
await page.waitForTimeout(500);
await page.evaluate(() => window.__padAxes(1, [0, 0, 0, 0]));
await page.waitForTimeout(100);
const p2x1 = await page.evaluate(() => bots.find((x) => x.human).x);
if (Math.abs(p2x1 - p2x0) < 10) throw new Error('second controller did not move P2: ' + p2x0 + ' -> ' + p2x1);
// title level: confirm victory banner and wave card via A (simulate clear)
await page.evaluate(() => { if (game.modalType) closePanel(); game.wave = 1; waveCleared(1); });
await page.waitForSelector('.wv-title', { timeout: 4000 });
await tap(0);
await page.waitForTimeout(500);
if ((await page.evaluate(() => game.modalType)) !== 'wave') throw new Error('A did not confirm victory Continue to wave card');
if (errors.length) throw new Error(errors.slice(0, 4).join(' | '));
console.log('controller ok', JSON.stringify({ afterDpad, afterStick, hint, p2Delta: Math.round(p2x1 - p2x0) }));
await browser.close();
