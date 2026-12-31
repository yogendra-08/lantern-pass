# Lantern Pass
An original dusk mountain driving game (Three.js + Vite).

## Run
Requires Node 18+.

    npm install
    npm run dev        # open the printed localhost URL

Production: `npm run build && npm run preview`. Opening index.html directly will not work.

## Play
Reach the lighthouse (4.2 km) before time runs out. Gates add 25 s, lanterns and drifting score points, crashes reduce condition.
WASD/arrows drive, Space handbrake, C camera, Esc/P pause, R restart, M mute. Gamepad: stick, triggers, A handbrake. Touch buttons on phones.

## Assets
All geometry, textures and audio are generated in code, so there are no asset files. Dependencies are in package.json.
