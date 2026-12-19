# Mohit Manik Bhatt — Sword Control Sovereign

[![Live Demo](https://img.shields.io/badge/LIVE%20DEMO-Launch%203D%20App-10b981?style=for-the-badge&logo=vercel&logoColor=white)](https://mohitmanikbhatt.github.io/Mohit-Sword-Control/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL%20Instanced-fbbf24?style=for-the-badge&logo=threedotjs&logoColor=black)](https://threejs.org/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-21--Point%20Hand%20AI-22d3ee?style=for-the-badge)](https://developers.google.com/mediapipe)
[![License](https://img.shields.io/badge/License-All%20Rights%20Reserved-f43f5e?style=for-the-badge)](./LICENSE)

> **Live App:** **https://mohitmanikbhatt.github.io/Mohit-Sword-Control/**

An interactive real-time 3D **Sword Qi** web experience created by **Mohit Manik Bhatt**, where up to **2,000 glowing flying swords** (default `900`) morph across **12 sacred formations** in response to **webcam hand gestures**, **mouse drag-to-orbit**, and **keyboard controls**.

---

## Highlights

- **Living 3D Name Seal (`[M]`):** Hundreds of blades dynamically assemble in 3D space to spell **"M O H I T"** inside a counter-rotating guardian halo.
- **Inscribed Sovereign Crest & Cultivation Progression:** Personalized **Mohit Manik Bhatt** HUD crest with live **Cultivation Realm** ranks (*Qi Condensation → Foundation Core → Golden Core → Nascent Soul → Sword Immortal → Supreme Sovereign*), FPS counter, Qi score, and rotating runic floor ring.
- **6 Elemental Qi Themes (`[T]`):** *Jade Immortal*, *Crimson Asura*, *Celestial Thunder*, *Solar Sovereign*, *Void Amethyst*, and *Frost Lotus* — synchronized across sword shaders, magic circle, starfield, particles, cursor, and UI.
- **Drag-to-Orbit, Scroll Zoom & Auto-Showcase (`[S]`):** Click and drag to inspect any 3D angle, scroll to zoom, step with `←`/`→`, or enable **Showcase (`S`)** and **Cinematic Orbit (`C`)**.
- **Dual-Hand Quantum Link & Plasma Bridge:** Automatically detects both hands simultaneously (`numHands: 2`), draws dual holographic reticles + a 3D energy tether arc, splits the sword swarm across both palms, and stretches **Dragon Ribbon** directly between your hands.
- **Futuristic Facial Expression AI (`[F]`):** Local MediaPipe `FaceLandmarker` blendshape tracking reacts live to **Smile** (*Radiant*), **Open Mouth** (*Qi Overdrive*), **Raised Brows** (*Awaken*), **Brow Focus** (*Blade Focus*), and **Wink** (*Cyber Wink*) with an AR cyber-visor overlay.
- **Offline-Ready Neural Models & Holo Radar:** Both `hand_landmarker.task` and `face_landmarker.task` + WASM are bundled locally in `public/mediapipe/`, paired with a 3D orbital `HoloField` radar floor.
- **Procedural Web Audio (`[A]`):** Dynamic Qi wind resonance and pentatonic formation chimes.

---

## 12 Formations & Hand Gestures

| Key | Formation | Chinese | Hand Gesture |
| :---: | :--- | :---: | :--- |
| **`M`** | **Mohit's Sovereign Name Seal** | 尊名圣印 | Default / Sovereign Crest |
| **`1`** | Radial Energy Burst Sphere | 莲华盛放 | Open Palm (5 fingers) |
| **`2`** | Blade Surge Vortex | 剑舞追星 | Sword Mudra (Index + Middle) |
| **`3`** | Dragon Energy Ribbon | 能量纹龙 | 1 Finger Point / 4 Sideways |
| **`4`** | Woven Spiral Dragon Orb | 龙息旋涡 | Closed Fist |
| **`5`** | Heaven's Sword Rain + Magic Circle | 千军万剑 | Rock-On / 3 Fingers |
| **`6`** | Mohit's Sovereign Greatsword | 万剑合一 | Lateral Sword-Grip Fist |
| **`7`** | Sky-Piercing Tornado Pillar | 剑气冲霄 | Finger Gun (Thumb + Index) |
| **`8`** | Eight-Trigram Shield Dome | 八卦剑盾 | OK Sign (Pinch + 3 Fingers) |
| **`9`** | Celestial Armillary Orbit | 星罗棋布 | 4 Fingers (Thumb Tucked) |
| **`Q`** | Twin Phoenix Blade Wings | 凤翼天翔 | Shaka (Thumb + Pinky) / Key Q |
| **`E`** | Cosmic Sword Galaxy | 星河剑阵 | Hotkey / Dock Button |

---

## Controls

- **Drag Mouse / Scroll Wheel / `R`:** Orbit 3D camera, zoom in/out, and reset view (`R` or double-click)
- **`S` / `←` `→`:** Toggle Auto-Showcase / cycle formations
- **`T`:** Cycle 6 Elemental Qi Themes
- **`C`:** Toggle Cinematic 360° Auto-Orbit
- **`0` or Clap & Hold (`0.6s`):** Toggle Double-Hand Split Mode
- **`X`:** Lock Scale Mode (Open Palm = Enlarge, Fist = Shrink, Pinch = Sword Gap)
- **`A`:** Mute / Unmute Qi Audio
- **`F`:** Toggle Facial Expression AI (`Face AI`)
- **`G` or `?`:** Open Gestures & Controls Codex
- **`Z`:** Toggle Zen Cinema Mode

---

## Run Locally

```bash
npm install
npm run dev
```

---

## License

**Proprietary — All Rights Reserved.**  
Copyright © 2026 **Mohit Manik Bhatt**. See [LICENSE](./LICENSE) for full terms. No copying, modification, redistribution, or use is permitted without explicit written permission from the author.
