import { chromium } from '@playwright/test';
const BASE = process.env.BASE || 'http://127.0.0.1:8123';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await ctx.addInitScript(() => {
  localStorage.setItem('adblock-island.board.v0', JSON.stringify({ clientId: '11111111-2222-4333-8444-555555555555' }));
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const calls = [];
await page.route('**/rest/v1/rpc/**', async (route) => {
  const req = route.request();
  const body = req.postDataJSON ? req.postDataJSON() : {};
  calls.push({ url: req.url(), body, headers: req.headers() });
  if (req.url().endsWith('/get_scoreboard')) {
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([
      { rank: 1, name: 'Nova', cls: 'streamer', wave: 42, achieved_at: '2026-12-18T12:00:00Z', client_tag: 'aaaaaaaa' },
      { rank: 2, name: 'Aster', cls: 'blocker', wave: 31, achieved_at: '2026-12-19T12:00:00Z', client_tag: '55555555' }
    ]) });
  }
  return route.fulfill({ status: 200, contentType: 'application/json', body: 'null' });
});
await page.goto(BASE + '/', { waitUntil: 'load' });
await page.waitForTimeout(600);
if (calls.length) throw new Error('scoreboard called network on boot');
// default off
const off = await page.evaluate(() => ({ on: settings.scoreboard, saved: JSON.parse(localStorage.getItem('adblock-island.settings.v0') || '{}').scoreboard }));
if (off.on) throw new Error('scoreboard posting should default off');
await page.click('#scoreboardBtn');
await page.waitForSelector('.board-row', { timeout: 3000 });
if (calls.length !== 1 || !calls[0].url.endsWith('/get_scoreboard')) throw new Error('expected one get_scoreboard call: ' + JSON.stringify(calls));
if (!calls[0].headers.apikey || !calls[0].headers.authorization) throw new Error('missing apikey/auth headers');
const rowCount = await page.locator('.board-row').count();
if (rowCount !== 2) throw new Error('expected 2 rows, got ' + rowCount);
const mine = await page.locator('.board-row.mine').textContent();
if (!/Aster/.test(mine) || !/you/.test(mine) || !/Wave 31/.test(mine)) throw new Error('mine row wrong: ' + mine);
const first = await page.locator('.board-row').first().textContent();
if (!/Nova/.test(first) || !/Showrunner/.test(first) || !/Wave 42/.test(first)) throw new Error('top row wrong: ' + first);
// hint shows posting off
if (!(await page.locator('.board-hint').textContent()).includes('Posting is off')) throw new Error('missing posting off hint');
await page.click('[data-panel-action="close"]');
await page.waitForTimeout(250);
// set a best wave, enable toggle in settings -> submits immediately
await page.evaluate(() => { save.bestWave = 7; save.name = 'Aster'; persistSave(); openPanel('settings'); });
await page.waitForTimeout(300);
await page.click('[data-toggle="scoreboard"]');
await page.waitForTimeout(400);
const submit = calls.find((c) => c.url.endsWith('/submit_score'));
if (!submit) throw new Error('enabling did not submit current best');
if (submit.body.p_wave !== 7 || submit.body.p_name !== 'Aster' || submit.body.p_cls !== 'blocker' || submit.body.p_client !== '11111111-2222-4333-8444-555555555555') {
  throw new Error('bad submit body: ' + JSON.stringify(submit.body));
}
// auto-submit on next best
await page.evaluate(() => { save.bestWave = 8; submitScoreIfEnabled(); });
await page.waitForTimeout(300);
const submits = calls.filter((c) => c.url.endsWith('/submit_score'));
if (submits.length !== 2 || submits[1].body.p_wave !== 8) throw new Error('auto submit failed: ' + JSON.stringify(submits.map((s) => s.body)));
const savedOn = await page.evaluate(() => JSON.parse(localStorage.getItem('adblock-island.settings.v0') || '{}').scoreboard);
if (!savedOn) throw new Error('scoreboard setting not persisted');
if (errors.length) throw new Error(errors.join(' | '));
console.log('scoreboard ok', JSON.stringify({ rows: rowCount, submits: submits.map((s) => s.body.p_wave) }));
await browser.close();
