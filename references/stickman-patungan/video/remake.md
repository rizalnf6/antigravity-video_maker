---
videomd: 1
part: remake
tokens: 4075
---

## Remake plan

### Step by step

This is a 3D / animation. Do the steps in this order; the detail for each is in the matching subsection below.

1. **Write the content**: write yours in the same 4 steps as the original (narrative line under “Content and structure”)
2. **Collect material**: the real material in the picture (UI screenshot) needs the original files, listed under “What to prepare”; one reference image per recurring character to lock appearance across shots: Rizal, Pak Bagas, Rekan Satu Meja, Mela, Pelayan (Mas)
3. **Generate**: 7 calls (71 s), several shots each. Each shot gets one source frame for composition (subtitles erased, in `remake/refs/`), the swapped-in people, animals and products get reference images, and the prompt lists the shots in order
4. **Adapt the prompts to your model**: each unit's draft is already laid out in MiniMax H3 / H3 Max's shot, tag and audio format; refine it against the model's prompt guide before generating, or have the agent rewrite it against the guide
5. **Voice**: the original is TTS voice-over; record it yourself or use TTS; delivery per “Acting and emotion”
6. **Edit**: follow the order and lengths in the shot list; the original has 5 shots at 14.3s each; 3 transitions under “Edit”
7. **Subtitles and styled text**: import `packaging/subtitles.srt` and replace the words; timing and style under “Packaging layer”
8. **Music**: find a track at the same tempo and mood (source: to confirm, about 81 BPM, F major)
9. **Sound effects**: 28; place similar ones from a library at the times under “Sound”
10. **Put it together and compare**: hand the shots you made to the agent; it places them on the original timeline, keeps the original where yours are missing, and renders a side-by-side comparison with the original

**5 3D render shots → 5 generation units, 7 MiniMax H3 / H3 Max calls**

### Generation units

- **How it is generated**: multi-shot from key frames

| Part | Shots | Time | Length | Prepare |
|---|---|---|---|---|
| G1 | #1 | 0.0–12.7s | 12.7s | reference images |
| G2 | #2 | 12.7–32.2s | 19.5s (2 calls) | reference images |
| G3 | #3 | 32.2–45.0s | 12.8s | reference images |
| G4 | #4 | 45.0–52.8s | 7.7s | reference images |
| G5 | #5 | 52.8–71.4s | generate 10s, trim to 9.3s (2 calls) | reference images |

**Why it is split this way**

- Grouping: consecutive shots share a call where they fit, ≤10s per call, ≤4 shots; a long stretch is cut at a scene change first
- Inputs: the model also takes reference video, but key frames are used here: one key frame per shot fixes composition and look, swapped-in things get their own images
- Audio: the model can generate action sound effects and ambience along with the picture; voice-over is better done as separate TTS and mixed in, so copy and timing stay editable
- Packaging: the text label, subtitle on the generated shots is post-production packaging: keep it out of the prompts (erased from source references) and lay it back on from the packaging timeline after generation

**Frames to make first (5)**

When swapping people or products, or switching to shot-by-shot image-to-video, prepare each shot's first frame as below:

| Shot | Role | How | Reference images | Save as |
|---|---|---|---|---|
| #1 | first frame | text-to-image (also serves as character anchor image) | `shots/shot_001_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot001.png` |
| #2 | first frame | image-to-image / reference edit (lock character look) | anchor frame from shot #1 (locks Rizal look and outfit); `shots/shot_002_first.jpg` (source first frame: shot framing and pose reference) | `remake/redrawn/shot002.png` |
| #3 | first frame | image-to-image / reference edit (lock character look) | anchor frame from shot #1 (locks Rekan Satu Meja look and outfit); `shots/shot_003_first.jpg` (source first frame: shot framing and pose reference) | `remake/redrawn/shot003.png` |
| #4 | first frame | text-to-image (or low-denoise I2I from source frame) | `shots/shot_004_first.jpg` (source first frame: composition and style reference) | `remake/redrawn/shot004.png` |
| #5 | first frame | image-to-image / reference edit (lock character look) | anchor frame from shot #1 (locks Rizal look and outfit); `shots/shot_005_first.jpg` (source first frame: shot framing and pose reference) | `remake/redrawn/shot005.png` |

- **#1 first frame (text-to-image (also serves as character anchor image))**
  - Image prompt: Vertical 9:16. medium close-up, subject centred in frame, camera push-in. Continuous 3D camera pan and push-in along a warm seafood restaurant dining table: starts on wide group view, pans right to a calm stickman character standing with a shoulder bag while a hijabi coworker reacts with wide eyes, then pans left to a smirking batik-clad coworker glaring across steaming dishes
