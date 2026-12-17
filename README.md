# best-spot-the-difference-game-20261216-0400

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Sandivisi/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Sandivisi/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Orbital Oddities** — a spot-the-difference game aboard a space station. Three scenes drawn entirely in procedural Canvas 2D (Observation Deck, Rocket Hangar, Hydroponic Garden) each hide nine deliberate changes between the ORIGINAL and CHANGED pictures: a planet grows a ring, a satellite drifts away, the watering drone vanishes, and more. Click either picture to mark a find, chain combos for bonus points, spend your three hints wisely, and beat the countdown — wrong clicks cost five seconds.

## Run it

```sh
# play in the browser (no build step, no network needed):
open game/index.html        # or: xdg-open game/index.html

# produce the graded dossier (copies game/ + screenshots/, writes dossier.json):
node main.ts out
```

## How to play

- Compare the two pictures and **click either panel** where they differ. Found spots get a green ring and check badge in both pictures.
- **Wrong clicks cost 5 seconds** and break your combo; consecutive finds earn combo bonuses.
- **H** — hint: a pulsing ring around one remaining difference (3 per level, −40 points).
- **P** — pause · **R** — restart level · **M** — mute the synthesized WebAudio sounds.
- Clear a level for a 1–3 star rating and a time bonus; clear all three to save the station.

## What's inside

- `game/` — `index.html`, `style.css`, `game.js`: the whole game, pure Canvas 2D, no libraries, no assets, no network. Both pictures come from the same drawing code; the right panel flips nine deliberate changes per scene.
- `screenshots/` — captures of real gameplay (cover first).
- `main.ts` — Node 22+ entrypoint that copies `game/` and `screenshots/` into the output directory and writes a deterministic `dossier.json`. It never deletes the output directory and produces byte-identical output on reruns.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
