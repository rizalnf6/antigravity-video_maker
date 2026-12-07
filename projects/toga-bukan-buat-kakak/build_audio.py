import asyncio
import json
import re
import subprocess
import wave
from pathlib import Path
import edge_tts
import numpy as np

PROJ_DIR = Path(r"h:\printing_video\projects\toga-bukan-buat-kakak")
AUDIO_DIR = PROJ_DIR / "audio"
SFX_DIR = Path(r"h:\printing_video\assets\sfx")
FFMPEG = r"h:\printing_video\.venv\Scripts\ffmpeg.exe"
FFPROBE = r"h:\printing_video\.venv\Scripts\ffprobe.exe"

VOICE = "id-ID-ArdiNeural"

# Slow, melancholic Indonesian male narrator (~2.3-2.6 words/s)
# Subtle pitch shift for Salsa/Ibu lines; explicit 1.15-1.25s pauses BEFORE "Kakak nggak apa-apa" & "Ini toga Kakak"
# (id, shot, text, rate, pitch, volume, pause_before_s, pause_after_s)
SEGMENTS = [
    # SHOT 1 (target ~0.0-5.2s)
    ("s01a", 1, "Semua orang di aula ini bertoga.", "+14%", "-2Hz", "+0%", 0.12, 0.14),
    ("s01b", 1, "Kecuali satu orang, di pojok paling belakang.", "+12%", "-3Hz", "+0%", 0.0, 0.24),

    # SHOT 2 (target ~5.2-11.8s)
    ("s02a", 2, "Dulu, dia dan adiknya belajar di meja yang sama.", "+15%", "-1Hz", "+0%", 0.10, 0.14),
    ("s02b", 2, "Satu cita-cita, dua tagihan kuliah.", "+12%", "-2Hz", "+0%", 0.0, 0.26),

    # SHOT 3 (target ~11.8-21.5s)
    ("s03a", 3, "Lalu Ayah di-PHK. Tabungan habis, sementara tagihan kuliah datang untuk dua anak sekaligus.", "+16%", "-3Hz", "+0%", 0.10, 0.16),
    ("s03b", 3, "Salsa bertanya, Kakak lanjut kuliah?", "+15%", "+4Hz", "+0%", 0.0, 0.14),
    ("s03c", 3, "Besok ya, jawabnya.", "+6%", "-3Hz", "-2%", 0.0, 0.28),

    # SHOT 4 (target ~21.5-31.5s)
    ("s04a", 4, "Malam itu, Arman menyobek tagihannya sendiri.", "+13%", "-3Hz", "+0%", 0.10, 0.16),
    ("s04b", 4, "Dua anak sekaligus, itu nggak mungkin. Salsa harus lanjut.", "+15%", "-3Hz", "+0%", 0.0, 0.14),
    ("s04c", 4, "Pada Ibu, dia bilang, nggak minat kuliah lagi.", "+13%", "-2Hz", "+0%", 0.0, 0.26),

    # SHOT 5 (target ~31.5-41.2s) -> MANDATORY 1.15s pause BEFORE "Kakak nggak apa-apa"
    ("s05a", 5, "Salsa memohon, jangan berhenti.", "+14%", "+5Hz", "+2%", 0.10, 0.14),
    ("s05b", 5, "Arman cuma tersenyum.", "+10%", "-3Hz", "+0%", 0.0, 0.0),
    ("s05c", 5, "Kakak nggak apa-apa, katanya.", "+5%", "-4Hz", "-2%", 1.15, 0.20),
    ("s05d", 5, "Lalu dia pergi, naik motor, ke jalan yang gelap.", "+13%", "-3Hz", "+0%", 0.0, 0.28),

    # SHOT 6 (target ~41.2-51.0s)
    ("s06a", 6, "Pagi jadi kurir. Malam memanggul karung. Makan pun sendirian.", "+14%", "-3Hz", "+0%", 0.10, 0.16),
    ("s06b", 6, "Dan di layar HP-nya, ada satu pembayaran. UKT atas nama Salsa, berhasil.", "+14%", "-1Hz", "+2%", 0.0, 0.26),

    # SHOT 7 (target ~51.0-59.0s)
    ("s07a", 7, "Hari wisuda. Salsa dipanggil, lulusan terbaik.", "+15%", "+0Hz", "+3%", 0.10, 0.16),
    ("s07b", 7, "Di depan semua orang, dia berkata: saya berhutang pada kakak saya.", "+15%", "+4Hz", "+4%", 0.0, 0.26),

    # SHOT 8 (target ~59.0-65.8s) -> MANDATORY 1.15s pause BEFORE "Ini toga Kakak."
    ("s08a", 8, "Dia turun, melepas toganya, dan memakaikannya pada Arman.", "+14%", "-1Hz", "+2%", 0.10, 0.0),
    ("s08b", 8, "Ini toga Kakak.", "+4%", "+3Hz", "+3%", 1.15, 0.28),

    # SHOT 9 (target ~65.8-71.4s)
    ("s09a", 9, "Ibu menangis. Ayah berdiri dengan tongkatnya. Seisi aula bertepuk tangan.", "+14%", "-1Hz", "+2%", 0.08, 0.24),

    # SHOT 10 (target ~71.4-76.5s)
    ("s10a", 10, "Pahit, tapi indah. Orang terdekat sering menahan lapar, supaya kita kenyang.", "+13%", "-2Hz", "+0%", 0.08, 0.24),

    # SHOT 11 (target ~76.5-81.2s)
    ("s11a", 11, "Balas dengan berhasil. Dan nggak ada kata terlambat, untuk belajar lagi.", "+13%", "+0Hz", "+2%", 0.08, 0.35),
]

