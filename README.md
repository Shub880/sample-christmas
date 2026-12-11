# Solstice // Aetheria — Noël 2026

A cinematic, 5-world scroll-driven 3D Christmas odyssey built with **React 18, TypeScript, Vite, Three.js (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), custom GLSL shaders, Framer Motion, Zustand, and Apple Liquid Glass UI**.

## Five Portal-Separated Worlds
1. **The Obsidian Fjord** — Planar mirror-ice reflections (`MeshReflectorMaterial`), moonlit glacial cliffs, and a refractive `MeshTransmissionMaterial` Liquid Glass portal you fly straight through.
2. **Cathedral of Glass & Sound** — A bioluminescent Great Tree with animated GLSL golden light-vines, volumetric god-rays, and 16 playable crystal chime orbs that unlock 12 Winter Lore memories in your Sanctuary Journal.
3. **The Hearth Bridge & Lantern River** — Warm GLSL volumetric fire braziers, gentle procedural fireplace crackle, and 45 ascending wish lanterns—click any lantern to read its wish or release your own with a shareable personalized URL (`?to=...&from=...&wish=...`).
4. **The Constellation Observatory** — Dual audio-reactive GLSL northern lights aurora curtains, a rotating golden astrolabe sphere, and 3 interactive winter constellations (*The Winter Stag*, *The North Crown*, *The Sleigh of Stars*) you trace in 3D space to summon meteor showers.
5. **The Starlight Summit** — A panoramic finale with an Apple Liquid Glass keepsake card and full Sanctuary Journal.

## Quick Start
```bash
npm install
npm run dev
```

## Add Your Own Christmas Music (Recommended)
1. Drop your favorite Christmas `.mp3` files into `public/music/` as:
   - `public/music/christmas-1.mp3` (e.g. *Somewhere in My Memory* — John Williams)
   - `public/music/christmas-2.mp3` (e.g. *Snowman* — Sia, or *It's Beginning to Look a Lot Like Christmas* — Michael Bublé)
2. The audio engine automatically prioritizes your local tracks in `public/music/` and connects them to a live Web Audio FFT `AnalyserNode` so the Bloom, Aurora, God-Rays, and Crystal Vines breathe with your music.
3. You can also **drag & drop any `.mp3` / `.wav` / `.m4a` file directly onto the browser window** at any time!

## Deploy to GitHub Pages
1. Push this folder to a GitHub repository (`main` branch).
2. In your repo go to **Settings → Pages → Source** and choose **GitHub Actions**.
3. Every push to `main` automatically builds and publishes via `.github/workflows/deploy.yml`.
