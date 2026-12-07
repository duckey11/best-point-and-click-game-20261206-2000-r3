# The Clockmaker's Last Cuckoo

[![make.fun bounty](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D22.18-green.svg)](https://nodejs.org)

A point-and-click game built for the make.fun bounty "Make the best point and click game".

Anselm's grandfather clock stopped at 11:58, two minutes to midnight, and only Pip's song can wake the town bells for the festival. Oil a stuck drawer, wind a silent music box, return a brass cuckoo's voice, then set the clock hands yourself. Three chained puzzles, an NPC who remembers what you did, and three endings: ring in midnight, strike thirteen, or let the clock rest and share tea with Anselm.

## Run it

```sh
node serve.ts
# open http://localhost:8080 in desktop Chrome
```

Or serve `game/` with any static HTTP server and open `game/index.html`.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