- **#2 first frame (image-to-image / reference edit (lock character look))**
  - Image prompt: Keep the exact facial features and outfit from shot #1's anchor image: Vertical 9:16. medium shot, subject in the left of the frame, camera push-in. 3D camera tilts down to calculator and cash on table, pans left across glaring stickman coworkers, pans right to calm Rizal waving to a cheerful green-apron waiter, then whip-pans left to a panicked batik-clad coworker waving his hand
- **#3 first frame (image-to-image / reference edit (lock character look))**
  - Image prompt: Keep the exact facial features and outfit from shot #1's anchor image: Vertical 9:16. medium close-up, subject centred in frame, camera push-in. Cross-dissolve to restaurant table where a long itemized receipt lies on wood; 3D camera pushes in to top-down close-up of the top section while a 3D yellow highlighter circles the top subtotal box
- **#4 first frame (text-to-image (or low-denoise I2I from source frame))**
  - Image prompt: Vertical 9:16. medium close-up, subject centred in frame, camera push-in. 3D camera glides slightly downward and pushes closer onto the lower half of the paper receipt as the 3D yellow highlighter marker sweeps across the red takeaway section and Rp1.700.000 total
- **#5 first frame (image-to-image / reference edit (lock character look))**
  - Image prompt: Keep the exact facial features and outfit from shot #1's anchor image: Vertical 9:16. medium shot, subject centred in frame, camera push-in. Cross-dissolve from receipt to shocked stickman coworkers at the table as three white takeaway bags appear beside Pak Bagas; camera pans to Mela pulling back cash, back to sweating Pak Bagas, then pans right to Rizal happily winking by the exit doors with his briefcase

**G1 · shots #1 · 12.7s**

