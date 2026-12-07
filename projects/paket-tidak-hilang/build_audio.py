import asyncio
import json
import re
import subprocess
import wave
from pathlib import Path
import edge_tts
import numpy as np

PROJ_DIR = Path(r"h:\printing_video\projects\paket-tidak-hilang")
AUDIO_DIR = PROJ_DIR / "audio"
SFX_DIR = Path(r"h:\printing_video\assets\sfx")
FFMPEG = r"h:\printing_video\.venv\Scripts\ffmpeg.exe"
FFPROBE = r"h:\printing_video\.venv\Scripts\ffprobe.exe"

VOICE = "id-ID-ArdiNeural"

# (id, shot, text, rate, pitch, volume, pause_after_s, hl_map)
SEGMENTS = [
    # Shot 1: Hook (~0-11.5s)
    ("s1a", 1, "Sore itu di lobi Griya Asri Tower B,", "+0%", "+0Hz", "+0%", 0.35, {"tower": "hl-blue", "b": "hl-blue"}),
    ("s1b", 1, "Pak Hendra langsung membanting kunci mobil ke meja!", "+4%", "+4Hz", "+8%", 0.42, {"pak": "hl-orange", "hendra": "hl-orange"}),
    ("s1c", 1, "Paket empat koma delapan juta! Kamu kemanain?!", "+6%", "+14Hz", "+22%", 0.38, {"empat": "hl-orange", "koma": "hl-orange", "delapan": "hl-orange", "juta": "hl-orange", "kemanain": "hl-red"}),
    ("s1d", 1, "Raka cuma diam, menahan tuduhan di depan banyak orang.", "+1%", "-1Hz", "+0%", 0.42, {"raka": "hl-blue", "diam": "hl-blue"}),

    # Shot 2: Turn (~11.5-30.0s)
    ("s2a", 2, "Tanpa membantah, Raka pelan-pelan mengangkat HP-nya.", "+1%", "+0Hz", "+0%", 0.32, {"raka": "hl-blue"}),
    ("s2b", 2, "Pak Slamet si satpam mulai ragu melihat ketenangan Raka.", "+2%", "+1Hz", "+0%", 0.32, {"pak": "hl-blue", "slamet": "hl-blue", "ragu": "hl-orange"}),
    ("s2c", 2, "Sementara warga lobi berbisik, bahkan ada yang mulai merekam.", "+3%", "+3Hz", "+5%", 0.35, {"merekam": "hl-red"}),
    ("s2d", 2, "Raka menaruh HP tepat di atas buku tamu, Pak Hendra langsung mencondongkan badan.", "+2%", "+2Hz", "+4%", 0.48, {"buku": "hl-orange", "tamu": "hl-orange"}),

    # Shot 3: Proof 1 (~30.0-43.5s)
    ("s3a", 3, "Di layar aplikasi kurir, Raka membuka Bukti Serah Terima.", "+2%", "+1Hz", "+2%", 0.32, {"bukti": "hl-blue", "serah": "hl-blue", "terima": "hl-blue"}),
    ("s3b", 3, "Terlihat foto seorang anak kecil berpiyama kuning memeluk paket berpita biru.", "+2%", "+1Hz", "+2%", 0.30, {"anak": "hl-orange", "kecil": "hl-orange", "pita": "hl-blue", "biru": "hl-blue"}),
    ("s3c", 3, "Tercatat jelas: diterima Kayla pukul empat belas nol tujuh di unit B dua belas nol tujuh!", "+2%", "+3Hz", "+6%", 0.50, {"kayla": "hl-orange", "empat": "hl-blue", "belas": "hl-blue", "nol": "hl-blue", "tujuh": "hl-blue"}),

    # Shot 4: Proof 2 (~43.5-53.0s)
    ("s4a", 4, "Di sebelah foto, muncul pesan lama dari Bu Rina, istrinya sendiri:", "+1%", "+0Hz", "+2%", 0.28, {"bu": "hl-blue", "rina": "hl-blue"}),
    ("s4b", 4, "Mas, titip ke Kayla ya, jangan bilang Papa... kejutan ultah.", "+0%", "+4Hz", "+4%", 0.34, {"kejutan": "hl-orange", "ultah": "hl-orange"}),
    ("s4c", 4, "Wajah Pak Hendra seketika pucat!", "+5%", "+8Hz", "+14%", 0.48, {"pucat": "hl-red"}),

    # Shot 5: Payoff (~53.0-71.0s)
    ("s5a", 5, "Tepat saat itu pintu lift terbuka! Kayla turun sambil memeluk kotak paket itu.", "+3%", "+4Hz", "+6%", 0.35, {"pintu": "hl-blue", "lift": "hl-blue", "kayla": "hl-orange"}),
    ("s5b", 5, "Pak Hendra membeku, kunci mobilnya jatuh ke lantai marmer!", "+1%", "+2Hz", "+5%", 0.42, {"membeku": "hl-red", "jatuh": "hl-red"}),
    ("s5c", 5, "Satu lobi menoleh, Pak Slamet menunduk menahan senyum.", "+0%", "-1Hz", "+0%", 0.35, {"senyum": "hl-blue"}),
    ("s5d", 5, "Papa, selamat ulang tahun!", "+2%", "+28Hz", "+8%", 0.45, {"selamat": "hl-orange", "ulang": "hl-orange", "tahun": "hl-orange"}),
    ("s5e", 5, "Raka memakai helmnya, mengangguk sopan, lalu melangkah keluar dengan tenang.", "+0%", "-2Hz", "+2%", 0.65, {"raka": "hl-blue", "tenang": "hl-blue"}),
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


def make_bgm_bed(out_wav: Path, duration: float, payoff_t: float):
    """92 BPM A-minor -> C-major BGM active from ~4.20s to ~duration-1.20s (hard cut)."""
    sr = 44100
    n = int(sr * duration)
    t = np.linspace(0, duration, n, endpoint=False)
    rng = np.random.default_rng(92)

    beat = 60.0 / 92.0  # 0.652s
    half_beat = beat / 2.0

    # A minor tension loop (Shots 1-4): Am -> F -> Dm -> E
    amin_pat = [
        (220.00, 0.20), (329.63, 0.13), (261.63, 0.18), (440.00, 0.14),
        (174.61, 0.20), (261.63, 0.13), (349.23, 0.18), (329.63, 0.14),
        (293.66, 0.20), (349.23, 0.13), (440.00, 0.18), (329.63, 0.16),
        (164.81, 0.20), (246.94, 0.14), (329.63, 0.18), (392.00, 0.15),
    ]
    # C major warm payoff loop (Shot 5): C -> G -> Am -> F
    cmaj_pat = [
        (261.63, 0.22), (392.00, 0.14), (329.63, 0.20), (523.25, 0.16),
        (196.00, 0.22), (293.66, 0.14), (392.00, 0.20), (493.88, 0.16),
        (220.00, 0.22), (329.63, 0.14), (440.00, 0.20), (523.25, 0.16),
        (174.61, 0.22), (261.63, 0.14), (349.23, 0.20), (523.25, 0.18),
    ]

    sig = np.zeros(n, dtype=np.float64)
    bgm_start = 4.20
    bgm_end = duration - 1.15
    step_idx = 0
    while True:
        t0 = bgm_start + step_idx * half_beat
        if t0 >= bgm_end:
            break
        pat = cmaj_pat if t0 >= payoff_t else amin_pat
        freq, amp = pat[step_idx % len(pat)]
        mask = (t >= t0) & (t < min(duration, t0 + 0.80))
        dt = t[mask] - t0
        env = np.exp(-dt * 8.0) * (1.0 - np.exp(-dt * 180.0))
        pluck = (np.sin(2 * np.pi * freq * dt) + 0.28 * np.sin(2 * np.pi * freq * 2.0 * dt)) * env
        sig[mask] += amp * pluck
        step_idx += 1

    # Subtle lobby room tone
    white = rng.normal(0, 1, n)
    room = np.convolve(white, np.ones(160) / 160.0, mode="same")
    room = room / (np.max(np.abs(room)) + 1e-9) * 0.020

    mono = np.clip(sig * 0.45 + room, -0.9, 0.9)
    stereo = np.stack([mono, mono * 0.96], axis=1)
    pcm = (stereo * 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def format_chunk_html(words_chunk: list, hl_map: dict) -> str:
    parts = []
    cur_cls = None
    cur_words = []

    def flush():
        if not cur_words:
            return
        joined = " ".join(cur_words)
        parts.append(f'<span class="{cur_cls}">{joined}</span>' if cur_cls else joined)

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
    out = (
        out.replace("empat koma delapan juta", "Rp4,8 juta")
        .replace("empat koma delapan", "Rp4,8")
        .replace("empat belas nol tujuh", "14:07")
        .replace("empat belas", "14:")
        .replace("nol tujuh", "07")
        .replace("dua belas", "12")
    )
    return out


def main():
    asyncio.run(synth_all())

    trim_start = 0.06
    cur_t = 0.25
    placed = []
    shot_bounds = {}
    captions = []
    sfx_events = []

    for seg_id, shot, text, _rate, _pitch, volume, pause_after, hl_map in SEGMENTS:
        if shot not in shot_bounds:
            shot_bounds[shot] = {"start": round(0.0 if shot == 1 else cur_t - 0.15, 3)}
            if shot > 1:
                shot_bounds[shot - 1]["end"] = shot_bounds[shot]["start"]

        words = json.loads((AUDIO_DIR / f"{seg_id}.json").read_text(encoding="utf-8"))
        active_end = words[-1]["end"] + 0.14
        active_dur = max(0.3, active_end - trim_start)
        seg_start = cur_t

        trimmed = AUDIO_DIR / f"{seg_id}_trim.wav"
        norm_i = -13.0 if volume == "+22%" else (-14.5 if volume in ("+14%", "+8%", "+6%") else -16.0)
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

        shifted = [
            {"text": w["text"], "start": max(0.0, w["start"] - trim_start) + seg_start, "end": max(0.0, w["end"] - trim_start) + seg_start}
            for w in words
        ]
        if seg_id in ("s1b", "s3c", "s4c", "s5a", "s5b", "s5d") and shifted:
            shifted[-1]["text"] += "!"
        elif seg_id == "s1c" and shifted:
            shifted[-1]["text"] += "?!"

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

        # Synced SFX cues
        if seg_id == "s1b":
            # Car keys slam on reception desk
            sfx_events.append((round(seg_start + active_dur - 0.20, 3), "lumpia_snap.mp3", -11.0, 0.40))
        elif seg_id == "s2a":
            # Raka lifts phone subtle pop
            sfx_events.append((round(seg_start + 1.2, 3), "pop_chime.mp3", -16.0, 0.45))
        elif seg_id == "s3c":
            # Yellow marker circles 14:07 & Kayla
            sfx_events.append((round(seg_start + 1.35, 3), "pop_chime.mp3", -13.0, 0.85))
        elif seg_id == "s4b":
            # Yellow marker underlines "kejutan ultah"
            sfx_events.append((round(seg_start + active_dur - 0.65, 3), "pop_chime.mp3", -13.0, 0.85))
        elif seg_id == "s5a":
            # Elevator arrival chime
            sfx_events.append((round(seg_start + 0.15, 3), "finale_ding.mp3", -13.0, 0.90))
        elif seg_id == "s5b":
            # Whip-pan whoosh + car keys dropping thud
            sfx_events.append((round(seg_start - 0.10, 3), "whoosh_pop.mp3", -13.0, 0.45))
            sfx_events.append((round(seg_start + active_dur - 0.50, 3), "bakery_tray.mp3", -12.0, 0.50))
        elif seg_id == "s5e":
            # Exit calm chime
            sfx_events.append((round(seg_start + active_dur * 0.60, 3), "pop_chime.mp3", -14.0, 0.80))

        cur_t += active_dur + pause_after

    total_duration = round(cur_t + 0.35, 2)
    shot_bounds[5]["end"] = total_duration
    captions[-1][1] = round(min(total_duration - 0.10, captions[-1][1] + 0.25), 3)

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

    bgm_wav = PROJ_DIR / "bgm_bed.wav"
    make_bgm_bed(bgm_wav, total_duration, shot_bounds[5]["start"])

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
    print("CAPTIONS count:", len(captions))


if __name__ == "__main__":
    main()
