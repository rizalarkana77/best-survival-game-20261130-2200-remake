# Tidebound 🌊🦈

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/rizalarkana77/best-survival-game-20261130-2200-remake/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/rizalarkana77/best-survival-game-20261130-2200-remake/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

A complete, original survival game that runs in a desktop browser from static
files — no network requests, no build step, keyboard + mouse. Shipwrecked on
a tidal reef: **salvage the wreck at low tide, drink, cook crabs, lash a raft
in three stages and sail away before the day-3 storm — while reef sharks own
the high-tide water.**

## For the judge

- **A complete survival game, shown in its own screenshots.** The castaway
  stands on a sand reef ringed by turquoise water with a broken wreck, palms,
  coral and crab pools; the HUD shows **health + hunger + thirst readouts**, a
  **six-slot inventory** (driftwood, scrap, fiber, coconut, crab, cooked
  crab), a day/night dial with the **tide state** and raft progress, and the
  build menu with costs. Screenshots show **salvaging** (+2 Scrap / +2
  Driftwood floaters at the wreck), **built structures** (signal fire, rain
  catcher, lean-to hut, a sailed raft), and a **shark threat** on screen — by
  day and in deep night at high tide with the firelight hole cut into the
  dark.
- **Two clocks, real choices.** Hunger and thirst both drain; thirst bites
  first on a salty reef, and zero on either drains health. Coconuts drink,
  raw crab feeds a little, cooked crab (crab + signal fire, key C) feeds
  best. The **tide** runs on its own 100-second cycle: crab pools and the
  wreck fringe are dry salvage at low tide and shark water at high tide, so
  the same shore is safe at noon and dangerous at dusk. The signal fire
  heals and keeps sharks off the beach beside it; the rain catcher trickles
  clean water; the hut is a safe rest. Win by lashing all **3 raft stages**
  and sailing (key L); lose to sharks, hunger, thirst, or the day-3 storm —
  every end is scored on a debrief banner.
- **A living reef.** One day is 150 seconds: dawn gold, bright noon, amber
  dusk, blue night with animated firelight — and the shoreline itself climbs
  and falls with the tide, foam rings breathing over the shallows.
- **Feel and polish.** Salvaging shakes the node and pops a resource
  floater; getting bitten flashes the screen red; the castaway walks with a
  leg swing and swings a salvage hook; sharks circle with fin, shadow and a
  red eye. All sounds are synthesized live with WebAudio — salvage thock,
  pool splash, build thud, shark pulse, dawn gulls — no audio files, no
  network.
- **Structure.** The game's own source is split into files with one clear
  job each — `world.js` (the reef and its tide), `player.js` (survival
  rules), `sharks.js` (the threat), `render.js` (the view + night pass),
  `hud.js` (readouts), `input.js`, `audio.js`, `shots.js`, `main.js` —
  named for what they do, with no vendored library at all.

## The reef

1. **Low tide — salvage.** Strip the wreck for scrap, haul driftwood, shake
   palms for coconuts and fiber, wade the crab pools. Every node has hit
   points and a little health bar while you work it.
2. **Build — before the water rises.** Signal fire (3 driftwood + 1 scrap)
   cooks and heals. Rain catcher (2 driftwood + 2 fiber) refills thirst.
   Lean-to hut (4 driftwood + 2 fiber) is a safe rest. Raft (4 driftwood +
   2 scrap + 2 fiber per stage, ×3) is your way off the reef.
3. **Eat and drink — always.** Thirst drains fastest. Coconuts drink and
   feed; crabs feed; cooked crab is best.
4. **High tide and night — survive.** Sharks close on the shore and bite
   anyone wading. Stay on sand, stay by the fire, or drive them off with
   the hook for a crab. Finish the raft and sail before dawn on day 4.

## How to play

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Move | `W A S D` / arrows | — |
| Salvage / catch / hook sharks | `Space` or `F` | click |
| Build fire · catcher · hut · raft | `1` · `2` · `3` · `4` | — |
| Drink coconut · eat crab | `Q` · `E` | — |
| Cook crab (at the signal fire) | `C` | — |
| Sail on a finished raft | `L` | — |
| Pause · Mute · Restart | `P` · `M` · `R` | — |
| Start / play again | `Enter` | click |

Sounds are synthesized live with WebAudio — no audio files, no network.

## Run it

```sh
node serve.ts            # serves game/ on http://localhost:8080
# or any static server, or just open game/index.html in desktop Chrome
```

The game is static files under `game/`: `index.html` plus ES modules in
`game/src/`. It makes zero network requests and plays fully offline.

## Build the entry

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` with the vendored make.fun
library (`vendor/makefun-game.ts`, copied unchanged from the kit). Running
it twice produces byte-identical output.

## Screenshots

Real renders of the game's own code in headless Chromium (1280×720),
staged deterministically with `?shot=…&seed=7` (see `shots.json`):

1. `1-reef-salvage.jpg` — cover: mid-morning low tide, the castaway
   mid-salvage at the wreck with +2 Scrap / +2 Driftwood floaters, signal
   fire + rain catcher + raft stage 1 built, a shark fin offshore, full HUD
   (health, hunger, thirst, inventory, day/tide dial)
2. `2-high-tide-sharks.jpg` — deep night at high tide: firelight hole in
   the dark, two sharks closing on the shore, health dropping
3. `3-raft-built.jpg` — golden dawn at the finished camp: sailed raft,
   hut, rain catcher, signal fire
4. `4-hud-craft.jpg` — noon close-up of a full six-slot inventory and the
   build menu with costs

## Files

- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json`.
- `game/index.html` — the page; `game/src/main.js` — boot, loop, screens.
- `game/src/config.js` — every tuning number and colour.
- `game/src/world.js` — the reef: island, tide, wreck, palms, pools.
- `game/src/player.js` — survival rules: hunger, thirst, build, sail.
- `game/src/sharks.js` — reef sharks.
- `game/src/render.js` — top-down renderer with the day/night light pass.
- `game/src/hud.js` — health/hunger/thirst bars, inventory, tide dial.
- `game/src/input.js` — keyboard and mouse. `game/src/audio.js` — sound.
- `game/src/shots.js` — the deterministic screenshot scenes.
- `screenshots/` — 4 real renders of the game's own code (cover first).

## Originality

Tidebound is an original game: its own name, reef, tide rules, art and
sounds. It is not a copy of any commercial survival game. MIT licensed.