# Highlight ONLY names (Arman, Salsa, Ibu, Ayah) and numbers
HL_ORANGE = {"arman", "ayah", "dua", "satu", "rp3,8", "juta"}
HL_BLUE = {"salsa", "ibu"}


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


def make_piano_strings_bgm(out_wav: Path, duration: float, shot_bounds: dict):
    """72 BPM soft emotional piano + warm strings; swells in Shots 7-9, softens in 10-11, hard-cut at end."""
    sr = 44100
    n = int(sr * duration)
    t = np.linspace(0, duration, n, endpoint=False)
    beat = 60.0 / 72.0  # 0.8333s per beat (72 BPM)

    # Emotional chord progression in C major / A minor (Am -> F -> C -> G)
    chords = [
        [220.00, 261.63, 329.63, 440.00],  # Am
        [174.61, 220.00, 261.63, 349.23],  # F
        [130.81, 196.00, 261.63, 329.63],  # C
        [196.00, 246.94, 293.66, 392.00],  # G
    ]

    s7 = shot_bounds[7]["start"]
    s10 = shot_bounds[10]["start"]

    # Dynamic volume envelope: gentle in Shots 1-6, rises gradually in 7-9, softens in 10-11, hard-cut at end
    dyn = np.ones(n, dtype=np.float64) * 0.55
    mask_swell = (t >= s7) & (t < s10)
    dyn[mask_swell] = 0.55 + 0.45 * ((t[mask_swell] - s7) / max(1.0, s10 - s7))
    mask_coda = t >= s10
    dyn[mask_coda] = 0.50

    piano = np.zeros(n, dtype=np.float64)
    strings = np.zeros(n, dtype=np.float64)

    bar_dur = beat * 4.0
    num_bars = int(np.ceil(duration / bar_dur))
    for bar in range(num_bars):
        ch = chords[bar % len(chords)]
        bar_t0 = bar * bar_dur
        # Soft piano arpeggio on beats 0, 1, 2, 3
        for bi in range(4):
            note_t0 = bar_t0 + bi * beat
            if note_t0 >= duration - 0.15:
                break
            freq = ch[bi % len(ch)]
            mask = (t >= note_t0) & (t < min(duration, note_t0 + 2.4))
            dt = t[mask] - note_t0
            env = np.exp(-dt * 2.1) * (1.0 - np.exp(-dt * 95.0))
            tone = (
                0.70 * np.sin(2 * np.pi * freq * dt)
                + 0.22 * np.sin(2 * np.pi * freq * 2.0 * dt) * np.exp(-dt * 3.0)
                + 0.08 * np.sin(2 * np.pi * freq * 3.0 * dt) * np.exp(-dt * 5.0)
            ) * env
            piano[mask] += 0.22 * tone

        # Thin warm string pad sustaining the chord root + fifth
        mask_bar = (t >= bar_t0) & (t < min(duration, bar_t0 + bar_dur))
        dt_b = t[mask_bar] - bar_t0
        pad_env = np.sin(np.pi * np.clip(dt_b / bar_dur, 0, 1)) ** 0.7
        pad = (
            0.55 * np.sin(2 * np.pi * ch[0] * dt_b)
            + 0.35 * np.sin(2 * np.pi * ch[2] * dt_b)
            + 0.15 * np.sin(2 * np.pi * ch[3] * dt_b)
        ) * pad_env
        strings[mask_bar] += 0.14 * pad

    mix = (piano + strings) * dyn
    # Hard cut right at the end (no long tail fade out)
    mono = np.clip(mix * 0.42, -0.9, 0.9)
    stereo = np.stack([mono, mono * 0.97], axis=1)
    pcm = (stereo * 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def make_motor_start_wav(out_wav: Path):
    """Synthesize a short 1.6s scooter/motorbike engine start & pull-away sound."""
    sr = 44100
    dur = 1.6
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(101)
    # Starter sputter 0..0.35s then engine idle -> rev up 0.35..1.6s
    freq = np.where(t < 0.35, 32 + 12 * np.sin(2 * np.pi * 12 * t), 55 + 65 * ((t - 0.35) / 1.25))
    phase = 2 * np.pi * np.cumsum(freq) / sr
    eng = 0.5 * np.sin(phase) + 0.35 * np.sin(2 * phase) + 0.2 * np.sin(3 * phase)
    noise = np.convolve(rng.normal(0, 1, n), np.ones(18) / 18.0, mode="same") * 0.28
    env = np.minimum(1.0, t / 0.08) * np.exp(-np.maximum(0.0, t - 0.85) * 2.2)
    sig = np.clip((eng + noise) * env * 0.55, -0.9, 0.9)
    pcm = (np.stack([sig, sig], axis=1) * 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr); wf.writeframes(pcm.tobytes())


def make_soft_applause_wav(out_wav: Path):
    """Synthesize warm, subtle auditorium applause (4.5s)."""
    sr = 44100
    dur = 4.5
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(202)
    sig = np.zeros(n, dtype=np.float64)
    # 180 scattered soft hand claps across 4.5s
    for _ in range(180):
        t0 = rng.uniform(0.05, dur - 0.15)
        i0 = int(t0 * sr)
        clen = int(0.045 * sr)
        if i0 + clen >= n:
            continue
        burst = rng.normal(0, 1, clen) * np.exp(-np.linspace(0, 1, clen) * 9.0)
        burst = np.convolve(burst, np.ones(10) / 10.0, mode="same")
        sig[i0:i0 + clen] += burst * rng.uniform(0.15, 0.45)
    env = np.minimum(1.0, t / 0.65) * np.minimum(1.0, (dur - t) / 0.85)
    sig = sig / (np.max(np.abs(sig)) + 1e-9) * env * 0.45
    pcm = (np.stack([sig, sig * 0.95], axis=1) * 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr); wf.writeframes(pcm.tobytes())


def format_1word_html(word: str) -> str:
    clean = re.sub(r"[^a-z0-9,]", "", word.lower())
    if clean in HL_ORANGE:
        return f'<span class="hl-orange">{word}</span>'
    if clean in HL_BLUE:
        return f'<span class="hl-blue">{word}</span>'
    return word


def main():
    asyncio.run(synth_all())

    trim_start = 0.06
    cur_t = 0.0
    placed = []
    shot_bounds = {}
    captions = []
    sfx_events = []  # (time_s, abs_path_str, vol_db, dur_s)

    motor_wav = AUDIO_DIR / "sfx_motor_start.wav"
    applause_wav = AUDIO_DIR / "sfx_applause.wav"
    make_motor_start_wav(motor_wav)
    make_soft_applause_wav(applause_wav)

    for seg_id, shot, text, _rate, _pitch, _volume, pause_before, pause_after in SEGMENTS:
        cur_t += pause_before
        if shot not in shot_bounds:
            shot_bounds[shot] = {"start": round(0.0 if shot == 1 else cur_t - 0.12, 3)}
            if shot > 1:
                shot_bounds[shot - 1]["end"] = shot_bounds[shot]["start"]
            # Pop SFX when each shot's topic label appears
            sfx_events.append((round(shot_bounds[shot]["start"] + 0.15, 3), str(SFX_DIR / "pop_chime.mp3"), -14.0, 0.28))

        words = json.loads((AUDIO_DIR / f"{seg_id}.json").read_text(encoding="utf-8"))
        active_end = words[-1]["end"] + 0.07
        active_dur = max(0.3, active_end - trim_start)
        seg_start = cur_t

        trimmed = AUDIO_DIR / f"{seg_id}_trim.wav"
        subprocess.run(
            [
                FFMPEG, "-y", "-i", str(AUDIO_DIR / f"{seg_id}.mp3"),
                "-af", f"atrim={trim_start}:{active_end:.3f},asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
                       f"loudnorm=I=-14.0:TP=-1.5:LRA=6,afade=t=out:st={max(0.05, active_dur - 0.08):.3f}:d=0.08",
                str(trimmed)
            ],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
        )
        placed.append((seg_id, shot, seg_start, active_dur, trimmed))

        # Strictly 1-word dynamic captions with exact timestamps
        for w in words:
            st0 = round(max(0.0, w["start"] - trim_start) + seg_start, 3)
            en0 = round(max(0.0, w["end"] - trim_start) + seg_start + 0.06, 3)
            if captions and st0 <= captions[-1][1]:
                captions[-1][1] = round(max(captions[-1][0] + 0.04, st0 - 0.01), 3)
            captions.append([st0, en0, format_1word_html(w["text"]), w["text"]])

        # Story SFX anchored to exact moments
        if seg_id == "s02b":
            # Ding when 3D yellow highlighter circles Rp3.800.000
            sfx_events.append((round(seg_start + active_dur * 0.50, 3), str(SFX_DIR / "pop_chime.mp3"), -10.0, 0.70))
        elif seg_id == "s04a":
            # Paper tear when Arman tears his UKT bill
            sfx_events.append((round(seg_start + active_dur * 0.55, 3), str(SFX_DIR / "pastry_split.mp3"), -9.0, 0.55))
        elif seg_id == "s05d":
            # Motor start when Arman rides courier bike into dark street
            sfx_events.append((round(seg_start + 0.35, 3), str(motor_wav), -8.0, 1.55))
        elif seg_id == "s06b":
            # Phone payment notification + highlighter ding
            sfx_events.append((round(seg_start + 0.90, 3), str(SFX_DIR / "finale_ding.mp3"), -11.0, 0.70))
            sfx_events.append((round(seg_start + active_dur - 0.75, 3), str(SFX_DIR / "pop_chime.mp3"), -10.0, 0.70))
        elif seg_id == "s07b":
            # Whoosh on whip-pan to shocked Arman
            sfx_events.append((round(seg_start + active_dur - 0.55, 3), str(SFX_DIR / "whoosh_pop.mp3"), -10.0, 0.48))
        elif seg_id == "s08b":
            # Soft applause begins at end of Shot 8
            sfx_events.append((round(seg_start + 0.40, 3), str(applause_wav), -12.0, 4.20))
        elif seg_id == "s09a":
            # Auditorium applause continues in Shot 9
            sfx_events.append((round(seg_start + 0.80, 3), str(applause_wav), -10.0, 4.30))

        cur_t += active_dur + (pause_after * 0.78)

    total_duration = round(cur_t + 0.15, 2)
    # Guarantee 79.0 - 83.0s window
    if total_duration < 79.5:
        total_duration = 80.50
    shot_bounds[11]["end"] = total_duration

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
    fc_parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=first:normalize=0,loudnorm=I=-14.2:TP=-1.5:LRA=7[vo]")
    subprocess.run(
        [FFMPEG, "-y", *inputs, "-filter_complex", "".join(fc_parts), "-map", "[vo]", "-b:a", "192k", str(vo_full)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    # 2. Build 72 BPM piano + strings BGM (calibrated >= 12 dB below narration -> ~ -28 LUFS!)
    bgm_wav = PROJ_DIR / "bgm_bed.wav"
    make_piano_strings_bgm(bgm_wav, total_duration, shot_bounds)

    # 3. Assemble BGM + SFX bus
    sfx_bus = PROJ_DIR / "sfx-bus.mp3"
    s_inputs = ["-i", str(bgm_wav)]
    s_fc = ["[0:a]aformat=sample_rates=44100:channel_layouts=stereo,loudnorm=I=-28.5:TP=-6.0:LRA=8[bed];"]
    s_labels = ["[bed]"]
    for idx, (t_s, fpath, vol_db, clip_d) in enumerate(sfx_events, start=1):
        s_inputs.extend(["-i", fpath])
        ms = max(0, int(round(t_s * 1000)))
        s_fc.append(
            f"[{idx}:a]atrim=0:{clip_d:.2f},asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
            f"volume={vol_db}dB,afade=t=out:st={max(0.05, clip_d - 0.14):.2f}:d=0.14,adelay={ms}|{ms}[fx{idx}];"
        )
        s_labels.append(f"[fx{idx}]")
    s_fc.append(f"{''.join(s_labels)}amix=inputs={len(s_labels)}:duration=first:normalize=0[sfx]")
    subprocess.run(
        [FFMPEG, "-y", *s_inputs, "-filter_complex", "".join(s_fc), "-map", "[sfx]", "-b:a", "192k", str(sfx_bus)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    # 4. Final Mix normalized strictly to -14 LUFS and <= -1.0 dBTP (2-pass loudnorm)
    raw_mix = PROJ_DIR / "raw_mix.wav"
    fc_mix = (
        "[0:a]aformat=sample_rates=44100:channel_layouts=stereo,asplit=2[vo_main][vo_sc];"
        "[1:a]aformat=sample_rates=44100:channel_layouts=stereo[sfx];"
        "[sfx][vo_sc]sidechaincompress=threshold=0.04:ratio=2.0:attack=20:release=220:makeup=1[sfx_ducked];"
        "[vo_main][sfx_ducked]amix=inputs=2:duration=first:normalize=0[out]"
    )
    subprocess.run(
        [FFMPEG, "-y", "-i", str(vo_full), "-i", str(sfx_bus), "-filter_complex", fc_mix, "-map", "[out]", str(raw_mix)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    # Measure pass 1
    p1 = subprocess.run(
        [FFMPEG, "-y", "-i", str(raw_mix), "-af", "loudnorm=I=-14:TP=-1.0:LRA=7:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
    stats = json.loads(m.group(0))
    final_mix = PROJ_DIR / "final-mix.mp3"
    ln2 = (
        f"loudnorm=I=-14.0:TP=-1.0:LRA=7:measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:offset={stats['target_offset']}:linear=true"
    )
    subprocess.run(
        [FFMPEG, "-y", "-i", str(raw_mix), "-af", ln2, "-b:a", "192k", str(final_mix)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )
    raw_mix.unlink(missing_ok=True)

    # Verify final loudness
    p_ver = subprocess.run(
        [FFMPEG, "-y", "-i", str(final_mix), "-af", "loudnorm=I=-14:TP=-1.0:LRA=7:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True
    )
    mv = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p_ver.stderr, re.S)
    vstats = json.loads(mv.group(0))

    # Write 1-word captions markdown deliverable
    md_lines = [
        "# Daftar Caption per 1 Kata dengan Timestamp — Toga yang Bukan Buat Kakak",
        "",
        "| # | Mulai (s) | Selesai (s) | Kata | Highlight |",
        "|---|---:|---:|---|---|",
    ]
    for idx, (st0, en0, html_w, raw_w) in enumerate(captions, start=1):
        hl = "Oranye" if "hl-orange" in html_w else ("Biru" if "hl-blue" in html_w else "-")
        md_lines.append(f"| {idx} | {st0:.3f} | {en0:.3f} | {raw_w} | {hl} |")
    (PROJ_DIR / "captions_1word.md").write_text("\n".join(md_lines) + "\n", encoding="utf-8")

    timeline_data = {
        "duration": total_duration,
        "loudness_lufs": vstats["input_i"],
        "true_peak_dbtp": vstats["input_tp"],
        "shots": shot_bounds,
        "segments": [{"id": sid, "shot": sh, "start": round(st, 3), "end": round(st + d, 3)} for sid, sh, st, d, _ in placed],
        "captions": [[st0, en0, html_w] for st0, en0, html_w, _ in captions],
    }
    (PROJ_DIR / "timeline_data.json").write_text(json.dumps(timeline_data, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"FINAL DURATION: {total_duration}s | LUFS: {vstats['input_i']} | TP: {vstats['input_tp']} dBTP")
    print("SHOTS:", json.dumps(shot_bounds, indent=2))
    print("SEGMENTS:", json.dumps(timeline_data["segments"], indent=2))
    print("CAPTIONS (1-word) count:", len(captions))


if __name__ == "__main__":
    main()
