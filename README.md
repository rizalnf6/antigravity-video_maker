# Agentic Video Framework

A modular, skill-driven workspace for **analyzing reference videos** and **generating production-grade videos** across multiple styles: browser motion graphics & explainers, 9:16 documentary mixed-media collages, 3D Three.js scenes, and depth-parallax still-to-film projects.

## Supported Video Styles & Engines

- **2D/2.5D Motion Graphics & Explainers (`bang-motion`)** — Openers, product promos, kinetic typography, and 6 explainer styles (*Kartun kolase*, *Jurnalisme visual*, *Katalog putih*, *Sketsa vintage*, *Aksi kontinu vektor*, *Kartun panggung*, plus 2.5D stickman rigs).
- **9:16 Documentary Mixed-Media Collage (`documentary-collage-motion`)** — Vertical editorial documentaries (*Vox / EarnEdits* craft standard) using HyperFrames, GSAP physical entrances, `archive.org` 35mm rotoscoping, tactile Polaroids/broadsheets, procedural Foley SFX, Look A (`10fps` CRT) / Look B (`12fps` Parchment) grading, and 3-Gate visual QA.
- **3D Scenes, Shaders & Product Renders (`threejs-*`)** — WebGL/WebGPU + TSL scenes, skeletal/glTF animation, particles, and post-processing driven by deterministic timelines.
- **Still-to-Film / 2.5D Depth Parallax (`still-to-film`)** — Animates still photos into cinematic films using depth maps, 4x upscaling, WebGL2 parallax cameras (`HyperFrames`), and optional Blender CG inserts.

## Directory Layout

- `.agents/skills/` — Installed Agent Skills (`watch`, `rea-video`, `shot-director`, `still-to-film`, `bang-motion`, `webapp-testing`, ElevenLabs audio/TTS skills, and 13 `threejs-*` skills).
- `.agents/plugins/` — Installed Antigravity plugin bundles (`documentary-collage-motion` with HyperFrames workflows, `roto_studio.py`, `tactile_studio.py`, `style_grade.py`, `audit_motion.py`, `synth_foley.py`, `archive_fetcher.py`, and `collage-qa-reviewer`).
- `references/` — Reference videos and their `VIDEO.md` / `report.html` breakdowns so styles can be reused across projects.
- `projects/` — Individual video projects (`projects/<name>/`), each with its brief, shot list, source composition, and exports.
- `series/` — Multi-episode video series (`everyday-science-id`, `chinese-indonesian-100`).
- `packages/rea-video/` — Local editable source of the `rea-video` reverse-engineering CLI.
- `AGENTS.md` — Workflow rules connecting all skills and plugins into one end-to-end video pipeline.

## Quick Start (After `git clone` / `git pull`)

0. **Bootstrap Node, Python & ElevenLabs (Nara Indonesian Voice)**:
   ```powershell
   .\setup.ps1
   ```
   Check/configure ElevenLabs + Nara voice (`kpuGiOkiaFKT5KG9iFbD`):
   ```powershell
   .\.venv\Scripts\python.exe scripts\setup_elevenlabs.py --connect
   ```
   *(Optional for `documentary-collage-motion` rotoscoping on a fresh `.venv`)*:
   ```powershell
   uv pip install --python .venv\Scripts\python.exe "rembg[cpu]" scikit-image
   ```
1. **Add & analyze a reference video** in `references/<style-name>/` using `watch` or `rea-video`:
   ```powershell
   .\.venv\Scripts\rea-video.exe --help
   ```
2. **Start a new video project** in `projects/<project-name>/` referencing one or more styles from `references/` and asking your agent to plan with `shot-director` and build with `bang-motion`, `documentary-collage-motion`, `threejs-*`, or `still-to-film`.
3. **Preview & export**:
   - **Bang-Motion / Three.js**: Open `index.html?debug=1` to scrub frames interactively, snapshot with `node .agents/skills/bang-motion/scripts/snap.mjs` or Playwright (`webapp-testing`), and export 60fps PNGs with `export-frames.mjs` + `ffmpeg`.
   - **Documentary Collage (`HyperFrames`)**: Lint with `npx -y hyperframes lint <project_dir>`, inspect snapshots with `npx -y hyperframes snapshot`, render with `npx -y hyperframes render`, and grade with `style_grade.py`.
