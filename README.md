# Where'd Benny Go?

**A MEXGAMING GAME**

Benny wandered off with the car keys. Find him in a crowd that never stops moving.

Play: https://benny.victorianuestra.com/

- Seven places, plus an endless hunt
- Starts on the whole map, upright or sideways. Tap or pinch to zoom in, then tap a person to grab them. Double tap to zoom back out
- Three random side missions every play
- Explosions, UFOs, ghosts and a giant chicken. Benny notices none of it
- Low, Medium and High graphics, with a step down by itself on slower phones

Plain HTML and JavaScript, no build step. To run it on a computer, serve the folder (for example `python3 -m http.server`) and open it in a browser. Add `?dev` to the address for the debug hook `__g`.

## Files

| File | What it does |
|---|---|
| `edges.js` | The scenery past the edge of each map |
| `game.js` | Crowd, camera, taps, mayhem, side missions, menus |
| `levels.js` | The seven places, upright and sideways |
| `art.js` | Draws every person, costume and animal |
| `gl.js` | Lighting and effects |
| `audio.js`, `snd/` | Songs and sounds |
| `press/` | Media kit |
| `data.js`, `*.png` | Sprite sheets and where things sit on them |

## Credits

- Music: original, made for this game
- Voice blips: HAP 8-Bit SFX & Music Pack, Hunter Audio Production. Licensed for use in this game. Please don't reuse the sounds on their own
- Rain and thunder: Weather Elements Freebie, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), trimmed and compressed
- Props: Kenney and KayKit 3D kits (CC0) and a beach prop kit, rendered to pixel art
- Emotes, jingles, impacts and other sounds: Kenney (CC0)
- Skies: Poly Haven (CC0)
- Explosions, confetti and fireworks: [pixelfx](https://github.com/patch-gg/pixelfx) (MIT)
- Type: Jersey 10 and Jersey 25 (SIL Open Font License)

## Media kit

https://benny.victorianuestra.com/press/ has two 35-second trailers of real gameplay (wide and vertical), 17 screenshots, the logo, key art, banner, a Benny cutout, a fact sheet and ready-to-paste descriptions, plus one zip of everything.

## Playing inside an X post

Post `https://benny.victorianuestra.com/` or `https://benny.victorianuestra.com/x/`. Both pages carry X's Player Card tags, which point at `/?x=1`, a compact version of the game for a small square frame. X remembers each link's card, so after changing the cover or tags, add `?v=2` to the link (then 3, and so on).
