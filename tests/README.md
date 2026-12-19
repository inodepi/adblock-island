# AdBlock Island tests

Fast Playwright checks for the game and its CC0 assets. `serve.cjs` serves `index.html` on `http://127.0.0.1:8123`; no API, no Redis, no accounts.

```bash
cd tests
npm install       # once, installs @playwright/test
npx playwright install chromium
bash run.sh
```

| Script | What it proves |
| --- | --- |
| `smoke.mjs` | v0.11.0 boots, cozy wave RPG title, no online button, carousel switches class, solo starts, zero network requests |
| `waves.mjs` | pure ladder: Wave 1..40 threat strictly increases, damage pressure uncapped-ish, retired tiers gone |
| `victory.mjs` | clearing wave 1 shows the full victory banner with 4 stats, Continue opens the normal clear card, bestWave saves |
| `finds.mjs` | legacy save items migrate, Finds book shows 10 entries/locked states/equip, Mira's counter sells & equips looks, upgrade shop no longer holds cosmetics |
| `classes.mjs` | all 9 renamed classes start and fire both skills without errors, Showrunner Hype and Glitch Gremlin Backdoor run, Mira wanders, hails and opens her counter on F |
| `controller.mjs` | mocked gamepad: title carousel, A start, stick movement + right-stick aim, attacks/skills/dash, hints, Start/B/View/LB, second pad drives local P2, A confirms victory |
| `christmas.mjs` | Dec 1–Jan 6 window, Off/On setting, event visuals + Mira event looks, wave 3/10 unlock Winter Warmth + Santa Hat / Cozy Christmas + Reindeer Antlers only while on |
| `assets.mjs` | CC0 asset URLs (including the main-menu painting) return 200, the painting is applied to the title screen, tile/prop images load, new map landmarks are walkable + reachable from spawn, pond is water, solid props block, corruption stays on land, FX fire, music/ambience elements exist and SFX play |
| `scoreboard.mjs` | posting defaults off, no requests on boot, board renders mocked top rows and highlights own row, enabling posts current best, later best auto-submits with expected RPC payload |

`PORT` overrides 8123; `BASE` points scripts at another origin. The scoreboard test intercepts Supabase RPCs, so it never touches production.
