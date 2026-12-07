import asyncio
import json
import re
import subprocess
import wave
from pathlib import Path
import edge_tts
import numpy as np

PROJ_DIR = Path(r"h:\printing_video\projects\katanya-aku-berutang")
AUDIO_DIR = PROJ_DIR / "audio"
SFX_DIR = Path(r"h:\printing_video\assets\sfx")
FFMPEG = r"h:\printing_video\.venv\Scripts\ffmpeg.exe"
FFPROBE = r"h:\printing_video\.venv\Scripts\ffprobe.exe"

VOICE = "id-ID-ArdiNeural"

# (id, shot, text, rate, pitch, volume, pause_after_s, highlight_map)
SEGMENTS = [
    # Shot 1: Hook
    ("s1a", 1, "Di warung kantor saat jam makan siang,", "+0%", "+0Hz", "+0%", 0.42, {"warung": "hl-orange"}),
    ("s1b", 1, "Bu Wati tiba-tiba berdiri dan gebrak meja!", "+4%", "+4Hz", "+8%", 0.48, {"bu": "hl-orange", "wati": "hl-orange"}),
    ("s1c", 1, "Utangmu lima ratus ribu mana?!", "+6%", "+13Hz", "+22%", 0.36, {"utangmu": "hl-orange", "lima": "hl-orange", "ratus": "hl-orange", "ribu": "hl-orange", "mana": "hl-red"}),
    ("s1d", 1, "Sari ikut menutup mulut terkejut, tapi Dimas cuma menunduk diam lalu tersenyum tipis.", "+2%", "-1Hz", "+0%", 0.45, {"sari": "hl-orange", "dimas": "hl-blue", "tersenyum": "hl-blue"}),

    # Shot 2: Turn
    ("s2a", 2, "Dimas cuma melirik HP dan buku catatan kecil di meja.", "+2%", "+0Hz", "+0%", 0.30, {"dimas": "hl-blue", "hp": "hl-blue"}),
    ("s2b", 2, "Sari langsung melirik sinis,", "+2%", "+2Hz", "+0%", 0.25, {"sari": "hl-orange", "sinis": "hl-orange"}),
    ("s2c", 2, "sementara Bu Wati melipat tangan dengan angkuh: Jangan sok lupa utang di depan tim!", "+4%", "+7Hz", "+12%", 0.38, {"bu": "hl-orange", "wati": "hl-orange", "lupa": "hl-red", "utang": "hl-red"}),
    ("s2d", 2, "Dimas tetap santai, ia membuka galeri HP lalu mengetuk layar.", "+1%", "-1Hz", "+0%", 0.35, {"dimas": "hl-blue", "santai": "hl-blue"}),
    ("s2e", 2, "Seketika Bu Wati panik, tangannya langsung terulur mau merebut HP itu!", "+8%", "+10Hz", "+15%", 0.48, {"panik": "hl-red", "merebut": "hl-red"}),

    # Shot 3: Proof 1 (Phone transfer screenshot)
    ("s3a", 3, "Terlambat. Dimas sudah menaruh layar HP di tengah meja.", "+2%", "+1Hz", "+4%", 0.32, {"terlambat": "hl-blue", "dimas": "hl-blue"}),
    ("s3b", 3, "Tangkapan layar bukti transfer ke Bu Wati, tiga juta dua ratus ribu rupiah,", "+2%", "+2Hz", "+4%", 0.28, {"bu": "hl-orange", "wati": "hl-orange", "tiga": "hl-orange", "juta": "hl-orange", "dua": "hl-orange", "ratus": "hl-orange", "ribu": "hl-orange"}),
    ("s3c", 3, "lengkap dengan pesan: Janji bayar tanggal satu ya, Dim.", "+1%", "+0Hz", "+2%", 0.50, {"janji": "hl-blue", "bayar": "hl-blue", "tanggal": "hl-blue", "satu": "hl-blue"}),

    # Shot 4: Proof 2 (Debt notebook)
    ("s4a", 4, "Di sampingnya terbuka buku catatan: Utang Bu Wati tiga juta dua ratus ribu,", "+2%", "+2Hz", "+4%", 0.28, {"utang": "hl-orange", "bu": "hl-orange", "wati": "hl-orange"}),
    ("s4b", 4, "sudah lima bulan, belum dicicil sama sekali!", "+5%", "+9Hz", "+16%", 0.55, {"lima": "hl-red", "bulan": "hl-red", "belum": "hl-red", "dicicil": "hl-red"}),

    # Shot 5: Payoff
    ("s5a", 5, "Saat itu juga Pak Joko datang membawa nota makan siang.", "+2%", "+0Hz", "+0%", 0.32, {"pak": "hl-blue", "joko": "hl-blue"}),
    ("s5b", 5, "Semua orang serentak menoleh ke Bu Wati, satu warung langsung membeku.", "+1%", "+2Hz", "+4%", 0.42, {"bu": "hl-orange", "wati": "hl-orange", "membeku": "hl-blue"}),
    ("s5c", 5, "Sari pelan-pelan menggeser kursinya menjauh.", "+0%", "-1Hz", "+0%", 0.32, {"sari": "hl-orange", "menjauh": "hl-orange"}),
    ("s5d", 5, "Bu Wati berkeringat dingin, memeluk tasnya erat-erat.", "+2%", "+3Hz", "+5%", 0.45, {"bu": "hl-orange", "wati": "hl-orange", "dingin": "hl-blue"}),
    ("s5e", 5, "Dimas bangkit menyandang ranselnya, berkedip santai, lalu melangkah tenang ke pintu keluar.", "+0%", "-2Hz", "+2%", 0.70, {"dimas": "hl-blue", "santai": "hl-blue", "tenang": "hl-blue"}),
]

