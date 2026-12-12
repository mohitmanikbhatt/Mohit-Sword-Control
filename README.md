# Mohit Manik Bhatt — Sword Control Sovereign

> **Real-time 3D interactive Sword Qi swarm controlled by webcam hand gestures, mouse drag-to-orbit, and keyboard formations — built with React, Three.js (`@react-three/fiber`), custom GLSL shaders, Web Audio synthesis, and local MediaPipe HandLandmarker.**

Command up to **2,000 glowing flying swords** (default `900`) in real time as they morph seamlessly between **12 sacred 3D formations** — including a living 3D calligraphic name seal spelling **"M O H I T"** — while reacting to your hands, cursor, and elemental Qi themes.

---

## Features

- **Mohit Manik Bhatt Identity & Cultivator Crest:** Personalized HUD nameplate, dynamic **Cultivation Realm** progression (*Qi Condensation* → *Supreme Sovereign*), live Qi score, combo counter, and rotating **Sovereign Runic Seal Ring** inscribed with `MOHIT MANIK BHATT · SWORD SOVEREIGN`.
- **Living 3D Name Formation (`[M]` — Mohit's Sovereign Name Seal):** Flying swords assemble in 3D space to spell **"M O H I T"** framed by a counter-rotating celestial halo of guardian blades.
- **12 Total Sword Formations:** Includes all 9 hand-gesture formations (*Lotus Sphere*, *Blade Surge*, *Dragon Ribbon*, *Dragon Orb*, *Sword Rain*, *Giant Blade*, *Tornado*, *Bagua Dome*, *Armillary Orbit*) plus **Mohit Seal (`M`)**, **Twin Phoenix Blade Wings (`Q`)**, and **Cosmic Sword Galaxy (`E`)**.
- **6 Elemental Qi Themes (`[T]`):** Switch live between *Jade Immortal*, *Crimson Asura*, *Celestial Thunder*, *Solar Sovereign*, *Void Amethyst*, and *Frost Lotus* — updating sword shaders, magic circle, starfield, cursor, and HUD accents simultaneously.
- **Drag-to-Orbit, Scroll Zoom & Auto-Showcase (`[S]`):** Click and drag anywhere to inspect formations from any 3D angle, scroll to zoom, step with `←`/`→`, or toggle **Showcase (`S`)** and **Cinematic Orbit (`C`)**.
- **Local Offline-Ready Hand Tracking:** MediaPipe `HandLandmarker` WASM & model bundled locally in `public/mediapipe/` with throttled ~29 Hz inference for smooth 3D rendering and live landmark overlay.
- **Gestures & Controls Codex (`[G]` / `?`) & Zen Mode (`[Z]`):** Built-in reference modal and full-screen cinema mode.
- **Web Audio Qi Synthesizer (`[A]`):** Dynamic wind resonance and pentatonic mode-switch chimes with mute control.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **3D & Shaders:** Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing` (Bloom), custom GLSL shaders
- **Computer Vision:** `@mediapipe/tasks-vision` (`HandLandmarker`) + One-Euro smoothing & gesture debouncing
- **Audio:** Procedural Web Audio API synthesizer

---

## Quick Start

```bash
npm install
npm run dev
```

---

## License

**Proprietary — All Rights Reserved.**  
Copyright © 2026 **Mohit Manik Bhatt**. See [LICENSE](./LICENSE) for full terms. No copying, modification, redistribution, or use is permitted without explicit written permission from the author.
