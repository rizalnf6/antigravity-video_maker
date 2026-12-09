# Agentic Video Framework

A modular, skill-driven workspace for **analyzing reference videos** and **generating production-grade videos** (browser motion graphics, 3D Three.js scenes, and depth-parallax still-to-film projects).

## Directory Layout

- `.agents/skills/` — Installed Agent Skills (`watch`, `rea-video`, `shot-director`, `still-to-film`, `bang-motion`, `webapp-testing`, `elevenlabs`, and 13 `threejs-*` skills).
- `.agents/plugins/` — Installed Antigravity plugin bundles (including `documentary-collage-motion` for 9:16 mixed-media documentary collage videos with HyperFrames, rotoscoping, tactile surfaces, CRT/parchment grading, and 3-Gate visual QA).
- `references/` — Reference videos and their `VIDEO.md` / `report.html` breakdowns so styles can be reused across projects.
- `projects/` — Individual video projects (`projects/<name>/`), each with its brief, shot list, source composition, and exports.
- `packages/rea-video/` — Local editable source of the `rea-video` reverse-engineering CLI.
- `AGENTS.md` — Workflow rules connecting all skills into one end-to-end video pipeline.

## Quick Start (After `git clone` / `git pull`)

0. **Bootstrap Node, Python & ElevenLabs (Nara Indonesian Voice)**:
   ```powershell
   .\setup.ps1
   ```
   Atau langsung cek/konfigurasi ElevenLabs + suara Nara (`kpuGiOkiaFKT5KG9iFbD`):
   ```powershell
   .\.venv\Scripts\python.exe scripts\setup_elevenlabs.py --connect
   ```
1. **Add & analyze a reference video** in `references/<style-name>/` using `watch` or `rea-video`:
   ```powershell
   .\.venv\Scripts\rea-video.exe --help
   ```
2. **Start a new video project** in `projects/<project-name>/` referencing one or more styles from `references/` and asking your agent to plan with `shot-director` and build with `bang-motion`, `documentary-collage-motion`, `threejs-*`, or `still-to-film`.
3. **Preview & export**:
   - Open `index.html?debug=1` in a browser to scrub frames interactively.
   - Snapshot key timestamps with `node .agents/skills/bang-motion/scripts/snap.mjs` or Playwright (`webapp-testing`).
   - Export 60fps PNGs with `export-frames.mjs` and encode with `ffmpeg`.
