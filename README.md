[![make.fun · make-minecraft-01](https://make.fun/badge/make-minecraft-01.svg)](https://make.fun/bounty/make-minecraft-01?utm_source=github&utm_medium=readme&utm_campaign=make-minecraft-01)
[![rank](https://make.fun/badge/make-minecraft-01/rizqianandaa/bloomfall-isles/rank.svg)](https://make.fun/bounty/make-minecraft-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=make-minecraft-01)
[![reward](https://make.fun/badge/make-minecraft-01/rizqianandaa/bloomfall-isles/reward.svg)](https://make.fun/bounty/make-minecraft-01?utm_source=github&utm_medium=readme&utm_campaign=make-minecraft-01)

# Bloomfall Isles

A 2D voxel sandbox on floating isles, built for make.fun's ["Make Minecraft (with a twist!)"](https://make.fun/bounty/make-minecraft-01) bounty. The twist: block-seeds. Plant a seed of grass, stone or sand and it grows — sprout, young, mature — into Bloomwood and Crystalbloom that bounce you across the sky. A mature Crystalbloom drops a Sky Shard; collect six, socket them in the beacon arch, and press E to light the beacon and win. Fall into the rift and you start over.

## Play

Run `node serve.ts`, then open http://localhost:8080 in Chrome on desktop. Controls: 1–6 pick a block, left click mines, right click builds or plants, E lights the beacon once all six sockets are filled.

## Layout

- `game/` — the static game (HTML + JS modules in `game/src/`); no network requests, no build step.
- `main.ts` — writes the entry dossier to `out/dossier.json` when run with `MAKEFUN_OUTPUT_DIR=out`.
- `screenshots/` — real renders of the title screen, gameplay, seed growth and the lit beacon.

Referral code: tgrp8ned
