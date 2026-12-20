# Frostline: Beacon Run

An original alpine arcade game by **Samer Tallauze**. Race across three sectors, collect 18 beacons, dodge ice and build a score multiplier before time expires.

## Play

**[Play Frostline: Beacon Run on Vercel →](https://cold-meridian.vercel.app)**

[Production project dashboard](https://vercel.com/samertalls-projects/cold-meridian) · [Source repository](https://github.com/samertall/cold-meridian)

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Carve | Left/right arrows or A/D | Left/right buttons |
| Accelerate / brake | Up/down arrows or W/S | Brake button |
| Jump | Space | Jump button |
| Pause / resume | P or Escape | Pause button |
| Restart | R | Ride again |

Every beacon is worth 100 points multiplied by your current combo (capped at 5×). Missing a beacon or hitting ice resets the combo. Ice costs 3 seconds unless jumped; a clean jump over ice adds 50 points. Personal records are stored on your device.

## Run locally

No dependencies, account, or build step required. Serve the directory with any static web server, e.g. `python3 -m http.server 8080`, then open http://localhost:8080.

## Credits

- Original concept and implementation for this repository: Samer Tallauze, built with AI assistance.
- Genre reference: [Jason Michalas's Cold Meridian](https://github.com/JasonMichalas/cold-meridian), a separate downhill snowboarding game. No source code, game levels, textures, artwork, or music from that project are included here.
- Graphics are drawn procedurally with Canvas 2D; sounds are synthesized with the Web Audio API.

This is an independent project, not an official sequel or fork.
