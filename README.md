# Twin Lanterns — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yhongzhi969-hub/makefun-spot-difference-02/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yhongzhi969-hub/makefun-spot-difference-02/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Four hand-drawn twin pictures, eight quiet changes in each. A paper-lantern
night market, a glasshouse at noon, an orbital station window seat and a
bakery at dawn — every scene is painted procedurally on canvas, with no
image files, no libraries and no network requests. The two panels share
one animation clock and one seeded decoration stream, so lanterns sway,
butterflies wander and robots hover in perfect sync: the only
differences are the eight on the list.

## How to play

- Click either picture where the twins differ. Found changes get a
  numbered ring on **both** panels, and the big counter always shows
  how many are **still to find**.
- Difference kinds rotate through vanished, added, recoloured, moved,
  scaled, text, count and flipped — a sign loses a letter, a gnome
  turns around, a cake grows a tier.
- **Hint (H)** first lights the quarter of the picture, then pinpoints
  the spot with a pulsing ring, at rising score cost.
- **Magnifier (M)** zooms either panel under a brass lens.
- Three difficulties: Casual (5 large changes), Classic (8), and
  Expert (8 against a 3:00 clock with a tighter click radius).
- Streaks raise the score and the pitch of the find chime; misses cost
  points; finishing a scene earns 1–3 stars, kept between visits.
- Full keyboard play: arrow keys move the ring, Tab switches picture,
  Enter guesses, 1–4 jump between scenes, D cycles difficulty, N is
  the next scene.

## Run it

Any static server works, fully offline:

```sh
node serve.ts        # then open http://localhost:8080
```

`main.ts` is the make.fun entry point: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with
the vendored kit library. Screenshot presets live at
`?shot=cover`, `?shot=glass`, `?shot=station` and `?shot=win`.

## Layout

- `game/index.html` — page, HUD and the still-to-find counter
- `game/src/main.js` — game state, input, magnifier, render loop
- `game/src/scenes.js` — the four scenes and their difference lists
- `game/src/painters-*.js` — one procedural painter per scene
- `game/src/draw-helpers.js` — shared canvas primitives, seeded random
- `game/src/audio.js` — synthesized WebAudio chimes, no audio files

MIT licensed. Built for the make.fun spot-the-difference bounty:
https://make.fun/bounty/best-spot-the-difference-game-20261216-0400
