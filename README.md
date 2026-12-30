# AdBlock Island

**v0.12.4 · Organic island shape & Mira’s boat** · [Play on GitHub Pages](https://inodepi.github.io/adblock-island/) · [Patch notes](https://github.com/inodepi/adblock-island/blob/main/CHANGELOG.md)

A cozy wave RPG in a single HTML file, currently in **beta**. The ads took the beach, the locals kept the kettle on. Pick a class, sweep the static, bonk the ad-monsters wave after wave, browse island finds, say hi to Mira, and leave a kind note for whoever washes ashore next.

Everything is self-contained: no build step, no CDN, no images, no fonts, no accounts, no trackers. The island is drawn with the Canvas 2D API, and the ocean, lo-fi chords and sound effects are synthesized with the Web Audio API. The only optional network feature is the global scoreboard on Supabase (off by default).

```
index.html   ← the entire game (markup + CSS + renderer + audio + logic)
```

## Status: beta

**v0.12.2 is a beta.** The island plays end to end in one HTML file with a rounded pixel-art look and battle-style HUD — nine redesigned classes, two companions, a pixel-art title vista, pixel map props/landmarks, pixelated original character art, warm rounded cards/ad cards, synth audio, the wave victory fanfare, three timed ad events (Flash Sale crate, Autoplay Billboard, Cookie Consent bar), a pure **Wave 1, 2, 3…** ladder with no difficulty tiers or modes, a full-screen victory banner after every wave, the island Finds collection, Mira’s wandering NPC shop on the south-shore dock, kindness notes, local same-keyboard co-op, optional controller support, an optional global scoreboard and a cozy **Christmas event** from Dec 1 – Jan 6.

> **v0.12.4 — Organic island shape & Mira’s boat.** Replaces tile-grid coastline rendering with a continuous lobed island outline and sub-tile per-pixel terrain (curved shore, beach band, paths and plaza), smooth minimap/static clipping, and adds Mira’s moored shop boat. See the [patch notes](CHANGELOG.md#v0124--organic-island-shape--miras-boat-2026-12-30).

Online room-code co-op and the old Vercel/Redis room service were removed in v0.11.0 and parked for now. Old versions and their notes stay in git history and [CHANGELOG.md](CHANGELOG.md).

Storage keys: `adblock-island.save.v0`, `adblock-island.notes.v0`, `adblock-island.settings.v0` and `adblock-island.board.v0` (anonymous scoreboard browser id). They live in `localStorage` only.

## What's new in v0.12.4 — Organic island shape & Mira’s boat

- **Real organic coastline:** island shape is now a continuous lobed field rendered per pixel at sub-tile resolution (no tile-grid coast); curved beach band, shoreline foam, paths and plaza edges all follow smooth contours.
- **Smooth minimap & static:** minimap silhouette is drawn from the same continuous terrain; corruption overlay is clipped to the curved coast.
- **Continuous walkability:** land/water collision uses the same smooth coast field, so the playable shore matches the visual curve.
- **Mira’s boat:** a pixel-art shop boat (cream hull, pink/teal stripes, canopy and heart pennant) moored in the water near her store, bobbing with ripples.

## What's new in v0.12.3 — Rounder shore & crisp character pixelation

- **Rounder shore:** larger rounded coast corners, concave diagonal-water inlets, foam pixels following curve edges and no square shallow-water cell fills — the coastline reads curved instead of tiled.
- **Players/avatars no longer ghostly:** detailed vector hero/companion/Mira and portrait art is rendered at full resolution and nearest-neighbour resampled onto the pixel grid, keeping bright colors and details readable.
- **Static polish:** lighter dithered corruption overlay that respects rounded coast corners.

## What's new in v0.12.2 — Rounder island, warm UI & boss rules

- **Rounder pixel island:** neighbor-aware rounded terrain corners/edges, seamless path/plaza textures with no square tile borders, curved shore foam arcs, dithered static overlays that respect rounded coast corners and softer sea.
- **Warm UI pass:** sand/cream/teal/gold palette, rounder pixel cards/buttons/panels, ad-card pop-ups with colored title bars, window dots, icon badges and round close buttons; cookie consent card with cookie icon; rounded colored timer tags; title vista with sweeping beach, framing palms, straw-hat sweeper and colored floating ads.
- **Winter event:** now defaults to **Off** (old saved `auto` migrates to Off once). The Settings On/Off/Auto toggle remains.
- **Boss rules:** wake-up clarity lowered to **33%**, per-wave roll stays **33%** from wave 2 onward, and the boss **never splits at 75% HP** — one boss only.
- **Solid world:** the dock pier and Mira's store stall are solid; spawn moved slightly north, Mira walks in front of the stall, and all landmarks remain reachable.
- **Tests:** new `rules.mjs` + updated `christmas.mjs`; 11 suites total.

## What's new in v0.12.1 — Pixel map, title & panel pass

- **Pixel map props & landmarks:** original sprites for trees, palms, bushes, rocks, flowers, tufts, shells, pebbles, mushrooms, umbrellas, lighthouse, arcade cabinet, lanterns and the welcome sign; pixel kindness wall, bench, dock with bobbing boat and Mira's stall; pixel plaza mosaic, picnic blanket and spawn marker; pixel Christmas trees, gifts and garlands.
- **Pixel title vista:** the welcome scene is now a dedicated pixel-art scene (banded sky/sea, pixel sun/clouds/island/palms/bench/ads and snow/lights/tree in December).
- **Panels & dialogue:** pause/medals, finds, upgrades, help, settings, kindness notes, Mira's dock/shop, scoreboard rows, wave/victory stats and class cards all use tabbed/square battle-box styling, pixel borders and hard shadows.
- **Characters/avatars:** players, companions, Mira and all class/avatar/finds portraits are back to the original detailed illustrations, kept crisp and pixelated by the half-res world/portrait buffers.
- **Tests:** `pixel-art.mjs` now checks 14 map decor sprites, 4 landmark sprites, Christmas sprites and the reverted pixelated character/portrait path; 10 suites total.

## What's new in v0.12.0 — Pixel-art visual overhaul

- **Pixel-art world:** all art is original and still ships inside the single `index.html`. The world renders through a half-resolution pixel buffer with nearest-neighbour upscaling; screen-space text stays crisp.
- **New sprites:** 9 class heroes + 12 cosmetic overlays, companions, Mira, 4 ad monsters + The Algorithm boss, timed-ad crate/billboard sprites, 32px procedural tile atlas (grass, meadow, sand, path, plaza), pixel ocean/shore foam, corruption static overlays, minimap and portrait cards.
- **Battle-style HUD:** tabbed PLAYER and ENCOUNTER boxes, segmented HP/EXP bars, side info windows, square tool buttons, pixel pop-ups and cookie bar, battle-dialogue wave banners, restyled pause/victory/menus, and a 2×2 MOVES grid on desktop (touch keeps square thumb buttons).
- **Unchanged gameplay:** real-time controls, classes, waves, timed ads, Christmas event, Finds, Mira, scoreboard and saves work as before.
- **Tests:** new `pixel-art.mjs` checks the low-res buffers, sprite sets, tile atlas, battle tabs, move grid and touch layout; 10 suites total.

## What's new in v0.11.6 — Timed ads

- **Shared scheduler:** after calm wave 1, one timed ad event appears at a time during fights every ~15–21s. Flash Sale unlocks at wave 2, Cookie Consent at wave 3 and Autoplay Billboard at wave 4. Timers pause in menus and clear on wave end or knockout.
- **Flash Sale crate (5.5s):** hit it with any attack/skill (or `F`/`LB` when close). **SOLD OUT:** +5 Joy, a small cleanse pulse and 18 base damage to nearby ads. Timeout: **CHECKOUT!** — 9 damage, tracked 2.5s and a static pulse.
- **Autoplay Billboard (6s):** hit the screen or stand in the glowing **SKIP** ring for 0.65s. **SKIPPED:** +6 Joy and a 1s stun on nearby ads. Timeout: **AD COMPLETE** — 10 damage and tracked 3s.
- **Cookie Consent bar (6s):** click/tap **Reject all** or press `F`/`LB` (cookie bar takes priority over bench/Mira). Rejecting gives +3 Joy. Clicking **Accept all** is a trap: 10 damage and tracked 4s. Timeout: 8 damage and tracked 3s.
- **Everything single-file:** events are Canvas/DOM drawn with existing art and audio; no new assets or dependencies.
- **Tests:** new `ad-timers.mjs` covers wave gating, the scheduler, all success/failure/trap paths, interact rejection, projectile hits and cleanup; 9 suites total.

## What's new in v0.11.5 — Back to the hand-drawn island

- **Old island map & art restored:** the hand-drawn Canvas coastline, paths, landmarks, tile textures, props, title scene and minimap from v0.11.1 are back; CC0 terrain/prop/particle visuals and solid-prop blockers are gone.
- **Old title scene restored:** the animated hand-drawn Canvas welcome scene returns in place of the painted CC0 beach backdrop.
- **Single file again:** removed `assets/` (~3.9 MB) and `CREDITS.md`; recorded CC0 music/ambience/SFX are gone and Web Audio synthesis again provides music, ambience and all SFX — except the v0.11.4 victory fanfare, which stays.
- **Tests:** back to the 8 single-file suites; `victory.mjs` still checks the victory fanfare cue.

## What's new in v0.11.1 — Controllers & Christmas

- **Controllers:** standard Gamepad API support — left stick/D-pad move, right stick aim, A attack/confirm, X/Y skills, B/RB dash, LB interact, View Finds, Start pause/menu; title carousel and modal confirm/back; hints, Help/Settings status and optional rumble. A second pad drives Player 2 in local co-op. Controller cannot type the island name.
- **Christmas event:** Auto Dec 1 – Jan 6 (or On/Off): snow, snow-dusted tiles, decorated trees and gifts near the beach and plaza, string lights across plaza/bench/Mira's stall, Mira in a Santa hat, mini Santa hats on ads, holiday pop-ups/chat, and a soft sleigh-bell layer over the lo-fi music.
- **Event rewards:** medal **Winter Warmth** (clear wave 3 during the event) unlocks the **Santa Hat** look; **Cozy Christmas** (clear wave 10) unlocks **Reindeer Antlers**. Both auto-equip on first unlock and remain in your wardrobe; Mira lists event looks while the event is on.
- **Tests:** new `controller.mjs` and `christmas.mjs` suites; eight suites total. No wave or economy changes.

## What's new in v0.11.0 — Cozy wave RPG

A short version of the [patch notes](CHANGELOG.md#v0110--cozy-wave-rpg-2026-12-20):

- **New welcome screen.** A living hand-drawn Canvas scene (sun, clouds, sea, island, palms, bench, kettle steam, tumbling ads), a featured class carousel with wide portrait, stat bars and skills, one loud `wash ashore as <Class> →` start card, quiet utility chips for Scoreboard / How to play / Fullscreen / local co-op, and a footer strip. Arrow keys, dots, buttons and swipe change class; reduced motion gets a still frame.
- **Class redesign + renames.** Firewall, Verifier, Plaintext, Tinkerer, Patcher, Glitch Gremlin, Showrunner, Lorekeeper and Arbiter replace the old nine names (save ids unchanged). New mechanics include firewall bubble pops, marked-target damage, turret supercharging, Triage aura, Backdoor bursts, Hype empowerment, Lorekeeper stamps, Arbiter stun bonuses and Plaintext dash refunds. All are still hand-drawn in Canvas with new looks and FX.
- **Pure wave ladder.** No more Super Easy / Normal / Super Hard / Endless wording, no checkpoints, no special wave-10 victory. Every wave is just **Wave N**. Waves 1–10 keep their tuned recipes; from wave 11 HP +0.14/wave, base damage +0.06/wave, damage pressure +0.05/wave from wave 7 with no cap, crew to 20 and speed to +18% — every wave is strictly harder.
- **Victory banner every wave.** Full-screen **VICTORY · Wave N cleared!** with ads cleared, wave time, Joy earned, XP earned and reward, then **Continue** (Enter/Space) opens the usual clear/upgrade card.
- **Finds collection book.** Ten island finds with rarity, descriptions, counts, first-found wave/date and locked silhouettes. Three drop-only cosmetics — Shell Necklace, Flower Crown, Tiny Kettle — drop rarely and can be equipped from Finds.
- **Mira is a wandering NPC.** She walks her dock route, waves and greets you, hails from across the pier, reacts to purchases and runs the real cosmetics counter (`F`): the 8 Joy-priced looks plus equip for owned Finds cosmetics. The Upgrade shop now sells run upgrades only.
- **Global scoreboard (optional).** Supabase `scores` table with locked-down RLS and two RPCs: `submit_score` (validated, max-only upsert, one row per browser UUID) and `get_scoreboard` (top 25). Settings toggle is off by default; when on, each new best cleared wave posts automatically. Panel opens from the title or pause menu; no request happens on boot.
- **Online co-op + Vercel removed.** Title button, lobby, WebRTC/signaling, guest shop/skills/chat, spectators, handover, relay settings and online medals are gone, along with `api/`, root package files and the online test suites.

One honest caveat: **scoreboard scores are client-reported.** Server rules validate names, classes and wave ranges, keep one row per browser and only accept higher waves, but a modified browser can still forge a wave. It is a friendly board, not anti-cheat.

## Play it

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Audio starts after your first click, as browsers require. The game works from `file://` and GitHub Pages.

## How to play

**1. Wash ashore.** Pick a class in the carousel — Firewall (shield & bubble tank), Verifier (marked-target finisher), Plaintext (line-beam sniper), Tinkerer (turrets & overclock), Patcher (healer & triage aura), Glitch Gremlin (sabotage chains), Showrunner (hype AoE), Lorekeeper (marks & shields), or Arbiter (crowd control) — type a name and press **wash ashore**. Class can be changed later from the pause menu.

**2. Move and aim.** `WASD` to walk, mouse to aim, `J` or click to attack. On a phone, the left thumb stick moves and aims, and the **BONK** button attacks. Dash is `Space`. Attacks snap to the ad nearest your aim line.

**3. Clean the static.** Purple static sits across the island. Walking over it scrubs a little; hitting it cleanses much faster and pays **Joy** and **XP**. Spend Joy on run upgrades (`U`) — damage, max HP, speed, cleanse power, cooldowns and Joy gain.

**4. Survive the waves.** Every run starts at **Wave 1**. Clear the crew, see the **Victory** banner, then choose **Upgrade** or **Next wave**. The next wave is always available; closing the shop after a clear starts the 10-second countdown automatically. Each clear pays bonus Joy (+`10 + 7n`) and XP and hands you a medal or a free Find plus a chapter of the island log.

**5. Keep climbing.** There is no final wave and no separate mode: every wave is harder than the last. Enemy damage, health and crowd size keep climbing, and the HUD card tracks the wave, ads left, damage multiplier and (on Streamer) your Hype.

**6. Wake the Algorithm.** From wave 2 onward, each new wave has a 33% chance to wake the boss at the plaza once the island is at least 33% clear; there is one boss per run and it never splits at 75% health. Waves pause while the boss is out. If you go down during a wave fight, the wave restarts with your Joy and upgrades kept; during the boss fight you wake at the bench.

**7. Be a neighbour.** Two companions are already here: they cleanse, chip ads, mark or stun, chat, can be knocked out and walk back from the bench. At the bench (`F`), sit down and pin a note to the kindness wall; it stays in your browser.

**8. Bring a friend (optional).** Turn on **Play with a friend** for same-keyboard co-op: player 2 moves on the arrow keys, auto-attacks, shares Joy and waves, and is a real hero ads will target.

**9. Visit Mira.** On the south-shore dock, Mira wanders the pier, hails you, and runs the cosmetics counter (`F`). The 11-look wardrobe includes 8 Joy-priced looks and 3 drop-only finds.

**10. Island Finds (`Finds` in pause).** Every non-medal wave reward is one of 10 finds: seven small items (upgrade ranks, Joy, a full heal) and three rare cosmetics. The Finds panel shows your collection, rarity, descriptions, counts, first-found wave/date and Equip buttons for owned drop cosmetics.

There is no timer. Run progress resets each visit; medals, finds, cosmetics, notes, settings and bests save in `localStorage`.

## Controls

| Action | Keyboard / mouse | Touch |
| --- | --- | --- |
| Move | `WASD` (arrows drive player 2 in local co-op) | left thumb stick |
| Aim | mouse cursor | stick direction |
| Attack | `J` or click / hold | BONK button |
| Skill one / two | `Q` / `E` | SKILL buttons |
| Dash | `Space` | dash button |
| Talk to Mira / sit at bench | `F` | prompt button |
| Upgrades | `U` | pause → Upgrades |
| Finds | pause → Finds | pause → Finds |
| Wave choice | `N` or tap wave card | tap wave card |
| Continue victory / Next wave | `Enter`/`Space` on victory, `Enter` next wave, `U` upgrade | tap buttons |
| Chat | `C` | chat tool |
| Help / pause / mute | `H` / `Esc` / `M` | tool buttons |

### Controller support

Plug in a standard-mapping gamepad (Xbox, PlayStation or generic) and press any button to wake it. The hint bar switches to controller labels once a pad is used; Settings shows the connected pad name and Help lists the mapping.

| Input | In game | In menus |
| --- | --- | --- |
| Left stick / D-pad | Move | Title: ←/→ switches class; panels accept shortcuts |
| Right stick | Aim (falls back to facing) | — |
| A / Cross | Attack (hold) | Primary action: start, Continue, Next wave, Resume, Back |
| B / Circle | Dash | Back / close |
| X / Square | Skill 1 | Opens Upgrades from the wave card |
| Y / Triangle | Skill 2 | — |
| LB / L1 | Interact (bench, Mira) | — |
| RB / R1 | Dash (alt) | — |
| View / Share | Open Finds | — |
| Start / Menu | Pause | Close menu |

In local same-keyboard co-op a **second controller** moves Player 2 (who keeps auto-attack). Rumble follows the *Tiny vibrations* setting when `vibrationActuator` is available. Controller input cannot type the island name — type with a keyboard or use the saved/default name.

### Christmas event

Active **Dec 1 – Jan 6** local time by default; change it in **Settings → Seasonal event (Auto / On / Off)**. When on:

- **World & title:** falling snow, snow-capped hill, decorated trees near the beach and plaza, gift boxes, string lights across the plaza/bench/Mira's stall, snow-dusted tiles, Mira in a Santa hat, and tiny Santa hats on ads.
- **Holiday flavour:** seasonal pop-up headlines, companion chatter, Mira greetings and a soft sleigh-bell layer over the lo-fi soundtrack.
- **Event medals & looks:** **Winter Warmth** — clear wave 3 during the event → **Santa Hat** cosmetic. **Cozy Christmas** — clear wave 10 during the event → **Reindeer Antlers** cosmetic. Both auto-equip on first unlock and stay in your wardrobe; Mira lists the event looks while the event is on, and owned ones remain equippable afterward.
- **No mechanics changes:** same waves, enemies, bosses and drops. Snowfall is capped and honours particles/reduced motion. The event follows the device clock.

## Classes

| Class | Role | Kit | Signature |
| --- | --- | --- | --- |
| **Firewall** | shield & bubble tank | Shield Bash, Bubble Wrap, Block List | 15% less damage; Bubble Wrap bursts when broken/expired; Block List shields nearby friends. |
| **Verifier** | marked-target finisher | Citation Dart, Peer Review, Source Check | Regenerates 1.6 HP/s and deals +25% damage to marked ads. |
| **Plaintext** | line-beam sniper | Text Beam, Readability Dash, Plain Text Cannon | Fast & fragile; beams pierce; Cannon kills refund 4s of dash cooldown. |
| **Tinkerer** | turrets & overclock | Wrench Toss, Deploy Turret, Overclock | Up to two turrets; Overclock boosts speed/damage and supercharges turrets (+2s life). |
| **Patcher** | healer & triage aura | Syringe Dart, First Aid, Code Blue | 2.2 HP/s regen plus a healing aura for nearby friends. |
| **Glitch Gremlin** | sabotage chains | Exploit Dart, Lag Switch, Zero-Day | Backdoor: marked ads burst for AoE damage and a 0.6s stun when killed; Lag Switch stuns and marks. |
| **Showrunner** | hype AoE | Hype Beam, Hype Train, Raid | Wide cones; damaging ads fills Hype; at 100% the next skill is empowered (+50%). |
| **Lorekeeper** | marks & shields | Index Dart, Cross-Reference, Public Record | Every third hit widens cleanse and extends marks; Public Record shields and lightly heals the party. |
| **Arbiter** | crowd control | Ban Hammer, Lock Thread, Mass Ban | 10% less damage; +20% damage to stunned ads and stuns last 0.3s longer. |

Companions are drawn from Firewall, Plaintext, Lorekeeper and Arbiter and mirror those updated kits. They deal 10% of the hero's damage and never heal the player.

## Waves

Waves 1–10 use fixed tuned recipes (4 pop-ups on wave 1 up to 14 ads including three behemoths on wave 10). From wave 11 the crew cycles pop-ups, banners, mimics and behemoths and grows to 20 ads by wave 17; enemy HP climbs +0.14 per wave, base damage +0.06 per wave, damage pressure (+0.05/wave from wave 7) has no cap, and speed ramps to +18% by wave 19. Every wave is strictly harder than the last.

### Medals

| Medal | Earned at |
| --- | --- |
| First Sweep | clear wave 1 |
| Polite Static | reach wave 3 |
| They Brought Friends | survive wave 5 |
| Banner Bane | reach wave 7 |
| Hold the Line | reach wave 9 |
| Island Saved | clear wave 10 |
| Beyond the Ladder | reach wave 11 |
| Tea Break | reach wave 15 |
| Deep Static | reach wave 20 |
| Kettle On | reach wave 25 |
| Ad Infinitum | reach wave 30 |

Plus class reach-wave-5 medals, Algorithm Unplugged, Better Together (local co-op), Big Spender and Spotless.

## Island Finds & Mira

| Find | Rarity | Effect |
| --- | --- | --- |
| Spare Broom | Common | +1 Wide Broom |
| Wool Blanket | Common | +1 Deep Breaths |
| Jar of Joy | Common | +60 Joy |
| Spare Lens | Uncommon | +1 Clarity Lens |
| Worn Sandals | Uncommon | +1 Barefoot Speed |
| Kettle Break | Uncommon | full heal for you and your friend |
| Cool Cloth | Rare | +1 Cool Head |
| Shell Necklace | Rare | drop-only cosmetic |
| Flower Crown | Rare | drop-only cosmetic |
| Tiny Kettle | Rare | drop-only cosmetic |

Rarity weights are Common 6 / Uncommon 3 / Rare 1 among available finds; drop cosmetics leave the pool once unlocked. If nothing else is eligible, waves fall back to Jar of Joy. Mira's counter sells the 8 Joy looks (Sun Hat 40, Cozy Scarf 60, Leaf Crown 80, Cat Ears 120, Little Halo 160, Signal Antenna 220, Driftwood Crown 300, plus Natural free) and equips any owned look, including Finds drops and event looks once owned.

## Global scoreboard

- **Storage:** Supabase project `kuzpgjbnejpqabnbylja` → `public.scores` (client_id uuid PK, name, class_id, wave, created_at, achieved_at). RLS is enabled with no direct anon table grants.
- **RPCs:** `submit_score(p_client uuid, p_name text, p_cls text, p_wave integer)` validates name length/charset/blocked words, one of the 9 class ids and wave 1–99999, then inserts/updates only when wave is equal or higher; `get_scoreboard(p_limit integer)` returns the top 25 (rank, name, cls, wave, achieved_at, short client tag). Execute is granted to `anon`.
- **Client:** plain `fetch` with the Supabase publishable key. Anonymous browser UUID stored in `adblock-island.board.v0`. Settings → Global scoreboard is off by default; enabling posts the current best immediately and auto-posts each new best cleared wave. Nothing is sent while off; no request happens until you open the board or enable posting.
- **UI:** Global scoreboard panel from the title screen and Settings: top 25, your row highlighted, posting hint + enable shortcut, Refresh, loading/empty/error states.
- **Honest limit:** client-reported scores can be forged; this is a friendly board, not anti-cheat.

## Your companions

The island is you plus two companions drawn from Firewall, Plaintext, Lorekeeper and Arbiter. They roam, cleanse static, chip ads, mark or stun, and chat in the local log. They deal 10% of your damage and never heal you. They can be knocked out: a downed companion sits out 14 seconds and walks back from the bench at 60% health.

## Deploying to GitHub Pages

There is no build step. Any static host will do.

1. Put `index.html` (and `.nojekyll`) at the root of a repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select your branch and `/ (root)`, then save.

The game lands at `https://<username>.github.io/<repo>/` and also works from a subfolder. Keep the empty `.nojekyll` file at the root so Jekyll serves the file untouched. The Supabase scoreboard works from any origin because the publishable key and RPC grants are public; there is no Vercel function or API route any more.

## Save data

The game stores four keys in `localStorage`:

- `adblock-island.save.v0` — name, class, medals, finds, items, cosmetics, lifetime stats and bests. Joy, upgrades, level, XP, boss progress and island corruption are intentionally **not** saved. Old saves with `endlessBest` migrate to `bestWave` and their item list fills `finds`.
- `adblock-island.notes.v0` — the local kindness wall.
- `adblock-island.settings.v0` — volume, mute, scanlines, particles, numbers, reduced motion, haptics and the scoreboard toggle (off by default).
- `adblock-island.board.v0` — anonymous browser UUID for the optional scoreboard.

Clearing site data removes all of it. Run progress is never saved.

## Project layout

```
adblock-island/
├── index.html          # the whole game: markup, styles, canvas renderer, audio, logic
├── api/                # removed in v0.11.0
├── tests/              # Playwright suites + static test server
│   ├── serve.cjs
│   ├── smoke.mjs / waves.mjs / victory.mjs / finds.mjs / classes.mjs / controller.mjs / christmas.mjs / ad-timers.mjs / pixel-art.mjs / rules.mjs / scoreboard.mjs
│   └── run.sh
├── screenshots/        # older captures from before the 0.11 welcome redesign
├── CHANGELOG.md
├── README.md
└── .nojekyll
```

## Tests

```bash
cd tests
npm install             # once
npx playwright install chromium
bash run.sh
```

Eleven suites run against a local static server with no backend: `smoke` (boot, branding, carousel, solo start, zero boot requests), `waves` (waves 1–40 strictly monotonic, no tier code), `victory` (banner + fanfare cue + Continue + clear card + bestWave), `finds` (legacy save migration, collection/locked/equip, Mira’s counter, upgrade shop), `classes` (all 9 classes start & fire skills, Showrunner Hype, Glitch Gremlin Backdoor, Mira wandering/talk/prompt), `controller` (mocked gamepads: carousel, start, movement, right-stick aim, attack/skills/dash, Start/B/View/LB, second pad P2, Continue), `christmas` (date boundaries, off/on toggle, visuals, Mira event looks, wave 3/10 rewards only during event), `ad-timers` (timed ad scheduler, Flash Sale crate, Cookie Consent bar, Autoplay Billboard Skip ring, rewards/timeouts/traps/cleanup), `pixel-art` (low-res render buffers, map decor/landmark/xmas, monster/ad/tile sprites, pixelated original player/avatar path, battle tabs and move grid, touch layout), `rules` (winter default off, boss 33% clarity/33% roll/no split, solid dock & store, reachable landmarks, rounded coast, rounded UI/ad-card markup) and `scoreboard` (mocked Supabase RPCs: off by default, no boot requests, rows/highlight, enable submits best, later best auto-submits). See [tests/README.md](tests/README.md).

## Performance notes

The renderer targets 60 fps on phones and a calm 30–60 fps on desktop. It is a single canvas with a y-sorted scene, a cached minimap and throttled floating text. The welcome scene runs its own lightweight canvas loop only while the title is visible, capped at 2× DPR and frozen with reduced motion. Settings can turn off particles, screen shake, scanlines and damage numbers.

## Backstory

The ads came with the tide.

Nobody on the island remembers the exact morning it happened. One day the shoreline was just shoreline, and the next there were pop-ups half-buried in the sand, banners strung between the palms like festival bunting, and one unskippable video ad that has been loading since before anyone can remember. It plays a little further every year.

The locals did not leave. They put the kettle on, swept what they could with brooms and umbrellas, and kept the plaza lit. They got very good at living around the clutter — stepping over it, apologising to it, naming the worst banners after people they disliked. But the static kept creeping inland, and somewhere past the treeline something big started running ad breaks on a schedule.

You wash ashore with a broom, a class, and nowhere else to be. The islanders saved you a spot by the fire and a patch of sand to clean. That is the whole job: push the static back, keep the plaza kind, and leave a note on the bench for whoever washes ashore next.

It is not a sad story. The ocean is still warm, the kettle still works, and the ads are, in the end, only made of paper.

## Patch notes

The full history lives in **[CHANGELOG.md](CHANGELOG.md)** and on the [live patch notes](https://github.com/inodepi/adblock-island/blob/main/CHANGELOG.md). The version on the title card always matches the top entry. Recent releases:

| Version | Date | Headline |
| --- | --- | --- |
| [0.11.1](CHANGELOG.md#v0111--controllers--christmas-2026-12-20) | 2026-12-20 | Controller support (main + local co-op P2), Christmas event (Dec 1–Jan 6) with snow, lights, event medals and looks |
| [0.11.0](CHANGELOG.md#v0110--cozy-wave-rpg-2026-12-20) | 2026-12-20 | Welcome redesign, class redesign + renames, pure wave ladder, victory banner, Finds, Mira’s shop, Supabase scoreboard, online/Vercel removed |
| [0.10.0](CHANGELOG.md#v0100--blob-room-fallback-2026-11-09) | 2026-11-09 | Blob-backed room service fallback (now removed) |
| [0.9.1](CHANGELOG.md#v091--room-setup-diagnostics-2026-11-09) | 2026-11-09 | Room setup diagnostics, retry button |
| [0.9.0](CHANGELOG.md#v090--shared-wall--guest-banners-2026-11-09) | 2026-11-09 | Shared bench wall, guest banners, relay settings |
| [0.8.0](CHANGELOG.md#v080--co-op-polish--long-poll-2026-11-09) | 2026-11-09 | Guest cooldowns, leave action, wave cards, test harness |
| [0.7.0](CHANGELOG.md#v070--vercel-room-service-phase-6-2026-11-09) | 2026-11-09 | Server-side chat moderation, peer tokens, rate limits |
| [0.6.0](CHANGELOG.md#v060--host-handover--spectators-phase-5-2026-11-09) | 2026-11-09 | Host migration, spectators, host-filtered free chat |
| [0.5.0](CHANGELOG.md#v050--guest-tree--quick-chat-phase-4-2026-11-09) | 2026-11-09 | Full guest upgrade tree, kettle break, preset chat |
| [0.4.0](CHANGELOG.md#v040--guest-skills--rejoin-phase-3-2026-11-09) | 2026-11-09 | Guest skills, dash, per-hero upgrades, auto-rejoin |
| [0.3.0](CHANGELOG.md#v030--online-co-op-phase-2-2026-11-09) | 2026-11-09 | Host-authoritative co-op: guest input, snapshots, kill credit |
| [0.2.0](CHANGELOG.md#v020--room-codes-phase-1-2026-11-09) | 2026-11-09 | Room-code lobby, WebRTC handshake, signaling API |

## Disclaimer

AdBlock Island is **my own original work** — written, drawn, composed and play-tested by me, [@inodepi](https://github.com/inodepi), as a solo project. Every part of it is hand-written: the Canvas 2D renderer, the character art (drawn procedurally in code, no image files), the Web Audio soundtrack and sound effects, the UI, and the writing. CraftPix free sprites were used only as visual style reference; no third-party assets are included.

- **No third-party assets.** No images, sprites, fonts, audio files, libraries, frameworks, CDNs or tracking scripts are used. The single `index.html` is the whole thing.
- **No affiliation.** It is a work of parody and a small non-commercial joke about ad fatigue. Not affiliated with, endorsed by, or connected to any ad blocker, browser, advertiser, or platform. All ads, brands and characters are fictional.
- **No tracking.** Notes, medals, settings, cosmetics and lifetime bests stay in `localStorage`. The optional global scoreboard sends only a random browser UUID, your chosen island name, class and best cleared wave to the game's Supabase project — and only when you open the board or turn posting on.
- **Licence.** The source is public so it can be read and learned from; please don't republish it as your own. If you want to reuse a piece of it, ask first.

© 2026 inodepi. Thanks for washing ashore.
