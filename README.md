# Flurry Christmas ☃️

[**Open the interactive Christmas card**](https://djordje3002.github.io/FlurryChristmas/)

Meet Pip, a snowman who follows your cursor across a snowy village. He turns to look at you, leaves tracks, and kicks up little puffs of snow as he moves. His scarf, hat and mittens react to each change of direction.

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
- **index.html** contains the controls, layout and hand-drawn greeting.

The scene respects reduced motion settings. Sound starts muted. Browsers without WebGL use a lightweight snowman fallback.

## Credits

Three.js r188 and Fredoka are bundled locally. See [NOTICES.txt](NOTICES.txt) for the MIT and SIL Open Font licenses.
