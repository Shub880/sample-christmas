# Wintervale — Christmas 2026

**Live site:** https://shub880.github.io/sample-christmas/

Wintervale is an interactive 3D winter village built with Three.js and React. You can scroll through a 9-chapter guided camera tour across a snow-covered alpine valley or switch to Free Roam to explore at your own pace.

## What You Can Do

- **Explore the Valley** — Glide past 12 winter landmarks including the Cathedral Belfry, Grand Square Christmas tree, Nordic cabins, a steam train crossing an alpine viaduct, a frozen lake, carousel, waterfall, and a mountain observatory with a Santa sleigh flyover.
- **Interact With the World** — Click the Great Tree, lakeside firepit, frozen lake, or night sky for light bursts, ripples, fireworks, and chimes, and collect 16 hidden keepsakes in your journal.
- **Leave a Wish & Send a Postcard** — Release a sky lantern with a custom message and shareable `#wish=` link, or export a personalized PNG postcard (`?to=&from=` links). Progress stays in your browser's `localStorage`.
- **Customize Mood & Audio** — Switch between 4 lighting/weather presets, adjust snow and aurora intensity, hide the HUD for screenshots (`H`), and control Christmas music plus fireplace crackle and wind audio (or load your own MP3 in the mixer).

## Running Locally

```bash
npm install
npm run dev
```

To use custom local tracks instead of the built-in fallback playlist, place `christmas-1.mp3` and `christmas-2.mp3` inside `public/music/` (or pick an audio file directly in the Sound Mixer).

## Built With

React 18, TypeScript, Vite, Three.js (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `three.quarks`), custom GLSL shaders, Lenis, GSAP, Theatre.js, Zustand, and Tailwind CSS — automatically built and deployed to GitHub Pages via `.github/workflows/deploy.yml` on pushes to `main`.
