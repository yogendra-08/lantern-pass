# Lantern Pass

<div align="center">

**A dusk mountain drive. 4.2 km. 60 seconds. One lighthouse.**

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.169-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![License](https://img.shields.io/badge/license-TBD-lightgrey)](#license)

Lantern Pass is an original, fast-paced driving game built with Three.js and Vite. Leave the lake, follow a winding mountain road through the dusk, collect lanterns, pass every gate, and reach the lighthouse before time and car condition run out.

</div>

---

## Quick start

<details open>
<summary><strong>Run locally</strong></summary>

```bash
# 1. Install dependencies
npm install

# 2. Start the Vite development server
npm run dev
```

Open the URL printed by Vite, usually [http://localhost:5173](http://localhost:5173).

> Opening `index.html` directly is not supported. The Vite module and Three.js asset pipeline must be used.

</details>

<details>
<summary><strong>Build for production</strong></summary>

```bash
npm run build
npm run preview
```

The production build is written to `dist/`. Use `npm run preview` to test that build locally.

</details>

---

## Choose your controls

<details open>
<summary><strong>Keyboard</strong></summary>

| Action | Keys |
|---|---|
| Accelerate | `W` or `Up Arrow` |
| Brake / reverse | `S` or `Down Arrow` |
| Steer left | `A` or `Left Arrow` |
| Steer right | `D` or `Right Arrow` |
| Handbrake | `Space` |
| Change camera | `C` |
| Pause / resume | `Esc` or `P` |
| Restart | `R` |
| Mute / unmute | `M` |

</details>

<details>
<summary><strong>Gamepad</strong></summary>

| Action | Control |
|---|---|
| Steer | Left stick |
| Accelerate | Right trigger |
| Brake / reverse | Left trigger |
| Handbrake | A |
| Pause, restart, camera, and mute | Use the keyboard controls when available |

</details>

<details>
<summary><strong>Touch</strong></summary>

Touch controls appear automatically on coarse-pointer devices, such as phones and tablets. Use the left/right steering, brake, gas, and pause buttons shown over the game.

</details>

---

## How to play

```mermaid
flowchart LR
    Start[Lake start] --> L[Collect lanterns]
    L --> G[Pass a gate]
    G --> Bonus[+25 seconds]
    Bonus --> N[Next 700 m]
    N --> Finish[6th gate<br>Lighthouse]
```

1. **Start driving** and follow the illuminated mountain road.
2. **Collect glowing lanterns** for `250` points each.
3. **Pass the cyan gates** to add `25` seconds.
4. **Avoid oncoming traffic and roadside barriers** to preserve car condition.
5. **Reach the lighthouse** 4.2 km from the lake before dusk ends.

<details>
<summary><strong>Scoring and hazards</strong></summary>

| Event | Effect |
|---|---|
| Lantern collected | `+250` points |
| Forward travel | Continuous speed-based score |
| Drift / sliding | Bonus travel points |
| Gate passed | `+25` seconds |
| Final lighthouse arrival | Time and condition bonus |
| Roadside impact | Reduces condition; reduced time |
| Traffic collision | Reduces condition and vehicle speed |
| Condition reaches zero | Run ends |
| Time reaches zero | Run ends |

The best score is stored in the browser with `localStorage`.

</details>

---

## Features

- Procedural mountain road, lake, terrain, houses, tunnels, trees, rocks, and lighthouse
- Dusk shader sky, fog, shadows, ACES tone mapping, and bloom post-processing
- Physics-inspired acceleration, steering, sliding, handbrake, and roadside impacts
- Keyboard, gamepad, and touch controls
- 16 opposing traffic vehicles
- 60 collectible lanterns
- 6 checkpoint gates
- Three camera modes
- Procedural Web Audio engine and impact tones
- No external image, texture, or audio asset files

---

## Project structure

```text
lantern-pass/
├── index.html       # Game shell, HUD, menu, touch controls
├── src/
│   └── main.js      # Scene, rendering, audio, vehicles, and game loop
├── package.json     # Scripts and dependencies
├── package-lock.json
└── dist/            # Generated production build
```

<details>
<summary><strong>How the code is organized</strong></summary>

- `index.html` defines the canvas host, HUD, start menu, color picker, and touch controls.
- `src/main.js` generates the world, road ribbon, scenery, vehicles, pickups, and lighthouse.
- Three.js `EffectComposer` provides bloom and final output processing.
- A fixed 120 Hz physics loop is advanced inside the animation loop.
- The Web Audio API generates engine, skid, ambience, pickup, and collision sounds.
- `window.game` exposes read-only `state` and `p` getters for debugging:

  ```javascript
  window.game.state
  window.game.p
  ```

</details>

---

## Development

Requirements:

- Node.js `18` or newer
- npm
- A browser with WebGL and Web Audio support

Available scripts:

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |

<details>
<summary><strong>Troubleshooting</strong></summary>

**The game is blank or does not start**

- Confirm you are using `npm run dev` rather than opening `index.html` directly.
- Check that WebGL is enabled in your browser.
- Try a modern browser with hardware acceleration enabled.

**There is no sound**

- Browser autoplay rules require a user action before audio starts.
- Use `M` or choose the start button, then confirm the browser tab is not muted.

**The page does not refresh after a code change**

- Restart the Vite server and open the URL shown in the terminal.

</details>

---

## Contributing

Contributions are welcome. Good areas to experiment with include new camera modes, additional road hazards, accessibility options, gameplay tuning, and mobile controls.

1. Fork the repository.
2. Create a branch: `git checkout -b feature/my-improvement`
3. Commit your work: `git commit -m "Add my improvement"`
4. Open a pull request.

Please keep changes focused and run `npm run build` before submitting.

---

## License

A license has not been chosen yet. Until one is added, please contact the repository owner before reusing the project in a separate distribution.
