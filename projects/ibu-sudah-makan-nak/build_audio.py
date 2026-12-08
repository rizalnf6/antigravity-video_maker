import asyncio
import json
import re
import subprocess
import wave
from pathlib import Path
import edge_tts
import numpy as np

PROJ_DIR = Path(r"h:\printing_video\projects\ibu-sudah-makan-nak")
AUDIO_DIR = PROJ_DIR / "audio"
SFX_DIR = Path(r"h:\printing_video\assets\sfx")
FFMPEG = r"h:\printing_video\.venv\Scripts\ffmpeg.exe"

VOICE = "id-ID-ArdiNeural"

# Exact verbatim 176-word narration across 11 shots!
# Target duration: STRICTLY 80.0 - 83.0 seconds (~81.5s), 2.0-2.5 words/sec!
# Mandatory pauses:
#   - 1.0 - 1.5s BEFORE "Tidak ada ayam" (Shot 6)
#   - 1.0 - 1.5s BEFORE "sekarang, Ibu yang makan" (Shot 10)
# Narration starts <= 0.3s after each shot starts (G13).
# Tuple: (id, shot, text, rate, pitch, volume, pause_before_s, pause_after_s)
SEGMENTS = [
    # SHOT 1 (~0.0 - 5.1s)
    ("s01a", 1, "Ibu bilang, setiap malam makannya ayam.", "+10%", "-2Hz", "+0%", 0.14, 0.12),
    ("s01b", 1, "Malam ini, Dino melihat sendiri piringnya.", "+10%", "-3Hz", "+0%", 0.0, 0.22),

    # SHOT 2 (~5.1 - 13.1s)
    ("s02a", 2, "Dino kerja di kota.", "+10%", "-2Hz", "+0%", 0.12, 0.14),
    ("s02b", 2, "Tiap tanggal satu, seperempat gajinya selalu dia kirim untuk Ibu.", "+12%", "-1Hz", "+0%", 0.0, 0.14),
    ("s02c", 2, "Tanpa pernah telat.", "+8%", "-2Hz", "+0%", 0.0, 0.24),

    # SHOT 3 (~13.1 - 22.1s)
    ("s03a", 3, "Setiap video call, Ibu cuma menampakkan wajah.", "+11%", "-2Hz", "+0%", 0.12, 0.14),
    ("s03b", 3, "Kamera tak pernah menunjukkan meja.", "+11%", "-2Hz", "+0%", 0.0, 0.14),
    ("s03c", 3, "Katanya, sudah makan ayam, enak sekali.", "+10%", "+2Hz", "+0%", 0.0, 0.24),

    # SHOT 4 (~22.1 - 30.2s)
    ("s04a", 4, "Akhir Desember, Dino libur.", "+12%", "-1Hz", "+0%", 0.12, 0.12),
    ("s04b", 4, "Dia memutuskan pulang tanpa kabar.", "+12%", "-1Hz", "+0%", 0.0, 0.12),
    ("s04c", 4, "Di terminal, dia beli seporsi ayam goreng untuk Ibu.", "+12%", "+0Hz", "+0%", 0.0, 0.24),

    # SHOT 5 (~30.2 - 38.2s)
    ("s05a", 5, "Malam itu, dia sampai di depan rumah.", "+11%", "-2Hz", "+0%", 0.12, 0.14),
    ("s05b", 5, "Lampu dapur masih menyala.", "+10%", "-2Hz", "+0%", 0.0, 0.14),
    ("s05c", 5, "Dari balik jendela, dia melihat Ibu duduk sendirian.", "+11%", "-3Hz", "+0%", 0.0, 0.24),

    # SHOT 6 (~38.2 - 47.4s) -> MANDATORY 1.2s pause BEFORE "Tidak ada ayam." + 1.2s BGM -30dB dip at start!
    ("s06a", 6, "Di piring Ibu, cuma ada nasi putih. Sedikit garam. Setetes kecap.", "+10%", "-3Hz", "+0%", 0.16, 0.0),
    ("s06b", 6, "Tidak ada ayam. Tidak pernah ada ayam.", "+5%", "-4Hz", "-1%", 1.15, 0.26),

    # SHOT 7 (~47.4 - 55.2s)
    ("s07a", 7, "Saat itu, HP-nya berdering. Ibu menelepon.", "+12%", "-2Hz", "+0%", 0.12, 0.14),
    ("s07b", 7, "Piringnya cepat-cepat disembunyikan, lalu Ibu tersenyum.", "+12%", "-2Hz", "+0%", 0.0, 0.14),
    ("s07c", 7, "Ayamnya enak, Nak.", "+7%", "+3Hz", "+1%", 0.0, 0.24),

    # SHOT 8 (~55.2 - 64.0s)
    ("s08a", 8, "Dino masuk. Ibu terkejut.", "+12%", "-1Hz", "+1%", 0.12, 0.14),
    ("s08b", 8, "Di lemari, dia menemukan toples berisi dua belas amplop.", "+13%", "-1Hz", "+1%", 0.0, 0.14),
    ("s08c", 8, "Setiap amplop masih utuh. Tak ada yang dipakai.", "+10%", "-2Hz", "+0%", 0.0, 0.24),

    # SHOT 9 (~64.0 - 70.0s)
    ("s09a", 9, "Di tutupnya, tulisan tangan Ibu: uang Dino, jangan dipakai.", "+10%", "-2Hz", "+1%", 0.12, 0.14),
    ("s09b", 9, "Buat modal usaha Dino.", "+8%", "-3Hz", "+1%", 0.0, 0.24),

    # SHOT 10 (~70.0 - 76.8s) -> MANDATORY 1.15s pause BEFORE "sekarang, Ibu yang makan."
    ("s10a", 10, "Ibu bilang, cukup lihat kamu sehat. Dino cuma menjawab,", "+11%", "-1Hz", "+1%", 0.12, 0.0),
    ("s10b", 10, "sekarang, Ibu yang makan.", "+5%", "-2Hz", "+2%", 1.15, 0.24),

    # SHOT 11 (~76.8 - 81.8s)
    ("s11a", 11, "Jangan tanya, sudah makan atau belum.", "+10%", "-1Hz", "+1%", 0.12, 0.16),
    ("s11b", 11, "Tanyakan, Ibu makan apa hari ini?", "+9%", "+0Hz", "+2%", 0.0, 1.05),
]

