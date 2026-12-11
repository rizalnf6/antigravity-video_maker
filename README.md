# Agentic Video Framework

A modular, skill-driven workspace for **analyzing reference videos** and **generating production-grade videos** across multiple styles: browser motion graphics & explainers, 9:16 documentary mixed-media collages, 3D Three.js scenes, and depth-parallax still-to-film projects.

## Apa Saja yang Bisa Dibuat (Selain Stickman)?

Workspace ini mendukung berbagai format video (16:9, 9:16, maupun 1:1) tanpa harus memakai karakter stickman:

| Gaya / Format Video | Engine / Skill Utama | Ciri Visual & Penggunaan Terbaik | Contoh di Repo / Starter |
|---|---|---|---|
| **9:16 Documentary Mixed-Media Collage** *(Vox / EarnEdits)* | `documentary-collage-motion` (`.agents/plugins/`) | Video vertikal dokumenter cepat (10–14 beat/30s), entrance fisik GSAP, rotoscoping 35mm `archive.org` + teks di belakang subjek, Polaroid/koran taktil, Foley prosedural, QA 3-Gate. | Look A (`10fps` CRT), Look B (`12fps` Parchment), Hybrid (`--split-at`), *Cyanotype Blueprint*, *Broadsheet Newspaper*, *Dark Telemetry* |
| **Explainer & Visual Journalism** *(6 Gaya)* | `bang-motion` (`references/explainer.md`) | **1. Kartun Kolase** (kertas krem + cutout)<br>**2. Jurnalisme Visual** (hitam + foto asli + highlighter)<br>**3. Katalog Putih** (grid putih + cutout produk)<br>**4. Sketsa Vintage** (sepia + ilustrasi ukiran)<br>**5. Aksi Kontinu Vektor** (dunia SVG mengalir)<br>**6. Kartun Panggung** (tokoh bersendi flat cerah) | `series/everyday-science-id/`, `series/chinese-indonesian-100/`, `.agents/skills/bang-motion/assets/starter-explainer-*.html` |
| **Promo Produk, Opener, SaaS Tour & Kinetic Typography** | `bang-motion` (`references/opener-konsep.md`) | 19 konsep terstruktur: tur di dalam UI, before/after split, makro produk, estafet benda, tipografi lirik/kinetik mengikuti audio, bumper logo (3–8 dtk), intro/outro kanal, & lower-third. | `.agents/skills/bang-motion/assets/starter-opener.html` |
| **Still-to-Film (2.5D Depth Parallax)** | `still-to-film` + `shot-director` | Mengubah foto atau gambar AI diam menjadi film sinematik dengan depth map (`Depth Anything V2`), upscale 4x, kamera WebGL2 (`HyperFrames`), animasi air/energi/sprite, & opsional CG Blender. | `.agents/skills/still-to-film/templates/depth-shot/` |
| **3D Scenes, Shaders & Product Render** | `threejs-*` (13 skill) | Adegan 3D WebGL / WebGPU + TSL, animasi glTF/skeletal, partikel, dan post-processing (*bloom*, *DoF*) yang disinkronkan ke timeline deterministik `seek(t)`. | `series/chinese-indonesian-100/template.html` |
| **Roblox-Style Blocky 3D Video (R6 / R15)** | `roblox-style-video` | Video pendek & cerita 9:16 dengan semua karakter blocky R6/R15 (Noob, Bacon, Y2K, custom look), dialog + bubble chat, akting & ekspresi 2D decal, soundtrack/SFX, atau VO ElevenLabs (`dialogue[].audio`), render MP4/GIF lokal offline tanpa Roblox Studio, plus export `.luau` & prompt I2V (Kling/Sora/Seedance/Hailuo). | `.agents/skills/roblox-style-video/templates/` |
| **Remix Video Referensi** | `watch` + `rea-video` + `shot-director` | Bedah video URL/lokal menjadi breakdown per shot (`VIDEO.md` + `report.html`), lalu adaptasi ritme & bahasanya ke salah satu engine di atas. | `references/*` |
| **Audio, VO & Dubbing** | `elevenlabs` skills + `synth_foley.py` | Voiceover TTS (default Nara `kpuGiOkiaFKT5KG9iFbD`, `eleven_v4`), sound effects, musik latar, isolasi vokal, voice changer, dan dubbing. | `lib/elevenlabs_tts.py`, `lib/elevenlabs.js` |