- reference images: source frames of shots #1 (subtitles erased)
- Acting #1 (key): annoyed (medium) · Rizal stays flat and calm; hijabi coworker widens eyes into O-mouth; Pak Bagas shifts from sly smirk to narrowed furrowed brows (voice first, then drive, see “Acting and emotion”)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Vertical 9:16; coloured ambient light, soft light, warm tones, background clearly blurred.
[Shot 1] Continuous 3D camera pan and push-in along a warm seafood restaurant dining table: starts on wide group view, pans right to a calm stickman character standing with a shoulder bag while a hijabi coworker reacts with wide eyes, then pans left to a smirking batik-clad coworker glaring across steaming dishes.Acting (moderate, not exaggerated): Rizal stays neutral while a hijabi coworker widens her eyes and Pak Bagas shifts from smirk to furrowed glare (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G2 · shots #2 · 19.5s**

- reference images: source frames of shots #2 (subtitles erased)
- Acting #2 (key): nervous (strong) · Mela frowns behind glasses; coworkers squint cynically; Rizal keeps calm smile; waiter beams widely; Pak Bagas widens eyes with wavy nervous mouth (voice first, then drive, see “Acting and emotion”)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Vertical 9:16; coloured ambient light, soft light, warm tones, background clearly blurred.
[Shot 1] 3D camera tilts down to calculator and cash on table, pans left across glaring stickman coworkers, pans right to calm Rizal waving to a cheerful green-apron waiter, then whip-pans left to a panicked batik-clad coworker waving his hand.Acting (openly expressed, features stay natural): Coworkers glare cynically while Rizal calmly waves to the smiling waiter, causing Pak Bagas to panic with wide eyes and raised hand (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G3 · shots #3 · 12.8s**

- reference images: source frames of shots #3 (subtitles erased)
- Acting #3: curious (light) · Mela and pink-hijab coworker look down attentively at the receipt (voice first, then drive, see “Acting and emotion”)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Vertical 9:16; coloured ambient light, soft light, warm tones, background clearly blurred.
[Shot 1] Cross-dissolve to restaurant table where a long itemized receipt lies on wood; 3D camera pushes in to top-down close-up of the top section while a 3D yellow highlighter circles the top subtotal box.Acting (very subtle, barely visible): Coworkers look down at the long receipt placed on the table before the camera focuses on the top rows (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G4 · shots #4 · 7.7s**

- reference images: source frames of shots #4 (subtitles erased)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Vertical 9:16; coloured ambient light, soft light, warm tones, background clearly blurred.
[Shot 1] 3D camera glides slightly downward and pushes closer onto the lower half of the paper receipt as the 3D yellow highlighter marker sweeps across the red takeaway section and Rp1.700.000 total. (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**G5 · shots #5 · 18.6s**

- reference images: source frames of shots #5 (subtitles erased)
- Acting #5 (key): shocked (strong) · Coworkers freeze with wide round eyes and open O-mouths; waiter grins happily; Pak Bagas freezes with wide eyes and wavy mouth; Rizal ends with arched happy eye (voice first, then drive, see “Acting and emotion”)

Draft prompt (in MiniMax H3 / H3 Max's layout; check it and put the final into remake/prompts.json before generating):

```text
integrated_multimodal_description: Generate the shots below in order in one go, hard cuts between them; each shot takes composition, size and camera from its source frame image. Vertical 9:16; coloured ambient light, soft light, warm tones, background clearly blurred.
[Shot 1] Cross-dissolve from receipt to shocked stickman coworkers at the table as three white takeaway bags appear beside Pak Bagas; camera pans to Mela pulling back cash, back to sweating Pak Bagas, then pans right to Rizal happily winking by the exit doors with his briefcase.Acting (openly expressed, features stay natural): Coworkers freeze with wide eyes as takeaway bags arrive, Mela pulls her money back, Pak Bagas sweats nervously, and Rizal winks with a smile by the exit (composition: <Picture 1>)
overall_soundscape: Only the natural sounds of the actions on screen.
non_diegetic_music: N/A
```

**Prompt guides for MiniMax H3 / H3 Max**

- https://huggingface.co/MiniMaxAI/MiniMax-H3/raw/main/docs/VIDEO_PROMPT_WRITING_GUIDE_base_en.md
- https://huggingface.co/MiniMaxAI/MiniMax-H3/raw/main/docs/VIDEO_PROMPT_WRITING_GUIDE_ref_en.md
- https://platform.minimax.io/docs/api-reference/video-generation-v2-create
- https://docs.comfy.org/tutorials/video/minimax/minimax-h3-prompt-guide.md

### Real material in the picture (the original files are needed)

2 shots, 20.57s (29%) contain real material (screen recordings, screenshots, photos, embedded video); a model cannot stand in for them:

- **UI screenshot** (part of the frame x8% y35% w81% h65%): shots #3, 12.8s in all
- **UI screenshot** (part of the frame x20% y46% w62% h23%): shots #4, 7.7s in all

### Acting and emotion

In a prompt, describe the visible expression and movement rather than words like “happy” or “sad”, and keep it smaller rather than bigger (strong emotion words tend to give mask faces and forced smiles); get the expression right in the first frame; for shots with lines, make the voice with its delivery first and let the picture act to it. For generated shots the Face and Movement below are already in the generation-unit prompts.

| Shot | Who | Emotion (strength) | Face | Movement / change | Delivery | How to get it |
|---|---|---|---|---|---|---|
| #1 | A (Rizal), B (Pak Bagas), C (C | annoyed (medium) ★key | Rizal stays flat and calm; hijabi coworker widens eyes into O-mouth; Pak Bagas shifts from sly smirk to narrowed furrowed brows | Rizal stands beside chair; coworkers sit upright around the table; 0.0s All coworkers sit calmly at the table; 4.0s Rizal stands by his chair; hijabi coworker gasps; 10.0s Pak Bagas narrows eyes and glares across the table | Off-screen Indonesian male narrator delivering fast, conversational story narration and character di | voice first, then drive |
| #2 | A (Rizal), B (Pak Bagas), D (M | nervous (strong) ★key | Mela frowns behind glasses; coworkers squint cynically; Rizal keeps calm smile; waiter beams widely; Pak Bagas widens eyes with wavy nervous mouth | Rizal waves arm toward waiter; Pak Bagas raises arm to block at the end; 0.0s Pak Bagas glares sternly; 5.0s Mela and coworkers frown and glare sideways; 11.5s Rizal smiles calmly and waves to the waiter; 16.5s Pak Bagas sweats and panics, waving to stop | Indonesian male narrator voices Mela, Rizal, and Pak Bagas with rising urgency | voice first, then drive |
| #3 | D (Mela), C (Coworkers) | curious (light) | Mela and pink-hijab coworker look down attentively at the receipt | Coworkers lean slightly forward before camera tilts down to the paper | Indonesian male narrator explains Rizal's order and seafood allergy | voice first, then drive |
| #5 | B (Pak Bagas), D (Mela), E (Wa | shocked (strong) ★key | Coworkers freeze with wide round eyes and open O-mouths; waiter grins happily; Pak Bagas freezes with wide eyes and wavy mouth; Rizal ends with arched happy eye | Mela quietly slides cash back; Rizal slings briefcase over shoulder by exit doors; 0.0s Coworkers gasp as takeaway bags are placed; 9.0s Mela narrows eyes and pulls money back; 12.5s Pak Bagas freezes in cold sweat beside the 3 bags; 15.5s Rizal stands by the exit smiling and winking | Indonesian male narrator voices the innocent waiter and Rizal's calm, witty closing punchline | voice first, then drive |

- **voice first, then drive**: Speaking: make the voice with its delivery first (TTS with tone tags only where the emotion turns, or a real recording), then drive mouth and face from that audio (Kling Avatar, OmniHuman); with a video model that makes sound itself, put the line and its delivery in the prompt together
