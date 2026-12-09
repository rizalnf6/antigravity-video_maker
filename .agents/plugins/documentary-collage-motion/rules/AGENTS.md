# Documentary Collage Motion Studio (v2.0) — Permanent Guardrails

Whenever the user asks to create, remix, edit, or replicate a documentary mixed-media collage video (Vox / EarnEdits / Hedy Lamarr / History of Money / Zipper aesthetic), enforce these non-negotiable standards:

## 1. Anti-Slide-Slop Law (Zero Tolerance)
- **NEVER** build PowerPoint / SaaS slide decks disguised as video: NO `border-left` UI boxes, NO pill/kicker badges, NO multi-sentence paragraph walls, NO `FONTE:` footers, NO 5–7s static holds.
- **Pacing & Copy Discipline**: Target **10–14 distinct visual beats per ~28–35s short** (`1.5s–2.6s` per beat, accelerating to `0.20s–0.28s` / 6–8 frames during Match-Cut Montages). Keep hero screen typography to **1–3 punchy words** or a single bold anchor number (`lining-nums tabular-nums`).
- **Tactile Materiality**: Every frame must sit on authentic textured physical material (broadsheet newsprint, accounting ledger, woven linen, dark walnut desk, baize felt, obsidian studio paper, real photography, or real 35mm archival footage) — NEVER flat solid CSS colors or blurry monochrome noise clouds.

## 2. Physical Entrances Over Lazy Fades
- **PROHIBITED as default entrance**: `tl.fromTo(el, { y: 20, opacity: 0 }, { y: 0, opacity: 1 })`.
- Every element must enter the physical stage using a deliberate kinetic device:
  1. **Rise Snap**: offscreen `y: +480 → 0, scale: 1.12 → 1.0`, `power4.out`.
  2. **Heavy Drop + Rebound + 3-Frame `#cam` Impact Shake**: `y: -760 → 0`, `power3.in`, triggering `±8–14px` 3-frame camera shake on contact.
  3. **3D Perspective Toss**: `perspective: 1050px`, `rotationY: ±65° → 0°, rotationX: ±24° → 0°, scale: 1.4 → 1.0`, `power4.out`.
  4. **Brush / Mask Clip-Path Reveal**: `clip-path: inset(0 100% 0 0) → inset(0 0% 0 0)` or `inset(100% 0 0 0) → inset(0% 0 0 0)`, `expo.out`.
  5. **Hand-Follow-Path**: photographic hand + calibrated pen nib locked to `path.getPointAtLength(p * L)` drawing live ink loops/underlines.
  6. **Stop-Motion Background Swap**: `steps(1)` hard-cutting 4 distinct broadsheet/ledger sheets (`0.36s–0.44s` cadence) behind smooth foreground props.
  7. **Instant Print-In / Stamp Pop**: `steps(1)` visibility + `scale: 1.7 → 1.0`, `back.out(1.8)`.

## 3. Speed-Blur Seam Law & Seamless Hero Transitions
- **EVERY non-flash cut** must obey paired kinetic motion across the boundary:
  - Outgoing beat finishes accelerating (`power3.in` + `filter: blur(0→14px)` over `0.20–0.25s`).
  - Incoming beat lands decelerating in the matching vector (`power4.out` + `filter: blur(14px→0)` over `0.24–0.26s`).
- Always enable `data-motion-blur="on"` on the root HyperFrames composition.
- Use physical hero transitions with 100% pixel continuity:
  - **Two-Sided Silhouette Lens Wipe** (outgoing sweeps `x: +1020 → 0`; incoming sweeps `x: 0 → -1080`).
  - **1:1 Scale-Matched Hollow Portal Fly-Through** (e.g., hollow brass loupe scaling `1.0 → 5.8x` while inner circular preview counter-scales `0.72 → 0.25` to arrive at `1.45x` matching next beat).
  - **Pixel-Exact Torn-Paper Rip Wipe** (capture exact final frame of Beat N via `hyperframes snapshot`, map it onto `#tear-left` and `#tear-right` jagged deckled halves in Beat N+1, hide white fiber edges at `t=0` and rip apart at `t=0.02s`).
  - **Camera Z-Rotation Sweep** (`rotation: 0 → -38deg` out → `+38deg → 0` in).

## 4. Action Metaphors & Real Assets
- Drive every beat with **physical cause-and-effect** instead of static labeled props (e.g., a studio-lit 5 KG brass weight dropping into a balance pan to violently tip the beam; a walnut rubber stamp slamming down and lifting to leave wet ink; real photographic Polaroids tossed onto an evidence board and strung with crimson thread).
- Use **Blender 5.2+ (`BLENDER_EEVEE`, `film_transparent=True`, AgX, 3-point studio lighting)** for metallic/hardwood physical props (brass loupes, balance scales, weights, stamps) — NEVER flat boxy clip-art.
- For macOS ONNX matting (`rembg`), **NEVER run two `rembg` processes concurrently** (CoreML deadlock). Always run sequentially with `providers=["CPUExecutionProvider"]`, using `u2net_human_seg` for 22–30 frame 35mm video rotoscoping (`~0.35s/frame`) and `birefnet-general` for hero still cutouts (`alpha > 110`, keep main contour, 1–2px erode).

## 5. Mandatory 3-Gate Visual QA Loop
Never ship a rendered video without passing all 3 visual gates audited by `collage-qa-reviewer` (`Model: "flash"`):
- **Gate 1 (Cutouts & Props)**: Checkerboard contact sheet verifying zero opaque background boxes, zero white/grey halos, clean Blender PBR alignment, and authentic imagery.
- **Gate 2 (Pre-Render 24 Frames)**: `npx -y hyperframes lint` (`0 errors, 0 warnings`) + 24 strategic `--at` snapshots verifying zero slide slop, crisp margins, and physical action legibility.
- **Gate 3 (Final Graded MP4 + Transition Seams)**: 24 frames + 4-row sequential transition seam strips extracted **directly from the final graded MP4** (`out_master.mp4`) plus `audit_motion.py` phase/fps verification (`effective_fps ~ 10.0` for Look A `--phase 1` or `~12.0` for Look B).