### Cara Memilih Gaya yang Tepat

- **Konten edukasi / sejarah / finansial / biografi vertikal (9:16) bergaya editorial** → pakai `documentary-collage-motion` (*Look A* untuk topik modern/tech/ekonomi, *Look B* untuk arsip/sejarah, atau `--split-at` untuk transisi masa lalu → modern).
- **Berita, isu viral, atau explainer tanpa wajah/karakter** → pakai `bang-motion` gaya **Jurnalisme Visual** atau **Sketsa Vintage**.
- **Demo aplikasi, SaaS, peluncuran produk, atau tipografi musik/event** → pakai `bang-motion` (`starter-opener.html`) dengan salah satu dari 19 konsep non-template.
- **Trailer atau video puitis/sinematik dari kumpulan foto/ilustrasi AI** → pakai `still-to-film`.
- **Visualisasi objek 3D interaktif, makanan/produk 3D, atau shader** → pakai `threejs-*`.
- **Video cerita/skit/animasi dengan semua karakter bergaya Roblox (R6/R15)** → pakai `roblox-style-video`.

### Contoh Prompt untuk Memulai Proyek Baru

- **Documentary Collage (Look A 10fps CRT)**:
  > *"Buatkan video 9:16 berdurasi 30 detik gaya documentary-collage-motion Look A 10fps CRT tentang sejarah QRIS di Indonesia, lengkap dengan 12 beat taktil, rotoscoping arsip, Hand-Follow-Path, SFX Foley, dan QA 3-Gate."*
- **Documentary Collage (Look B 12fps Parchment / Sejarah)**:
  > *"Buatkan short 9:16 gaya documentary-collage-motion Look B 12fps Parchment tentang asal-usul jalur rempah Nusantara, pakai Polaroid, stempel tinta merah, dan transisi Torn-Paper Rip."*
- **Jurnalisme Visual (`bang-motion`)**:
  > *"Buatkan video explainer 9:16 berdurasi 45 detik gaya Jurnalisme Visual (latar gelap, foto arsip/berita, highlighter kuning) tentang dampak El Nino ke harga beras."*
- **Promo / SaaS UI Tour (`bang-motion`)**:
  > *"Buatkan opener/promo produk 16:9 berdurasi 30 detik untuk aplikasi [nama/deskripsi] menggunakan konsep Perjalanan di dalam UI atau Sebelum/Sesudah."*
- **Still-to-Film (2.5D Parallax)**:
  > *"Ubah 6 gambar ilustrasi di folder `projects/tes-film/assets/` menjadi video trailer 9:16 2.5D depth-parallax dengan still-to-film dan shot-director."*
- **Roblox-Style Blocky 3D Video (`roblox-style-video`)**:
  > *"Buatkan video pendek 9:16 bergaya Roblox berdurasi 30 detik tentang dua karakter R6 berebut kursi terakhir di kereta, lengkap dengan dialog bahasa Indonesia (VO Nara ElevenLabs), subtitle, dan render MP4 final."*

## Directory Layout

- `.agents/skills/` — Installed Agent Skills (`watch`, `rea-video`, `shot-director`, `still-to-film`, `bang-motion`, `roblox-style-video`, `webapp-testing`, ElevenLabs audio/TTS skills, and 13 `threejs-*` skills).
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
   - **Roblox-Style Video (`roblox-style-video`)**: Direct a script with `node .agents/skills/roblox-style-video/scripts/director.mjs`, audit with `drift_check.mjs`, and render locally to MP4/GIF with `node .agents/skills/roblox-style-video/scripts/render_preview.mjs --spec <episode.json> --out-dir <dir>` (prepend `.venv\Scripts` to `PATH` for `ffmpeg`).
