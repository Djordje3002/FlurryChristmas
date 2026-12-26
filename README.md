<h1 align="center">Flurry Christmas</h1>

<p align="center">Take Pip sledding in Starfall Run, then send a snowy Christmas card to a friend.</p>

<p align="center"><a href="https://djordje3002.github.io/FlurryChristmas/"><strong>Meet Pip ↗</strong></a> &nbsp; · &nbsp; Three.js · Canvas · Character animation</p>

[![Pip’s controls. Move to guide the snowman, tap to jump, then choose Make a card to share a greeting.](docs/pip-controls.svg)](https://djordje3002.github.io/FlurryChristmas/)

[Play Starfall Run](#play-starfall-run) · [Make a card](#send-a-christmas-card) · [Course logic](run.js)

## Play Starfall Run

Choose **Start game** to send Pip down the mountain in his current outfit. Follow the stars to find the open lane. Jump over logs, duck under candy-striped gates and steer around stacks of gifts. Every 15 stars gives Pip five seconds of **Star rush** to break through obstacles.

| Action | Keyboard | Touch | Mouse |
| --- | --- | --- | --- |
| Steer | ← / → or A / D | Swipe sideways | Move across the track |
| Jump | ↑, W or Space | Tap or swipe up | Click |
| Duck | ↓ or S | Swipe down | Right-click |
| Pause | Esc or P | Pause button | Pause button |

### Read the first four rows

[![Top-down guide to the first four obstacles. Jump, duck, steer left, then return to the centre.](docs/first-four.svg)](https://djordje3002.github.io/FlurryChristmas/)

Read each panel from the bottom up. The first log and gate span all three lanes. At the first pair of gifts, steer left. Return to the centre for the second pair. After that, [the course generator](run.js) varies the obstacles and marks a route with stars.

The sled speeds up as you go. You have three hearts, and your longest distance stays in your browser. Pause to return to the card, or choose **Play again** at the end. The sled game requires WebGL 2.

## Watch the scarf

Move quickly across the snow, then reverse direction. Pip turns to follow you while his scarf, hat and mittens catch up. Tap to jump, look for the trail of footprints and switch to night to see the village lights.

## Play with Pip

| Control | What happens |
| --- | --- |
| Move the pointer or drag | Guide Pip across the snow |
| Click, tap or press Space | Jump and scatter stars |
| Left and right arrow keys | Move Pip with the keyboard |
| Change outfit | Spin into a new set of winter clothes |
| Snowflake | Pause or restart the snowfall |
| Sun or moon | Switch between daylight and a starry evening |
| Speaker | Turn on generated movement sounds |

## Send a Christmas card

Choose an outfit and a time of day, then select **Make a card**. Write a short wish, add an optional signature, and preview it. **Copy card link** creates a shareable URL that opens the scene with your greeting.

The message is carried in the URL fragment. Anyone with the link can read it. There is no account, database or automatic message sending.

## Run locally

Open `index.html` directly in a modern browser, or serve this folder with `python3 -m http.server 8080` and visit [localhost:8080](http://localhost:8080). No build step is needed.

## Inside the scene

- **pip.js** builds the snowman from procedural Three.js meshes. It also draws the knit textures and animates the joints.
- **village.js** paints the distant mountains, snowy trees, cabins and lights onto a canvas using a seeded random generator.
- **flurry.js** handles pointer tracking, particle effects, sound and card links.
- **run.js** simulates the course, jumps, collisions and power-ups. Run `node tests/run.cjs` to check generated routes at increasing speeds.
- **trail.js** builds the sled and renders the curved 3D course with instanced scenery.
- **game.js** and **run.css** handle the game controls, HUD, pause menu and personal best.
- **index.html** contains the controls, layout and hand-drawn greeting.

The scene respects reduced motion settings. Sound starts muted. Browsers without WebGL use a lightweight snowman fallback.

## Credits

Three.js r188 and Fredoka are bundled locally. See [NOTICES.txt](NOTICES.txt) for the MIT and SIL Open Font licenses.

[Meet Pip ↗](https://djordje3002.github.io/FlurryChristmas/) · [More interactive projects](https://github.com/Djordje3002#03--creative-development--3d)
