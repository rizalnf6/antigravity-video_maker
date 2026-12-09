<p align="center">
  <img src="assets/logo.svg" alt="Documentary Collage Motion Studio Logo" width="120" />
</p>

<h1 align="center">Documentary Collage Motion Studio (v2.0)</h1>

<p align="center">
  <strong>An open-source Antigravity Studio Plugin for creating broadcast-grade 9:16 documentary mixed-media collage shorts</strong><br/>
  HyperFrames · GSAP Speed-Graph Physical Entrances · Speed-Blur Seam Law · 35mm Rotoscoping · Blender PBR Props · 3-Gate Visual QA
</p>

---

## Why This Exists

Most AI-generated vertical videos devolve into flat PowerPoint slides disguised as motion graphics (`border-left` UI cards, kicker badges, paragraph walls, and lazy `opacity: 0 → 1` fades).

**Documentary Collage Motion Studio v2.0** encodes the craft of editorial documentary studios (*Vox*, *EarnEdits*, *Hedy Lamarr*, *History of Money*, *The Zipper*) into a reusable Antigravity bundle:

- **Anti-Slide-Slop Guardrails (`rules/AGENTS.md`)** — Permanent rules banning SaaS UI cards, text walls, and slow static holds; enforcing 10–14 distinct tactile visual beats per ~30s short (`1–3` hero words).
- **7 Physical Entrance Devices** — `Rise Snap`, `Heavy Drop + Rebound + 3f #cam Impact Shake`, `3D Perspective Toss`, `Brush / Mask Clip-Path Reveal`, `Hand-Follow-Path` (sub-pixel pen nib tracking live SVG ink loops), `Stop-Motion Broadsheet/Ledger Swap`, and `Instant Stamp Pop`.
- **Speed-Blur Seam Law & 4 Hero Physical Transitions**:
  - **Pixel-Exact Torn-Paper Rip Wipe** (captures exact final frame of Beat N and physically tears it down the middle with deckled white fibers into Beat N+1)
  - **1:1 Scale-Matched Hollow Portal Fly-Through** (e.g., hollow antique brass loupe expanding past viewport with counter-scaled inner preview)
  - **Two-Sided Silhouette Lens Wipe** (motion-blurred pedestrian passing across the cut)
  - **Camera Z-Rotation Sweep** (`-38°` exit → `+38°` arrival)
- **Authentic Real Assets & Blender PBR Props** — Public-domain 35mm `archive.org` video rotoscoping (`u2net_human_seg` safe sequential `CPUExecutionProvider`), hero `birefnet-general` cutouts, Blender 5.2+ studio-lit metallic/hardwood props, aged photographic Polaroids, and procedural Foley SFX (`paper_rip`, `brass_clank`, `stamp_slam`, `pen`, `shutter`, `crinkle`).
- **Forensic Analog Looks** — **Look A** (`10fps` Editorial Archival CRT with `--phase 1` Posterize Time & subtle scanlines) and **Look B** (`12fps` Vintage Parchment Scrapbook).
- **Mandatory 3-Gate Visual QA (`agents/collage-qa-reviewer.md`)** — Bundled auditor subagent verifying Gate 1 (checkerboard cutouts & PBR props), Gate 2 (24-frame pre-render anti-slop & margins), and Gate 3 (final graded MP4 + 4-frame sequential transition seam strips).

---

## Installation

### Option 1 — Global Antigravity Plugin (Recommended)

```bash
git clone https://github.com/99phx/documentary-collage-motion.git \
  ~/.gemini/config/plugins/documentary-collage-motion
```

### Option 2 — Per-Workspace / Team Repository

```bash
git clone https://github.com/99phx/documentary-collage-motion.git \
  .agents/plugins/documentary-collage-motion
```

### Option 3 — Download Release ZIP

Download `documentary-collage-motion-v2.0.0.zip` from [GitHub Releases](https://github.com/99phx/documentary-collage-motion/releases) and extract into `~/.gemini/config/plugins/documentary-collage-motion/`.

Antigravity automatically discovers the plugin on the next turn (manage it anytime under **Customizations → Plugins**).

---

## Prerequisites

- **Node.js 18+** (runs `npx -y hyperframes` CLI)
- **FFmpeg** (`brew install ffmpeg` on macOS)
- **Python 3.11 / 3.12** — set up the media environment with:
  ```bash
  bash ~/.gemini/config/plugins/documentary-collage-motion/skills/documentary-collage-motion/scripts/setup_env.sh
  ```
- **Blender 5.0+** *(optional)* — for studio-lit PBR metallic & hardwood transparent props (brass loupes, balance scales, calibration weights, walnut rubber stamps).

---

## Bundle Structure

```text
documentary-collage-motion/
├── plugin.json                                     # Antigravity plugin manifest
├── README.md                                       # Documentation
├── LICENSE                                         # MIT License
├── assets/
│   └── logo.svg                                    # Editorial collage emblem
├── rules/
│   └── AGENTS.md                                   # Always-on Anti-Slop & Speed-Blur guardrails
├── agents/
│   └── collage-qa-reviewer.md                      # Bundled 3-Gate visual QA auditor subagent
└── skills/
    └── documentary-collage-motion/
        ├── SKILL.md                                # v2.0 Master Production Playbook
        ├── references/
        │   ├── 01-motion-and-easing.md             # Speed-Graph curves & 9 movement types
        │   ├── 02-colors-and-looks.md              # Look A (10fps CRT) & Look B (12fps Parchment)
        │   ├── 03-transitions-catalog.md           # 18+ transitions + Speed-Blur Seam Law
        │   ├── 04-cutout-and-rotoscoping.md        # BiRefNet, u2net_human_seg & Selective Color Pop
        │   ├── 05-typography-and-modules.md        # Editorial typography & lining-nums odometers
        │   ├── 06-assets-and-prompts.md            # Archival sourcing & Blender PBR studio props
        │   ├── 07-production-playbook-and-gotchas.md
        │   ├── 08-creative-remix-engine.md         # 6-axis remix & visual metaphor matrix
        │   └── 09-v2-physical-craft-and-seams.md   # Copy-paste v2 motion & hero seam recipes
        └── scripts/
            ├── archive_fetcher.py                  # archive.org 35mm public-domain clip downloader
            ├── roto_studio.py                      # Safe CPUExecutionProvider matting & deckled edges
            ├── tactile_studio.py                   # Polaroids, broadsheet/ledger swaps & Gate 1 sheets
            ├── synth_foley.py                      # Procedural documentary Foley SFX synthesizer
            ├── style_grade.py                      # Look A 10fps CRT & Look B 12fps Parchment grader
            ├── audit_motion.py                     # Forensic FPS, phase (mod3) & scanline auditor
            └── setup_env.sh                        # Python venv bootstrap script
```

---

## Starter Prompts

- *"Create a 30-second 9:16 documentary mixed-media collage short about [topic] in Look A 10fps CRT with 12 tactile beats, real 35mm rotoscoping, Hand-Follow-Path, and a Pixel-Exact Torn-Paper Rip transition."*
- *"Crie um vídeo curto documental em colagem mista 9:16 sobre [seu tema] no Look A 10fps CRT, com entradas físicas, Polaroids reais, efeitos sonoros sincronizados e auditoria nos 3 Gates visuais."*
- *"Audit and upgrade my HyperFrames video project by enforcing the Anti-Slop Law, Speed-Blur Seam Law, physical entrances, and Gate 1–3 visual checks."*

---

## License

MIT — see [LICENSE](LICENSE).
