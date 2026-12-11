# Agentic Video Framework — Workspace Instructions

This repository is a multi-skill framework for analyzing reference videos and generating new videos (motion graphics, 3D Three.js scenes, and depth-parallax still-to-film compositions) across multiple projects.

## Installed Skills (`.agents/skills/`)

All skills are installed locally at project scope in `.agents/skills/`:

1. **Reference Ingestion & Reverse-Engineering**
   - `watch` — Download/extract timestamped frames and transcripts from video URLs or local files (`yt-dlp`, `ffmpeg`, Whisper/Gemini).
   - `rea-video` — Reverse-engineer any video shot-by-shot into layered `VIDEO.md` + `report.html` (live footage, AI, 3D, code/template, mixed).
2. **Directing & Shot Planning**
   - `shot-director` — Convert creative briefs and reference breakdowns into beat-grid clocks, structure, and 6-layer executable shot specs.
3. **Production Engines**
   - `bang-motion` — Browser motion graphics (`index.html` with GSAP + CSS/SVG/Three.js, openers, promos, SaaS product tours, kinetic typography, 6 explainer styles).
   - `documentary-collage-motion` (`.agents/plugins/documentary-collage-motion/`) — Studio-grade 9:16 mixed-media documentary collage engine (HyperFrames + GSAP Speed-Graph physical entrances, Speed-Blur Seam Law, 35mm `archive.org` rotoscoping via `roto_studio.py`, `tactile_studio.py`, `synth_foley.py`, Blender PBR props, Look A 10fps CRT / Look B 12fps Parchment grading, and 3-Gate visual QA via `collage-qa-reviewer`).
   - `threejs-*` (13 skills) — Three.js r186 & WebGPU/TSL (`threejs-fundamentals`, `threejs-animation`, `threejs-geometry`, `threejs-materials`, `threejs-lighting`, `threejs-textures`, `threejs-loaders`, `threejs-shaders`, `threejs-postprocessing`, `threejs-interaction`, `threejs-performance`, `threejs-react-three-fiber`, `threejs-asset-pipeline`).
   - `still-to-film` — WebGL2 depth-parallax camera (`HyperFrames`), depth plates, water/energy masks, finishing & QA.
   - `roblox-style-video` — Zero-dependency local 3D engine & director for R6/R15 blocky Roblox-style character shorts (9:16 MP4/GIF, turnaround sheets, storyboards, anti-drift lint `drift_check.mjs`, `.luau` Roblox Studio export, optional Blender/I2V prompts, and native mixing for `dialogue[].audio` VO files).
4. **Verification & Rendering**
   - `webapp-testing` — Playwright automation (`scripts/with_server.py`) for DOM checks, console logs, and screenshots.
   - `bang-motion/scripts/snap.mjs` & `export-frames.mjs` — Frame-accurate timeline snapshots and 60fps PNG sequence -> MP4 export.

## Standard Pipeline for Any Video Project

When the user provides a reference video or asks to build a new video project:

1. **Analyze Reference (`references/<ref-name>/`)**
   - If the user provides a URL or video file, use `watch` and/or `rea-video` to produce frames, transcript, `VIDEO.md`, and `report.html`.
   - Extract the reusable **style grammar** (pacing/BPM, shot lengths, camera moves, typography hierarchy, color/lighting rules, transition types) without copying brand assets verbatim.
2. **Plan & Direct (`projects/<project-name>/`)**
   - Use `shot-director` to create `brief.md` and `shot-list.md` combining the project goal with the chosen reference style(s).
3. **Build (`projects/<project-name>/`)**
   - Choose the right engine (or hybrid):
     - **2D/2.5D Motion Graphics & Explainers**: follow `bang-motion` (single `index.html`, `window.OPENER = { W, H, ready, seek(t) }`, `?debug=1` scrub bar, `?clean=1` export mode).
     - **9:16 Documentary Mixed-Media Collage**: follow `documentary-collage-motion` (HyperFrames `compositions/*.html`, `roto_studio.py`, `tactile_studio.py`, `style_grade.py`, `audit_motion.py`, and 3-Gate QA with `collage-qa-reviewer`).
     - **3D Scenes / Shaders / Product Renders**: follow `threejs-*` r186 APIs (WebGLRenderer or WebGPURenderer + TSL) and integrate with timeline-driven `seek(t)`.
     - **Still-to-Film / Depth Parallax**: follow `still-to-film` (`prep_plate.py`, `HyperFrames`, `finish.py`, `flash_check.py`).
     - **Roblox-Style Blocky 3D Character Videos**: follow `roblox-style-video` (`.agents/skills/roblox-style-video/scripts/` — `director.mjs` for 60–120s screenplays, `avatar_spec.mjs`, `shot_compiler.mjs`, `drift_check.mjs`, `render_preview.mjs` with `.venv\Scripts` on `PATH` for `ffmpeg`, and optional `export_roblox_studio.mjs`). For Indonesian/custom voiceovers, generate per-line audio via ElevenLabs (`lib/elevenlabs_tts.py` / `lib/elevenlabs.js`, default Nara `kpuGiOkiaFKT5KG9iFbD`) and wire each clip into `dialogue[].audio` (automatically mixed with 10 dB ducking and lip-sync decal swaps).
4. **Verify & Export**
   - Never judge motion from code alone. Capture key timestamp snapshots (`snap.mjs` or Playwright via `webapp-testing`) and inspect them visually.
   - Export to MP4 (`export-frames.mjs` + `ffmpeg`) only when requested or for final delivery.

## Environment Paths

- Python venv: `.venv\Scripts\python.exe` (has `rea-video`, `videomd`, `rapidocr`, `onnxruntime`, `opencv-python-headless`, `pillow`, `scipy`, `playwright`, `yt-dlp`, `elevenlabs`, `python-dotenv`, `rembg`, `scikit-image`).
- Media binaries in `.venv\Scripts\`: `ffmpeg.exe`, `ffprobe.exe`, `yt-dlp.exe` (prepend `h:\printing_video\.venv\Scripts` to `PATH` before running `watch`, `rea-video`, `still-to-film`, or `bang-motion` export scripts).
- `rea-video` CLI: `.venv\Scripts\rea-video.exe` (editable install from `packages\rea-video`).
- Node dependencies: `node_modules/` (`puppeteer` with cached Chrome, `three`, `gsap`, `@elevenlabs/elevenlabs-js`, `dotenv`).

## ElevenLabs Voice & TTS Defaults

- **Default Voice ID for all future videos**: `kpuGiOkiaFKT5KG9iFbD` (`Nara - Clear, Professional`, Indonesian, `free_users_allowed = true`) — use this `voice_id` for all generated voiceovers/narration unless the user explicitly specifies another voice.
- **Default Model & Language**: `eleven_v4`, `language_code = "id"`.
- **API Key & Cross-Machine Setup**: Run `.\setup.ps1` (or `.venv\Scripts\python.exe scripts\setup_elevenlabs.py --connect`) after `git pull` on a new machine to authorize `.env` and ensure Nara is added to My Voices. Never open, print, or commit `.env`.
- **Shared Helpers**:
  - Python: [lib/elevenlabs_tts.py](lib/elevenlabs_tts.py) (`DEFAULT_VOICE_ID = "kpuGiOkiaFKT5KG9iFbD"`, loads `.env` via `python-dotenv` with automatic fallback to global `elevenlabs` CLI).
  - Node.js: [lib/elevenlabs.js](lib/elevenlabs.js) (`DEFAULT_VOICE_ID = "kpuGiOkiaFKT5KG9iFbD"`, loads `.env` via `dotenv`).
