# EPiC

Exercise Programmer in Code: five, ten or fifteen minutes of movement at home, in Swedish and English.

EPiC picks a session, shows each movement with an animated figure, keeps time, and asks how it felt. Every session and walk becomes a stripe in a rag rug. No equipment to buy, no account, no tracking. It works offline once it has been opened.

## Run it

There is no build step and nothing to install.

    npm start     # serves the folder at http://localhost:8000
    npm test      # needs Node 22 or newer

To publish it, turn on GitHub Pages for the main branch and the root folder.

## How it is put together

| File | What it does |
| --- | --- |
| `data/moves.js` | The 61 movements: texts, level, which areas each one loads, what it needs, where it comes from |
| `data/figures.js` | The poses behind the pictures, as joint positions |
| `js/figure.js` | Draws and animates a figure from a pose. Limbs have fixed lengths, so a figure can't stretch |
| `js/model.js` | Chooses sessions and learns from how they felt. No page or storage, so it can be tested |
| `js/player.js` | The guided session: clock, tones, optional voice |
| `js/rug.js` | The stripes, and the rug as a picture to save |
| `js/app.js` | The pages. State is saved in the browser under `epic.v1` |
| `sw.js` | Offline support. Raise `VERSION` whenever a file changes |

To add a movement, add an entry in `data/moves.js` and a pose with the same id in `data/figures.js`. The tests then check both. Say which areas it loads, and under `LIGHT` which ones it uses without loading them much.

`docs/lists` holds the exercise lists from the first version, about 1,660 names from 20 kinds of movement, as a source for later.

## Limits worth knowing

The texts, the pictures and the judgement of what each movement loads were made with the help of AI, and no physiotherapist has reviewed them. EPiC is not medical advice.

## Licence

See `LICENSE.md`. The typeface, Familjen Grotesk, has its own open licence in `fonts/OFL.txt`.