# Display number formatting for captions while TTS reads spoken words cleanly
DISPLAY_REPLACE = [
    ("lima ratus ribu", "500 ribu"),
    ("tiga juta dua ratus ribu rupiah,", "Rp3,2 juta,"),
    ("tiga juta dua ratus ribu,", "Rp3,2 juta,"),
    ("tanggal satu", "tgl 1"),
    ("lima bulan,", "5 bulan,"),
]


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
    for seg_id, _shot, text, rate, pitch, volume, _pause, _hl in SEGMENTS:
        await synth_seg(seg_id, text, rate, pitch, volume)


def make_bgm_bed(out_wav: Path, duration: float):
    """84.5 BPM G-major comedic tension pluck bed starting ~5.8s and hard-cutting near end."""
    sr = 44100
    n = int(sr * duration)
    t = np.linspace(0, duration, n, endpoint=False)
    rng = np.random.default_rng(85)

    beat = 60.0 / 84.5
    half_beat = beat / 2.0

    # 2-bar (16 half-beats) G major comedic loop: G -> Em -> C -> D7
    pattern = [
        (196.00, 0.20), (293.66, 0.13), (246.94, 0.18), (392.00, 0.14),
        (164.81, 0.20), (246.94, 0.13), (329.63, 0.18), (293.66, 0.14),
        (261.63, 0.20), (329.63, 0.13), (392.00, 0.18), (293.66, 0.20),
        (293.66, 0.16), (369.99, 0.14), (440.00, 0.18), (392.00, 0.16),
    ]

    sig = np.zeros(n, dtype=np.float64)
    bgm_start = 5.80
    bgm_end = duration - 1.20
    step_idx = 0
    while True:
        t0 = bgm_start + step_idx * half_beat
        if t0 >= bgm_end:
            break
        freq, amp = pattern[step_idx % len(pattern)]
        mask = (t >= t0) & (t < min(duration, t0 + 0.85))
        dt = t[mask] - t0
        env = np.exp(-dt * 8.2) * (1.0 - np.exp(-dt * 180.0))
        pluck = (np.sin(2 * np.pi * freq * dt) + 0.30 * np.sin(2 * np.pi * freq * 2.0 * dt)) * env
        sig[mask] += amp * pluck
        step_idx += 1

    # Subtle warm room ambience across whole warung scene
    white = rng.normal(0, 1, n)
    room = np.convolve(white, np.ones(160) / 160.0, mode="same")
    room = room / (np.max(np.abs(room)) + 1e-9) * 0.022

    mono = np.clip(sig * 0.45 + room, -0.9, 0.9)
    stereo = np.stack([mono, mono * 0.96], axis=1)
    pcm = (stereo * 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def format_chunk_html(words_chunk: list, hl_map: dict) -> str:
    # Build raw text first to check compact display replacements
    raw = " ".join(w["text"] for w in words_chunk)
    parts = []
    cur_cls = None
    cur_words = []

    def flush():
        if not cur_words:
            return
        joined = " ".join(cur_words)
        if cur_cls:
            parts.append(f'<span class="{cur_cls}">{joined}</span>')
        else:
            parts.append(joined)

    for w in words_chunk:
        clean = re.sub(r"[^a-z]", "", w["text"].lower())
        cls = hl_map.get(clean)
        if cls != cur_cls:
            flush()
            cur_cls = cls
            cur_words = [w["text"]]
        else:
            cur_words.append(w["text"])
    flush()
    out = " ".join(parts)
    out = out.replace("lima ratus", "500").replace("tiga juta dua ratus", "Rp3,2").replace("dua ratus ribu", "200 ribu")
    return out


def main():
    asyncio.run(synth_all())

    trim_start = 0.06
    cur_t = 0.20
    placed = []
    shot_bounds = {}
    captions = []
    sfx_events = []  # (time_s, sfx_file, norm_i, dur_s)

    prev_shot = 1
    for seg_id, shot, text, _rate, _pitch, volume, pause_after, hl_map in SEGMENTS:
        if shot not in shot_bounds:
            shot_bounds[shot] = {"start": round(0.0 if shot == 1 else cur_t - 0.15, 3)}
            if shot > 1:
                shot_bounds[shot - 1]["end"] = shot_bounds[shot]["start"]

        words = json.loads((AUDIO_DIR / f"{seg_id}.json").read_text(encoding="utf-8"))
        # Active end time is last word end + 0.14s tail
        active_end = words[-1]["end"] + 0.14
        active_dur = max(0.3, active_end - trim_start)

        seg_start = cur_t
        # Trimmed & normalized segment wav/mp3
        trimmed = AUDIO_DIR / f"{seg_id}_trim.wav"
        gain_mult = 1.20 if volume == "+22%" else (1.12 if volume in ("+15%", "+16%", "+12%") else 1.0)
        norm_i = -13.0 if gain_mult > 1.15 else (-14.5 if gain_mult > 1.0 else -16.0)
        subprocess.run(
            [
                FFMPEG, "-y", "-i", str(AUDIO_DIR / f"{seg_id}.mp3"),
                "-af", f"atrim={trim_start}:{active_end:.3f},asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
                       f"loudnorm=I={norm_i}:TP=-1.5:LRA=6,afade=t=out:st={max(0.05, active_dur - 0.08):.3f}:d=0.08",
                str(trimmed)
            ],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
        )
        placed.append((seg_id, shot, seg_start, active_dur, trimmed))

        # Word-aligned 1-2 word captions
        shifted = [
            {"text": w["text"], "start": max(0.0, w["start"] - trim_start) + seg_start, "end": max(0.0, w["end"] - trim_start) + seg_start}
            for w in words
        ]
        # Re-attach punctuation cues for impact
        if seg_id == "s1b" and shifted:
            shifted[-1]["text"] += "!"
        elif seg_id == "s1c" and shifted:
            shifted[-1]["text"] += "!!"
        elif seg_id == "s4b" and shifted:
            shifted[-1]["text"] += "!"
        elif seg_id in ("s2c", "s2e") and shifted:
            shifted[-1]["text"] += "!"

        i = 0
        while i < len(shifted):
            chunk = []
            clen = 0
            while i < len(shifted) and len(chunk) < 2 and clen < 14:
                chunk.append(shifted[i])
                clen += len(shifted[i]["text"]) + 1
                i += 1
            st0 = round(chunk[0]["start"], 3)
            en0 = round(chunk[-1]["end"] + 0.10, 3)
            if captions and st0 <= captions[-1][1]:
                captions[-1][1] = round(max(captions[-1][0] + 0.06, st0 - 0.015), 3)
            captions.append([st0, en0, format_chunk_html(chunk, hl_map)])

        # Key SFX cues anchored to story beats
        if seg_id == "s1b":
            # Table slam right at end of "gebrak meja!"
            sfx_events.append((round(seg_start + active_dur - 0.16, 3), "lumpia_snap.mp3", -11.0, 0.40))
        elif seg_id == "s2d":
            # Tap phone
            sfx_events.append((round(seg_start + active_dur - 0.25, 3), "pop_chime.mp3", -15.0, 0.50))
        elif seg_id == "s2e":
            # Whip pan whoosh into panicked Bu Wati
            sfx_events.append((round(seg_start - 0.05, 3), "whoosh_pop.mp3", -13.0, 0.48))
        elif seg_id == "s3c":
            # Highlighter circle ding on "Janji bayar tanggal satu ya, Dim"
            sfx_events.append((round(seg_start + 0.65, 3), "pop_chime.mp3", -13.0, 0.85))
        elif seg_id == "s4b":
            # Highlighter underline ding on "sudah lima bulan"
            sfx_events.append((round(seg_start + 0.35, 3), "pop_chime.mp3", -13.0, 0.85))
        elif seg_id == "s5a":
            # Nota rustle
            sfx_events.append((round(seg_start + 0.90, 3), "pastry_split.mp3", -14.0, 0.45))
        elif seg_id == "s5e":
            # Finale exit wink chime
            sfx_events.append((round(seg_start + active_dur * 0.55, 3), "finale_ding.mp3", -13.0, 0.95))

        cur_t += active_dur + pause_after

    total_duration = round(cur_t + 0.35, 2)
    shot_bounds[5]["end"] = total_duration
    captions[-1][1] = round(min(total_duration - 0.10, captions[-1][1] + 0.25), 3)

    # Assemble full VO track
    vo_full = PROJ_DIR / "vo_full.mp3"
    inputs = ["-f", "lavfi", "-t", f"{total_duration:.2f}", "-i", "anullsrc=r=44100:cl=stereo"]
    fc_parts = ["[0:a]aformat=sample_rates=44100:channel_layouts=stereo[zero];"]
    labels = ["[zero]"]
    for idx, (_sid, _sh, st_s, _dur, wav_p) in enumerate(placed, start=1):
        inputs.extend(["-i", str(wav_p)])
        ms = int(round(st_s * 1000))
        fc_parts.append(f"[{idx}:a]adelay={ms}|{ms}[v{idx}];")
        labels.append(f"[v{idx}]")
    fc_parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=first:normalize=0,alimiter=limit=0.92:level=disabled[vo]")
    subprocess.run(
        [FFMPEG, "-y", *inputs, "-filter_complex", "".join(fc_parts), "-map", "[vo]", "-b:a", "192k", str(vo_full)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    # Build 84.5 BPM BGM bed
    bgm_wav = PROJ_DIR / "bgm_bed.wav"
    make_bgm_bed(bgm_wav, total_duration)

    # Assemble SFX + BGM bus
    sfx_bus = PROJ_DIR / "sfx-bus.mp3"
    s_inputs = ["-i", str(bgm_wav)]
    s_fc = ["[0:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.80[bed];"]
    s_labels = ["[bed]"]
    for idx, (t_s, fname, norm_i, clip_d) in enumerate(sfx_events, start=1):
        s_inputs.extend(["-i", str(SFX_DIR / fname)])
        ms = max(0, int(round(t_s * 1000)))
        s_fc.append(
            f"[{idx}:a]atrim=0:{clip_d:.2f},asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
            f"loudnorm=I={norm_i}:TP=-3.0:LRA=6,afade=t=out:st={max(0.05, clip_d - 0.16):.2f}:d=0.16,adelay={ms}|{ms}[fx{idx}];"
        )
        s_labels.append(f"[fx{idx}]")
    s_fc.append(f"{''.join(s_labels)}amix=inputs={len(s_labels)}:duration=first:normalize=0,alimiter=limit=0.62:level=disabled[sfx]")
    subprocess.run(
        [FFMPEG, "-y", *s_inputs, "-filter_complex", "".join(s_fc), "-map", "[sfx]", "-b:a", "192k", str(sfx_bus)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    # Final sidechain-ducked mix
    final_mix = PROJ_DIR / "final-mix.mp3"
    fc_mix = (
        "[0:a]aformat=sample_rates=44100:channel_layouts=stereo,asplit=2[vo_main][vo_sc];"
        "[1:a]aformat=sample_rates=44100:channel_layouts=stereo[sfx];"
        "[sfx][vo_sc]sidechaincompress=threshold=0.04:ratio=2.2:attack=20:release=180:makeup=1[sfx_ducked];"
        "[vo_main][sfx_ducked]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.92:level=disabled[out]"
    )
    subprocess.run(
        [FFMPEG, "-y", "-i", str(vo_full), "-i", str(sfx_bus), "-filter_complex", fc_mix, "-map", "[out]", "-b:a", "192k", str(final_mix)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    timeline_data = {
        "duration": total_duration,
        "shots": shot_bounds,
        "segments": [{"id": sid, "shot": sh, "start": round(st, 3), "end": round(st + d, 3)} for sid, sh, st, d, _ in placed],
        "sfx": [{"t": t_s, "file": fn} for t_s, fn, _, _ in sfx_events],
        "captions": captions,
    }
    (PROJ_DIR / "timeline_data.json").write_text(json.dumps(timeline_data, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"FINAL DURATION: {total_duration}s")
    print("SHOTS:", json.dumps(shot_bounds, indent=2))
    print("SEGMENTS:", json.dumps(timeline_data["segments"], indent=2))
    print("SFX:", json.dumps(timeline_data["sfx"], indent=2))
    print("CAPTIONS count:", len(captions))


if __name__ == "__main__":
    main()
