# NUTECH Campus Tour — 360°

An interactive 360° walk through the National University of Technology (NUTECH) campus: eight stops, from the main gate to the green lawn.

**Live:** https://waqar-743.github.io/Explore-Nutech/

## Getting around

| Do this | How |
| --- | --- |
| Look around | Drag, swipe, or use the arrow keys. Scroll or `+` / `−` to zoom. |
| Walk to the next place | Select a white **Walk to …** arrow in the scene. |
| Learn about a spot | Select a red **i** marker, or a highlight in the scene card. |
| Follow the tour in order | **Previous / Next** in the bottom dock (`P` / `N`). |
| Jump anywhere | Open the **campus map** (`M`) or press `1`–`8`. |
| Hide / show stop card | Click **×** on the corner card or press `I` (reopen via the corner pill). |
| Sit back | Press **Play** (`G`) for a guided tour. Any interaction pauses it. |

Every location has its own link, e.g. `…/Explore-Nutech/#khalid-block`.

## Design principles

- **Brand palette:** NUTECH dark blue (surfaces), maroon (actions, current location), sky blue (focus, progress), silver (lines, secondary text).
- **One motion language:** one easing curve and three durations (140 / 240 / 480 ms). The only looping animation is the walking-person loader shown while the next place loads.
- **Movement that reads as walking:** the camera turns toward the place you picked, the arrow becomes a walking person, and the next panorama fades in facing that stop's main subject (its `view` in `scenes.js`).
- **The visitor is in control:** no auto-rotation unless Play is pressed. `prefers-reduced-motion` removes camera moves and fades.
- **Always know where you are:** stop number, progress bar, highlighted node on the map.

## Project structure

```
index.html            App shell: intro, top bar, scene card, dock, map sheet, help
src/main.js           Viewer setup, navigation, UI state, keyboard, guided tour
src/styles.css        Design tokens, components, responsive rules
src/data/scenes.js    Scenes in tour order: names, text, hotspots, map positions
src/assets/panos/     Optimised panoramas (6144×3072 JPEG, about 2 MB each)
src/assets/thumbs/    Location thumbnails (480×300)
scripts/              validate-scenes.mjs, run in CI
.github/workflows/    ci-cd.yml: validate, build, smoke test, deploy
images/               Original full-resolution panoramas (source masters)
```

To add or reorder a stop, edit `src/data/scenes.js`. The order of the array is the tour order. Yaw 0° is the centre of the panorama image and positive yaw turns right; put **Walk to** arrows on the path or doorway that leads to the destination, slightly below the horizon (negative pitch).

## Run locally

```bash
npm install
npm run dev       # http://localhost:3000
npm run validate  # check scene data (links, arrow positions, images)
npm run build     # outputs dist/
npm run preview
```

## CI/CD

`.github/workflows/ci-cd.yml` runs on every push and pull request:

1. **Validate** the scene data (`npm run validate`): unknown or one-way links, arrows placed off the ground, missing images or arrival views fail the build.
2. **Build** with Vite and check the output (all panoramas present, no `/src/` paths left).
3. **Smoke-test** the built site with `vite preview`.
4. **Deploy** to GitHub Pages, only for pushes to `master` and only after the steps above pass. Other branches and pull requests get the built `dist/` as a downloadable artifact instead.

Built with Vite and [Photo Sphere Viewer](https://photo-sphere-viewer.js.org/).

<p align="center"><em>Design by Waqar with Love</em></p>
