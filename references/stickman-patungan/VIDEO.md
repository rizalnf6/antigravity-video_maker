---
videomd: 1
name: karyawan-ini-tolak-patungan-makan-tim-satu-meja-kesal
description: 'A 71-second Indonesian 2.5D/3D stickman drama Short where a quiet employee refuses to split a Rp2.4M team dinner bill evenly, gets shamed by coworkers, and proves via an itemized receipt and takeaway Made with (inferred): 3D render 100%'
source:
  file: Karyawan Ini Tolak Patungan Makan Tim, Satu Meja Kesal.mp4
  sha256: 4b93ccb9686b0e326f890b6fd316489feaf4dab59ae1a0e47c3398f691e30e2d
  duration: 71.367
  size: 720x1280
  fps: 30.0
  aspect: '9:16'
shots: 5
lang: en
made_mix:
  cg_3d: 1.0
confidence: 0.788
readers:
- tools
- agent
open_questions: 2
generator:
  name: rea-video
  version: 0.1.0
---

# Karyawan Ini Tolak Patungan Makan Tim, Satu Meja Kesal.mp4

**Verdict** (inferred): Mixed production: 3D render 100%; overlays: styled text, text labels, subtitles, title (composited in code / an editor); real material used: UI screenshot (20.6s); audio: voice + music 80.7BPM (to confirm, leaning stock library music) + 28 sound effects; packaging: 1 subtitle lines, text labels ×170, 17 sound effects land on text / sticker pops
**What it says**: A 71-second Indonesian 2.5D/3D stickman drama Short where a quiet employee refuses to split a Rp2.4M team dinner bill evenly, gets shamed by coworkers, and proves via an itemized receipt and takeaway
**Narrative**: #01 grab attention → #02 turn → #03-04 show evidence → #05 deliver the conclusion
**Made with** (inferred, by duration): 3D render 100%
**Remake**: 5 3D render shots → 5 generation units, 7 MiniMax H3 / H3 Max calls
**Real material to collect**: 2 shots (29% of the duration), list in `video/remake.md`

## Next steps

- Remake: Capsule Cinema does the generation, assembly and checks. `rea-video remake <this dir>` hands over to it, does what can be done automatically and keeps the original elsewhere; `remake/status.md` says per shot what is left. Add incoming clips to `remake/mine.json` and run it again
- AI shots: prompts are in the generation units of `video/remake.md`; for automatic generation use Capsule Cinema: `scripts/remake_reference.py prepare <this dir>`, then `run <jobs.json> --dry-run` (paid: ask the user first)

## Open questions

- No AI listened to the soundtrack (the review covered the picture only): real voice versus TTS is inferred from the waveform; the effects were found on the separ…
- music source to confirm: most likely stock library music (63%); how to check is under “Sound”

## Map

Read this page first; for detail, open only the file you need. Each line is `path | ~tokens | what is in it · when to read it`; paths are relative to this directory.

```videomd-map
video/timeline.md | 647 | Timeline: one line per shot · what a stretch says, which shots need review, how a shot was made
video/content.md | 324 | Content and structure · what it says, the narrative line, structure, the script
video/cast.md | 679 | Cast, scenes and props · reference images for characters, first-frame prompts
video/sound.md | 991 | Sound · voice, music, sound effects, beats and sources
video/rhythm.md | 389 | Rhythm and key frames · when cuts and transitions happen, shot lengths, the change curve, key frames of each shot
video/packaging.md | 4248 | Packaging · subtitles, styled text, stickers, picture-in-picture: timing and style
video/remake.md | 4087 | Remake plan · generation units, shoots, code builds, real material to collect, acting and emotion
video/shots/*.md | 1104 | Per-shot detail, tokens per file on average · checking one shot: what is seen, the inference and its basis, prompts, frames
breakdown.json | 151951 | Full raw data · for programs; a model rarely needs it
shots/ | - | contact sheet, first and last frame of each shot · checking by eye
storyboard.jpg | - | storyboard of the whole video · the whole video at a glance
stems/ | - | voice, music and effects stems · listening, remaking the sound
sfx/ | - | a clip of each sound effect · finding matching effects
packaging/ | - | subtitle files, packaging timeline, sticker frames · remaking subtitles and packaging
audio.png | - | waveform and beat chart · seeing the rhythm
```

## How to read

- One shot per line: `#<n> start-end (s) | key value | …`. A key ending in `~` is the tools' inference; keys without it are visible on screen or measured directly.
- `story` job in the story and the point · `seen` what is on screen · `act` acting (emotion, strength, face) · `camera` camera move · `overlay` overlays · `made~` how it was made (inferred) · `material~` where the material came from (inferred) · `remake` remake route · `flag` needs a second look
- Full detail for a shot is in `video/shots/<n>.md` (e.g. `video/shots/07.md`).
- What is “seen” can be checked against the frames; what is “inferred” is the tools' and image readers' judgement, with the basis in each shot file. When they disagree, trust the frames.
