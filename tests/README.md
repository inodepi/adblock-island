# AdBlock Island tests

Fast Playwright checks for the single-file game. `serve.cjs` serves `index.html` on `http://127.0.0.1:8123`; no API, no Redis, no accounts.

```bash
cd tests
npm install       # once, installs @playwright/test
npx playwright install chromium
bash run.sh
```

| Script | What it proves |
| --- | --- |
| `smoke.mjs` | v0.12.4 boots, cozy wave RPG title, no online button, carousel switches class, solo starts, zero network requests |
| `waves.mjs` | pure ladder: Wave 1..40 threat strictly increases, damage pressure uncapped-ish, retired tiers gone |
| `victory.mjs` | clearing wave 1 shows the full victory banner with 4 stats and fires the victory fanfare, Continue opens the normal clear card, bestWave saves |
| `finds.mjs` | legacy save items migrate, Finds book shows 10 entries/locked states/equip, Mira's counter sells & equips looks, upgrade shop no longer holds cosmetics |
| `classes.mjs` | all 9 renamed classes start and fire both skills without errors, Showrunner Hype and Glitch Gremlin Backdoor run, Mira wanders, hails and opens her counter on F |
| `controller.mjs` | mocked gamepad: title carousel, A start, stick movement + right-stick aim, attacks/skills/dash, hints, Start/B/View/LB, second pad drives local P2, A confirms victory |
| `christmas.mjs` | Dec 1–Jan 6 window, default Off + old auto migration, Off/On/Auto setting, event visuals + Mira event looks, wave 3/10 unlock Winter Warmth + Santa Hat / Cozy Christmas + Reindeer Antlers only while on |
| `ad-timers.mjs` | timed ad events: wave gating, one-at-a-time scheduler, Flash Sale crate attack/reward/timeout, Cookie Consent reject/trap/interact/timeout, Autoplay Billboard Skip ring/projectile/timeout, cleanup |
| `pixel-art.mjs` | v0.12.1 pixel-art overhaul: low-res world/title buffers, pixel map decor/landmark/xmas sprites, 5 monster sprites, timed-ad sprites, 32px tile atlas, battle HUD tabs + move grid, original players/avatars pixelated through low-res buffers, touch hides desktop move grid |
| `rules.mjs` | v0.12.4 rules: winter event default off, boss at 33% clarity / 33% roll / never splits, solid dock & store, reachable landmarks, smooth continuous coast tiles, Mira boat sprite in water, rounded UI/ad-card markup |
| `scoreboard.mjs` | posting defaults off, no requests on boot, board renders mocked top rows and highlights own row, enabling posts current best, later best auto-submits with expected RPC payload |

`PORT` overrides 8123; `BASE` points scripts at another origin. The scoreboard test intercepts Supabase RPCs, so it never touches production.