# G8 STRICT HIGHLIGHT RULES:
# Blue #2F6BFF ONLY for person name (Dino)
# Orange #FF8A1F ONLY for numbers/quantities (satu, dua, belas, seperempat)
# NO punctuation on caption chips!
HL_BLUE = {"dino"}
HL_ORANGE = {"satu", "dua", "belas", "seperempat"}


async def synth_seg(seg_id, text, rate, pitch, volume):
    mp3_path = AUDIO_DIR / f"{seg_id}.mp3"
    align_path = AUDIO_DIR / f"{seg_id}.json"
    if mp3_path.exists() and align_path.exists():
        return
    comm = edge_tts.Communicate(text, VOICE, rate=rate, pitch=pitch, volume=volume, boundary="WordBoundary")
    words = []
    audio_bytes = bytearray()
    async for chunk in comm.stream():
        if chunk["type"] == "audio":
            audio_bytes.extend(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            words.append({
                "text": chunk["text"],
                "start": chunk["offset"] / 10_000_000.0,
                "end": (chunk["offset"] + chunk["duration"]) / 10_000_000.0,
            })
    mp3_path.write_bytes(bytes(audio_bytes))
    align_path.write_text(json.dumps(words, ensure_ascii=False, indent=2), encoding="utf-8")


async def synth_all():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    for seg_id, _shot, text, rate, pitch, volume, _pb, _pa in SEGMENTS:
        await synth_seg(seg_id, text, rate, pitch, volume)


def write_stereo_wav(path: Path, left: np.ndarray, right: np.ndarray, sr: int = 44100):
    stereo = np.stack([np.clip(left, -0.95, 0.95), np.clip(right, -0.95, 0.95)], axis=1)
    pcm = (stereo * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr); wf.writeframes(pcm.tobytes())


def make_bgm_piano_strings(out_wav: Path, duration: float, shot_bounds: dict):
    """
    70 BPM soft piano + thin strings:
    - A minor (Am -> F -> Dm -> E7/G) for Shots 1-9
    - Modulates warmly to C major (C -> G -> F -> C) starting Shot 10!
    - Drops -30 dB (factor 0.0316) for 1.2s at start of Shot 6!
    - Hard cut at exact end (no fade tail)!
    """
    sr = 44100
    n = int(sr * duration)
    t = np.linspace(0, duration, n, endpoint=False)
    beat = 60.0 / 70.0  # 70 BPM (strictly inside 68-74 BPM)
    bar_dur = beat * 4.0

    chords_am = [
        [220.00, 261.63, 329.63, 440.00],  # Am
        [174.61, 220.00, 261.63, 349.23],  # F
        [146.83, 220.00, 261.63, 293.66],  # Dm7
        [164.81, 207.65, 246.94, 329.63],  # E
    ]
    chords_cmaj = [
        [130.81, 196.00, 261.63, 329.63],  # C
        [196.00, 246.94, 293.66, 392.00],  # G
        [174.61, 220.00, 261.63, 349.23],  # F
        [130.81, 196.00, 261.63, 392.00],  # C add9
    ]

    s6_start = shot_bounds[6]["start"]
    s10_start = shot_bounds[10]["start"]

    piano = np.zeros(n, dtype=np.float64)
    strings = np.zeros(n, dtype=np.float64)
    num_bars = int(np.ceil(duration / bar_dur))

    for bar in range(num_bars):
        bar_t0 = bar * bar_dur
        use_major = bar_t0 >= (s10_start - 0.35)
        ch = chords_cmaj[bar % len(chords_cmaj)] if use_major else chords_am[bar % len(chords_am)]
        for bi in range(4):
            nt0 = bar_t0 + bi * beat
            if nt0 >= duration - 0.05:
                break
            freq = ch[bi % len(ch)]
            mask = (t >= nt0) & (t < min(duration, nt0 + 2.3))
            dt = t[mask] - nt0
            env = np.exp(-dt * 2.0) * (1.0 - np.exp(-dt * 90.0))
            tone = (
                0.72 * np.sin(2 * np.pi * freq * dt)
                + 0.20 * np.sin(2 * np.pi * freq * 2.0 * dt) * np.exp(-dt * 3.0)
                + 0.08 * np.sin(2 * np.pi * freq * 3.0 * dt) * np.exp(-dt * 5.0)
            ) * env
            piano[mask] += 0.24 * tone

        mask_b = (t >= bar_t0) & (t < min(duration, bar_t0 + bar_dur))
        dt_b = t[mask_b] - bar_t0
        pad_env = np.sin(np.pi * np.clip(dt_b / bar_dur, 0, 1)) ** 0.72
        pad = (
            0.55 * np.sin(2 * np.pi * ch[0] * dt_b)
            + 0.32 * np.sin(2 * np.pi * ch[2] * dt_b)
            + 0.18 * np.sin(2 * np.pi * ch[3] * dt_b)
        ) * pad_env
        strings[mask_b] += (0.18 if use_major else 0.13) * pad

    # Envelope: smooth general level, STRICT -30 dB dip for 1.2s at start of Shot 6!
    dyn = np.ones(n, dtype=np.float64) * 0.65
    dyn[t >= s10_start] = 0.85
    # Apply -30 dB dip (0.0316x) from s6_start to s6_start + 1.20s with 0.08s smooth ramps
    dip_a = s6_start
    dip_b = s6_start + 1.20
    dip_mask = (t >= dip_a) & (t <= dip_b)
    dyn[dip_mask] *= 0.0316
    ramp_in = (t >= dip_a - 0.08) & (t < dip_a)
    if np.any(ramp_in):
        u = (t[ramp_in] - (dip_a - 0.08)) / 0.08
        dyn[ramp_in] *= (1.0 - u) + 0.0316 * u
    ramp_out = (t > dip_b) & (t <= dip_b + 0.18)
    if np.any(ramp_out):
        u = (t[ramp_out] - dip_b) / 0.18
        dyn[ramp_out] *= 0.0316 * (1.0 - u) + u

    mix = (piano + strings) * dyn * 0.45
    write_stereo_wav(out_wav, mix, mix * 0.97, sr)


def synth_sfx_library():
    sr = 44100
    rng = np.random.default_rng(42)
    files = {}

    # 1. Night wind + soft crickets (S1 & S5)
    p_night = AUDIO_DIR / "sfx_night_crickets.wav"
    dur = 5.5; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    wind = np.convolve(rng.normal(0, 1, n), np.ones(180) / 180.0, mode="same") * 0.16
    crick = np.zeros(n)
    for k in range(8):
        c0 = 0.3 + k * 0.68
        m = (t >= c0) & (t < c0 + 0.24)
        dt = t[m] - c0
        pulse = (0.5 + 0.5 * np.sin(2 * np.pi * 24 * dt)) * np.sin(np.pi * dt / 0.24)
        crick[m] += 0.12 * np.sin(2 * np.pi * 4250 * dt) * pulse
    sig = (wind + crick) * np.minimum(1.0, t / 0.3) * np.minimum(1.0, (dur - t) / 0.4)
    write_stereo_wav(p_night, sig, sig * 0.92, sr)
    files["night"] = str(p_night)

    # 2. Video call ringtone + phone vibrate (S3 & S7)
    p_ring = AUDIO_DIR / "sfx_videocall.wav"
    dur = 2.0; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    sig = np.zeros(n)
    for r0 in [0.05, 0.95]:
        for ni, freq in enumerate([587.33, 739.99, 880.0]):
            a = r0 + ni * 0.14
            m = (t >= a) & (t < a + 0.18)
            dt = t[m] - a
            sig[m] += 0.28 * np.sin(2 * np.pi * freq * dt) * np.exp(-dt * 12)
    # Vibrate hum
    vm = (t >= 0.05) & (t < 0.70)
    sig[vm] += 0.14 * np.sin(2 * np.pi * 135 * t[vm])
    write_stereo_wav(p_ring, sig, sig, sr)
    files["ring"] = str(p_ring)

    # 3. Bus rumble + distant horn (S4)
    p_bus = AUDIO_DIR / "sfx_bus_terminal.wav"
    dur = 4.2; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    rumble = np.convolve(rng.normal(0, 1, n), np.ones(90) / 90.0, mode="same") * 0.28
    rumble += 0.15 * np.sin(2 * np.pi * 62 * t)
    # Distant dual-tone bus horn around 1.4s
    hm = (t >= 1.35) & (t < 2.10)
    dt = t[hm] - 1.35
    horn = (0.16 * np.sin(2 * np.pi * 310 * dt) + 0.12 * np.sin(2 * np.pi * 392 * dt)) * np.sin(np.pi * dt / 0.75)
    sig = rumble * np.minimum(1.0, t / 0.35) * np.minimum(1.0, (dur - t) / 0.5)
    sig[hm] += horn
    write_stereo_wav(p_bus, sig, sig * 0.95, sr)
    files["bus"] = str(p_bus)

    # 4. Footsteps on dirt (S5)
    p_step = AUDIO_DIR / "sfx_footsteps.wav"
    dur = 3.2; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    sig = np.zeros(n)
    for st0 in [0.15, 0.75, 1.38, 2.08, 2.75]:
        m = (t >= st0) & (t < st0 + 0.14)
        dt = t[m] - st0
        crunch = rng.normal(0, 1, int(np.sum(m))) * np.exp(-dt * 26)
        sig[m] += np.convolve(crunch, np.ones(12) / 12.0, mode="same") * 0.40
    write_stereo_wav(p_step, sig, sig, sr)
    files["steps"] = str(p_step)

    # 5. Spoon clink on enamel plate (S6 & S10)
    p_spoon = AUDIO_DIR / "sfx_spoon_clink.wav"
    dur = 0.75; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    sig = (0.35 * np.sin(2 * np.pi * 2420 * t) + 0.22 * np.sin(2 * np.pi * 4180 * t)) * np.exp(-t * 14)
    write_stereo_wav(p_spoon, sig, sig, sr)
    files["spoon"] = str(p_spoon)

    # 6. Door creak + spoon thud + glass clink (S8)
    p_door = AUDIO_DIR / "sfx_door_creak.wav"
    dur = 1.1; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    freq = 260 + 180 * np.sin(2 * np.pi * 1.4 * t)
    phase = 2 * np.pi * np.cumsum(freq) / sr
    sig = (0.24 * np.sin(phase) + 0.14 * np.sin(2.5 * phase)) * np.sin(np.pi * t / dur)
    write_stereo_wav(p_door, sig, sig, sr)
    files["door"] = str(p_door)

    p_glass = AUDIO_DIR / "sfx_glass_clink.wav"
    dur = 0.8; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    sig = (0.32 * np.sin(2 * np.pi * 1860 * t) + 0.20 * np.sin(2 * np.pi * 3190 * t)) * np.exp(-t * 11)
    write_stereo_wav(p_glass, sig, sig, sr)
    files["glass"] = str(p_glass)

    # 7. Fabric rustle for warm hug (S10)
    p_hug = AUDIO_DIR / "sfx_fabric_hug.wav"
    dur = 1.2; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    noise = np.convolve(rng.normal(0, 1, n), np.ones(45) / 45.0, mode="same")
    sig = noise * np.sin(np.pi * t / dur) * 0.25
    write_stereo_wav(p_hug, sig, sig * 0.9, sr)
    files["hug"] = str(p_hug)

    return files


def strip_punct_word(word: str) -> str:
    # G8: Tanpa tanda baca! Keep hyphenated Indonesian words like "HP-nya" or "cepat-cepat" clean without trailing punct
    return re.sub(r"^[^\w]+|[^\w]+$", "", word)


def format_caption_html(raw_word: str):
    clean_disp = strip_punct_word(raw_word)
    if not clean_disp:
        return "", "", "-"
    key = clean_disp.lower()
    if key in HL_BLUE:
        return f'<span class="hl-blue">{clean_disp}</span>', clean_disp, "Biru (#2F6BFF)"
    if key in HL_ORANGE:
        return f'<span class="hl-orange">{clean_disp}</span>', clean_disp, "Oranye (#FF8A1F)"
    return clean_disp, clean_disp, "-"


def main():
    asyncio.run(synth_all())
    sfx_lib = synth_sfx_library()

    trim_start = 0.06
    cur_t = 0.0
    placed = []
    shot_bounds = {}
    raw_words_all = []
    sfx_events = []  # (time_s, abs_path, vol_db, clip_dur)

    for seg_id, shot, text, _rate, _pitch, _vol, pause_before, pause_after in SEGMENTS:
        cur_t += pause_before
        if shot not in shot_bounds:
            shot_bounds[shot] = {"start": round(0.0 if shot == 1 else cur_t - 0.10, 3)}
            if shot > 1:
                shot_bounds[shot - 1]["end"] = shot_bounds[shot]["start"]
            # Pop light SFX when topic label appears (S1 label appears at 2.0s after opening cap!)
            pop_t = 2.02 if shot == 1 else round(shot_bounds[shot]["start"] + 0.14, 3)
            sfx_events.append((pop_t, str(SFX_DIR / "pop_chime.mp3"), -15.0, 0.26))

        words = json.loads((AUDIO_DIR / f"{seg_id}.json").read_text(encoding="utf-8"))
        active_end = words[-1]["end"] + 0.065
        active_dur = max(0.3, active_end - trim_start)
        seg_start = cur_t

        trimmed = AUDIO_DIR / f"{seg_id}_trim.wav"
        subprocess.run(
            [
                FFMPEG, "-y", "-i", str(AUDIO_DIR / f"{seg_id}.mp3"),
                "-af", f"atrim={trim_start}:{active_end:.3f},asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
                       f"loudnorm=I=-14.0:TP=-1.5:LRA=6,afade=t=out:st={max(0.05, active_dur - 0.07):.3f}:d=0.07",
                str(trimmed)
            ],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
        )
        placed.append((seg_id, shot, seg_start, active_dur, trimmed))

        # Forced alignment words (G8: appear 80ms BEFORE spoken, hold until next word, NO punctuation!)
        for w in words:
            spoken_s = max(0.0, w["start"] - trim_start) + seg_start
            spoken_e = max(0.0, w["end"] - trim_start) + seg_start
            html_w, disp_w, hl_lbl = format_caption_html(w["text"])
            if not disp_w:
                continue
            raw_words_all.append({
                "spoken_start": round(spoken_s, 3),
                "spoken_end": round(spoken_e, 3),
                "display_start": round(max(0.0, spoken_s - 0.080), 3),
                "display_end": round(spoken_e + 0.12, 3),
                "html": html_w,
                "word": disp_w,
                "hl": hl_lbl,
                "shot": shot,
            })

        # Per-shot story SFX strictly matching spec
        if seg_id == "s01a":
            sfx_events.append((0.05, sfx_lib["night"], -16.0, 4.90))
        elif seg_id == "s02b":
            # Soft ding when 3D yellow highlighter circles Rp1.000.000
            sfx_events.append((round(seg_start + 1.45, 3), str(SFX_DIR / "finale_ding.mp3"), -12.0, 0.70))
        elif seg_id == "s03a":
            sfx_events.append((round(seg_start + 0.10, 3), sfx_lib["ring"], -14.0, 1.85))
        elif seg_id == "s04a":
            sfx_events.append((round(seg_start + 0.05, 3), sfx_lib["bus"], -14.0, 4.0))
        elif seg_id == "s05a":
            sfx_events.append((round(seg_start + 0.05, 3), sfx_lib["night"], -17.0, 5.2))
            sfx_events.append((round(seg_start + 0.15, 3), sfx_lib["steps"], -13.0, 3.1))
        elif seg_id == "s06a":
            sfx_events.append((round(seg_start + 1.30, 3), sfx_lib["spoon"], -12.0, 0.72))
        elif seg_id == "s07a":
            sfx_events.append((round(seg_start + 0.10, 3), sfx_lib["ring"], -13.0, 1.90))
        elif seg_id == "s08a":
            sfx_events.append((round(seg_start + 0.05, 3), sfx_lib["door"], -12.0, 1.05))
            sfx_events.append((round(seg_start + 1.15, 3), sfx_lib["spoon"], -11.0, 0.70))
        elif seg_id == "s08b":
            sfx_events.append((round(seg_start + 2.15, 3), sfx_lib["glass"], -12.0, 0.75))
        elif seg_id == "s09a":
            # Soft ding when 3D yellow highlighter underlines "JANGAN DIPAKAI"
            sfx_events.append((round(seg_start + 1.10, 3), str(SFX_DIR / "finale_ding.mp3"), -12.0, 0.70))
        elif seg_id == "s10a":
            sfx_events.append((round(seg_start + 0.25, 3), sfx_lib["hug"], -13.0, 1.15))
        elif seg_id == "s10b":
            sfx_events.append((round(seg_start + 0.20, 3), sfx_lib["spoon"], -13.0, 0.70))

        cur_t += active_dur + pause_after

    total_duration = round(cur_t + 0.10, 2)
    shot_bounds[11]["end"] = total_duration

    # Hold each caption chip until next word's display_start (unless long dramatic pause > 0.65s!)
    for i in range(len(raw_words_all) - 1):
        nxt_s = raw_words_all[i + 1]["display_start"]
        gap = nxt_s - raw_words_all[i]["spoken_end"]
        if gap <= 0.65:
            raw_words_all[i]["display_end"] = round(max(raw_words_all[i]["display_start"] + 0.05, nxt_s - 0.008), 3)
        else:
            raw_words_all[i]["display_end"] = round(raw_words_all[i]["spoken_end"] + 0.22, 3)
    raw_words_all[-1]["display_end"] = round(min(total_duration - 0.05, raw_words_all[-1]["spoken_end"] + 0.35), 3)

    # 1. Assemble narration track
    vo_full = PROJ_DIR / "vo_full.mp3"
    inputs = ["-f", "lavfi", "-t", f"{total_duration:.2f}", "-i", "anullsrc=r=44100:cl=stereo"]
    fc_parts = ["[0:a]aformat=sample_rates=44100:channel_layouts=stereo[zero];"]
    labels = ["[zero]"]
    for idx, (_sid, _sh, st_s, _dur, wav_p) in enumerate(placed, start=1):
        inputs.extend(["-i", str(wav_p)])
        ms = int(round(st_s * 1000))
        fc_parts.append(f"[{idx}:a]adelay={ms}|{ms}[v{idx}];")
        labels.append(f"[v{idx}]")
    fc_parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=first:normalize=0,loudnorm=I=-14.0:TP=-1.5:LRA=7[vo]")
    subprocess.run(
        [FFMPEG, "-y", *inputs, "-filter_complex", "".join(fc_parts), "-map", "[vo]", "-b:a", "192k", str(vo_full)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    # 2. Build 70 BPM piano+strings BGM (Am -> Cmaj at S10, -30 dB dip at S6, ducked >= 14 dB below VO!)
    bgm_wav = PROJ_DIR / "bgm_bed.wav"
    make_bgm_piano_strings(bgm_wav, total_duration, shot_bounds)

    # 3. Assemble BGM + SFX bus (BGM calibrated at -30 LUFS -> 16 dB below -14 LUFS VO, plus sidechain ducking!)
    sfx_bus = PROJ_DIR / "sfx-bus.mp3"
    s_inputs = ["-i", str(bgm_wav)]
    s_fc = ["[0:a]aformat=sample_rates=44100:channel_layouts=stereo,loudnorm=I=-30.0:TP=-8.0:LRA=8[bed];"]
    s_labels = ["[bed]"]
    for idx, (t_s, fpath, vol_db, clip_d) in enumerate(sfx_events, start=1):
        s_inputs.extend(["-i", fpath])
        ms = max(0, int(round(t_s * 1000)))
        s_fc.append(
            f"[{idx}:a]atrim=0:{clip_d:.2f},asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
            f"volume={vol_db}dB,afade=t=out:st={max(0.05, clip_d - 0.12):.2f}:d=0.12,adelay={ms}|{ms}[fx{idx}];"
        )
        s_labels.append(f"[fx{idx}]")
    s_fc.append(f"{''.join(s_labels)}amix=inputs={len(s_labels)}:duration=first:normalize=0[sfx]")
    subprocess.run(
        [FFMPEG, "-y", *s_inputs, "-filter_complex", "".join(s_fc), "-map", "[sfx]", "-b:a", "192k", str(sfx_bus)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    # 4. Final 2-pass loudnorm strictly to -14.0 LUFS (+/-0.5) & <= -1.0 dBTP (zero clipping)
    raw_mix = PROJ_DIR / "raw_mix.wav"
    fc_mix = (
        "[0:a]aformat=sample_rates=44100:channel_layouts=stereo,asplit=2[vo_main][vo_sc];"
        "[1:a]aformat=sample_rates=44100:channel_layouts=stereo[sfx];"
        "[sfx][vo_sc]sidechaincompress=threshold=0.03:ratio=2.5:attack=15:release=200:makeup=1[sfx_ducked];"
        "[vo_main][sfx_ducked]amix=inputs=2:duration=first:normalize=0[out]"
    )
    subprocess.run(
        [FFMPEG, "-y", "-i", str(vo_full), "-i", str(sfx_bus), "-filter_complex", fc_mix, "-map", "[out]", str(raw_mix)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    p1 = subprocess.run(
        [FFMPEG, "-y", "-i", str(raw_mix), "-af", "loudnorm=I=-14.0:TP=-1.2:LRA=7:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True
    )
    stats = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S).group(0))
    final_mix = PROJ_DIR / "final-mix.mp3"
    ln2 = (
        f"loudnorm=I=-14.0:TP=-1.2:LRA=7:measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:offset={stats['target_offset']}:linear=true"
    )
    subprocess.run(
        [FFMPEG, "-y", "-i", str(raw_mix), "-af", ln2, "-b:a", "192k", str(final_mix)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )
    raw_mix.unlink(missing_ok=True)

    p_ver = subprocess.run(
        [FFMPEG, "-y", "-i", str(final_mix), "-af", "loudnorm=I=-14.0:TP=-1.2:LRA=7:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True
    )
    vstats = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p_ver.stderr, re.S).group(0))

    # Write Deliverable #3: Forced-alignment word captions markdown table
    md = [
        "# Daftar Caption per Kata (Forced Alignment) — Ibu Sudah Makan, Nak",
        "",
        "- Metode: Microsoft Neural TTS (`id-ID-ArdiNeural`) `WordBoundary` forced alignment",
        "- Lead time: `-80 ms` sebelum kata diucapkan, bertahan hingga kata berikutnya, tanpa tanda baca (G8)",
        "- Highlight: Biru `#2F6BFF` (`Dino`), Oranye `#FF8A1F` (`satu`, `dua`, `belas`, `seperempat`)",
        "",
        "| # | Shot | Tampil (s) | Selesai (s) | Ucap (s) | Kata | Highlight |",
        "|---|---:|---:|---:|---:|---|---|",
    ]
    for idx, w in enumerate(raw_words_all, start=1):
        md.append(f"| {idx} | S{w['shot']} | {w['display_start']:.3f} | {w['display_end']:.3f} | {w['spoken_start']:.3f} | {w['word']} | {w['hl']} |")
    (PROJ_DIR / "captions_aligned.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    timeline_data = {
        "duration": total_duration,
        "word_count": len(raw_words_all),
        "wps": round(len(raw_words_all) / sum(d for _, _, _, d, _ in placed), 2),
        "loudness_lufs": vstats["input_i"],
        "true_peak_dbtp": vstats["input_tp"],
        "shots": shot_bounds,
        "segments": [{"id": sid, "shot": sh, "start": round(st, 3), "end": round(st + d, 3)} for sid, sh, st, d, _ in placed],
        "captions": [[w["display_start"], w["display_end"], w["html"], w["word"]] for w in raw_words_all],
    }
    (PROJ_DIR / "timeline_data.json").write_text(json.dumps(timeline_data, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"FINAL DURATION: {total_duration}s | WORDS: {len(raw_words_all)} | WPS: {timeline_data['wps']} | LUFS: {vstats['input_i']} | TP: {vstats['input_tp']} dBTP")
    print("SHOTS:", json.dumps(shot_bounds, indent=2))


if __name__ == "__main__":
    main()
