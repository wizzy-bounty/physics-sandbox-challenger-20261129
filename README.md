# Comet Courier — Orbital Post

[![make.fun competition](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/wizzy-bounty/physics-sandbox-challenger-20261129/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/wizzy-bounty/physics-sandbox-challenger-20261129/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)

An original physics sandbox game entered in the make.fun bounty "Make the best physics sandbox game".

You run an orbital post route: place gravity wells, repulsors, booster pads and shield rings, then drag-aim a cargo probe and slingshot it between stations. A dotted trajectory preview shows the flight before you commit, planets and asteroids punish sloppy routes, and every failed flight keeps your build editable. Three scored missions (First Delivery, Slingshot Alley, Tight Orbit) plus Free Play.

## Play

Serve `game/` with any static HTTP server and open `index.html` in desktop Chrome. Mouse places parts and aims launches; keys 1-5 switch tools, R resets the probe, C clears parts, P pauses.

## Layout

- `game/` — the static game (canvas, ES modules split by job: config, physics, bodies, tools, missions, effects, audio, render, input, shots, main)
- `main.ts` — copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier`
- `screenshots/` — renders of the game itself
