# 🌌 AFIQ — Ultra-Premium 3D Cinematic Developer Portfolio

An award-winning, futuristic, 3D animated personal developer portfolio website engineered for **AFIQ** — Creative Developer & Modern Web & Spatial Engineer.

---

## 🌟 Key Highlights & Architecture

### 1. 🪐 Interactive 3D WebGL Scene (`Hero3D.tsx`)
- Engineered with **Three.js** and direct hardware-accelerated WebGL.
- Features a floating **Quantum Crystalline Core** (faceted Icosahedron) with metallic reflections, glowing inner energy sphere, and dual rotating wireframe cages with cyan cyber nodes.
- Dual orbital hologram torus rings tilting in 3D space with additive blending.
- **1,200+ particle celestial nebula field** smoothly revolving with camera depth.
- Real-time mouse tracking with linear interpolation (`lerp`) and dynamic dual-point lighting (cyan `#00f0ff` and violet `#8b5cf6`).

### 2. ⚡ Cinematic Booting Sequence (`LoadingScreen.tsx`)
- Monogram logo loading sequence with progress metrics and telemetry messages:
  - *BOOTING QUANTUM CORE...*
  - *SYNTHESIZING 3D NEURAL SHADERS...*
  - *INITIALIZING REACT 19 & THREE.JS...*
- Direct entry option for rapid access.

### 3. 🎯 Custom Animated Cursor (`CustomCursor.tsx`)
- Dual-ring futuristic mouse cursor featuring a sharp glowing cyan center dot and a fluid trailing spring aura ring.
- Snaps and expands when hovering over interactive buttons, cards, and links.
- Automatically disabled on touch screens for seamless mobile UX.

### 4. 🎛️ Cyber Audio Synthesizer Engine (`sound.ts`)
- Pure **Web Audio API** sound engine — 100% offline, 0 KB external MP3 assets.
- Procedural futuristic hover blips, sharp click chirps, and multi-chord victory chimes.
- Accessible mute/sound toggle directly in the floating navbar.

### 5. 💻 Interactive Retro Cyber Terminal (`Terminal.tsx`)
- Accessible via shortcut (`Ctrl + ~`) or terminal icons in the navbar and bio.
- Interactive prompt supporting commands:
  - `help`: Lists available directives.
  - `about`: Operator biography and technical focus.
  - `skills`: Proficiency percentages and stack breakdown.
  - `projects`: Summary of featured creations.
  - `stats`: Key metrics and git activity.
  - `contact`: Transmit coordinates and email.
  - `sudo`: Superuser clearance Easter egg.

### 6. 🤖 Neural AI Hologram Assistant (`AfiqAIChat.tsx`)
- Interactive floating AI conversational widget in the bottom corner.
- Quick chips and natural language Q&A about Afiq's skills, StudyRoom Pro project, and availability.

### 7. 🔮 3D Glowing Skill Cards (`SkillCard.tsx`)
- 3D physical tilt based on cursor coordinates (`perspective(1000px) rotateX(...) rotateY(...)`).
- Dynamic specular glare overlay tracking mouse light position.
- Features all required skills:
  - **Python** (PyTorch, Deep Learning, FastAPI)
  - **HTML** (Semantic HTML5, WebGL canvas, Accessibility)
  - **CSS** (Tailwind CSS, Glassmorphism, 3D Transforms)
  - **JavaScript** (Modern ESNext, Asynchronous DOM)
  - **React** (React 19, Custom Hooks, State Architecture)
  - **Web Development** (Vite, REST APIs, Firebase)
  - **Artificial Intelligence** (LLMs, Agentic Systems, Prompt Engineering)
  - **Modern Spatial Web** (Three.js WebGL, React 19, TypeScript, Tailwind CSS v4)
  - **Video & Creative Visual Design** (Motion Graphics, Cinematic Editing, Visual FX)
  - **Three.js & WebGL** (Shaders, 3D Meshes, Lighting)
  - **Git & DevOps** (GitHub Actions, Versioning)

### 8. 🚀 Projects Showcase & Modal View (`Projects.tsx`, `ProjectModal.tsx`)
- **NeuroVision AI**: Real-time Computer Vision & Neural Feature Visualizer.
- **StudyRoom Pro**: Intelligent student productivity ecosystem with AI Study Buddy & OCR.
- **QuantumFlow 3D**: GPU-accelerated particle physics simulation canvas.
- **Nexus AI Assistant**: Full-stack conversational LLM with memory & tool calling.
- **Aura SoundScape**: Web Audio reactive spatial synthesizer.
- **CyberSentinel Net**: High-performance network and system telemetry dashboard.
- Each project card features direct **Live Demo** and **GitHub** links, plus a full modal specification view.

### 9. 🗺️ Evolutionary Learning Journey (`Journey.tsx`)
- Interactive milestone roadmap displaying progress from Web Foundations to modern Full-Stack, Deep Learning, and Autonomous AI.

### 10. 📬 Premium Contact Section & Footer (`Contact.tsx`, `Footer.tsx`)
- Glassmorphic form with validation and celebratory neon confetti (`canvas-confetti`).
- One-click copy email button with feedback toast.
- Live ticking digital clock for Dhaka, Bangladesh (UTC+6).
- Social links: GitHub (`@afiq16`), LinkedIn, Twitter/X, Discord.

---

## 🛠️ Stack & Technologies

- **Frontend Core**: React 19, TypeScript
- **Styling**: Tailwind CSS, Glassmorphism, Custom CSS Variables
- **3D Graphics**: Three.js, WebGL, BufferGeometry, Custom Shaders
- **Audio**: Web Audio API (Synthesizer)
- **Effects**: Canvas Confetti, Framer Motion
- **Icons**: Lucide React & Custom Cyber SVGs
- **Build Tool**: Vite 8

---

## 🚀 Getting Started

### Prerequisites
Node.js 20+ installed.

### Quick Start
Double-click `start-portfolio.bat` in the root folder, or run:

```bash
cd portfolio
npm install
npm run dev
```

Visit: `http://localhost:5173`

### Production Build
```bash
npm run build
npm run preview
```

---

*Designed & Engineered for **AFIQ** — Creative Developer & Modern Web Engineer.*
