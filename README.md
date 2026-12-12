# Mohit Manik Bhatt — Sword Control Sovereign

An interactive 3D cyber-xianxia web experience where **up to 2,000 glowing flying swords** (default `900`) respond in real time to **webcam hand gestures**, **mouse steering**, **3D drag-to-orbit**, and **keyboard formations** at high FPS.

## Features

- **Mohit Manik Bhatt Identity & Cultivator Crest:** Personalized HUD nameplate, dynamic **Cultivation Realm** progression (*Qi Condensation* → *Supreme Sovereign*), live Qi score, combo counter, and rotating **Sovereign Runic Seal Ring** inscribed with `MOHIT MANIK BHATT · SWORD SOVEREIGN`.
- **Living 3D Name Formation (`[M]` — Mohit's Sovereign Name Seal):** Flying swords assemble in 3D space to spell **"M O H I T"** framed by a counter-rotating celestial halo of guardian blades.
- **12 Total Sword Formations:** Includes all 9 hand-gesture formations plus **Mohit Seal (`M`)**, **Twin Phoenix Blade Wings (`Q`)**, and **Cosmic Sword Galaxy (`E`)**.
- **6 Elemental Qi Themes (`[T]`):** Switch live between *Jade Immortal*, *Crimson Asura*, *Celestial Thunder*, *Solar Sovereign*, *Void Amethyst*, and *Frost Lotus* — updating sword shaders, magic circle, starfield, cursor, and HUD accents simultaneously.
- **Drag-to-Orbit, Scroll Zoom & Auto-Showcase (`[S]`):** Click and drag anywhere to inspect formations from any 3D angle, scroll to zoom, or toggle **Showcase (`S`)** and **Cinematic Orbit (`C`)**.
- **Local Offline-Ready Hand Tracking:** MediaPipe `HandLandmarker` WASM & model bundled locally in `public/mediapipe/` with throttled ~29 Hz inference for smooth 3D rendering.
- **Gestures & Controls Codex (`[G]` / `?`) & Zen Mode (`[Z]`):** Built-in reference modal and full-screen cinema mode.
- **Web Audio Qi Synthesizer (`[A]`):** Dynamic wind resonance and pentatonic mode-switch chimes with mute control.

## Quick Start

```bash
npm install
npm run dev
```
