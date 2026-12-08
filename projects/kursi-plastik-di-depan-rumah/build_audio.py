import json
import re
import subprocess
import sys
import wave
from pathlib import Path
import numpy as np

ROOT_DIR = Path(r"e:\agentic_video")
sys.path.insert(0, str(ROOT_DIR))
from lib.elevenlabs_tts import synthesize_with_timestamps, NARA_VOICE_ID

PROJ_DIR = ROOT_DIR / "projects" / "kursi-plastik-di-depan-rumah"
AUDIO_DIR = PROJ_DIR / "audio"
FFMPEG = str(ROOT_DIR / ".venv" / "Scripts" / "ffmpeg.exe")
FFPROBE = str(ROOT_DIR / ".venv" / "Scripts" / "ffprobe.exe")

# Target total: 78.00 - 82.00s! S1..S4 = 31.00s so S5 starts at 31.00s (highlight circle 34.0-35.2s!)
BASE_SHOTS = [
    (1,  5.20, "Setiap sore, Kakek menarik dua kursi ke teras. Padahal Kakek tinggal sendiri."),
    (2,  7.80, "Aldi selalu lewat sambil buru-buru. Kakek cuma tersenyum, menepuk kursi kosong."),
    (3,  9.00, "Suatu sore, Aldi bertanya. Kakek bilang, buat tamu, kalau ada. Tapi tamunya tidak pernah datang."),
    (4,  9.00, "Aldi memperhatikan. Kakek selalu duduk di jam yang sama. Dan matanya selalu menatap ujung jalan."),
    (5,  9.00, "Lalu dia melihat kertas di dinding. Jadwal pulang sekolahnya, ditulis tangan. Kakek hafal jam dia pulang."),
    (6,  9.80, "Sore itu, Aldi menaruh ranselnya dan duduk di kursi kosong. Wajah Kakek langsung berubah."),
    (7,  9.80, "Sejak itu, mereka punya kebiasaan. Lima menit ngobrol di teras, sebelum Aldi masuk rumah."),
    (8,  9.80, "Besoknya, Aldi pulang lebih dulu. Dan kali ini, dialah yang mengeluarkan dua kursi."),
    (9,  6.20, "Kadang, orang tua tidak minta banyak. Cuma satu kursi yang terisi."),
    (10, 5.20, "Duduklah di kursi kosong itu. Lima menit saja."),
]

# G8 Highlight rules from MODUL 6: biru = Aldi, Kakek | oranye = dua, lima, empat belas empat puluh lima (14.45)
HL_BLUE = {"aldi", "kakek"}
HL_ORANGE = {"dua", "lima", "14.45"}


def ffprobe_dur(path: Path) -> float:
    r = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(r.stdout.strip())


def extract_words(align: dict) -> list[dict]:
    chars = align["characters"]
    starts = align["character_start_times_seconds"]
    ends = align["character_end_times_seconds"]
    words = []
    buf, ws, we = [], None, None
    for ch, s, e in zip(chars, starts, ends):
        if ch.isspace():
            if buf:
                words.append({"text": "".join(buf), "start": ws, "end": we})
                buf, ws, we = [], None, None
        else:
            if not buf:
                ws = s
            buf.append(ch)
            we = e
    if buf:
        words.append({"text": "".join(buf), "start": ws, "end": we})
    return words


def strip_punct_word(word: str) -> str:
    return re.sub(r"^[^\w]+|[^\w]+$", "", word)


def format_caption_html(raw_word: str):
    clean = strip_punct_word(raw_word)
    if not clean:
        return "", "", "-"
    key = clean.lower()
    if key in HL_BLUE:
        return f'<span class="hl-blue">{clean}</span>', clean, "Biru (#2F6BFF)"
    if key in HL_ORANGE:
        return f'<span class="hl-orange">{clean}</span>', clean, "Oranye (#FF8A1F)"
    return clean, clean, "-"


def write_stereo_wav(path: Path, left: np.ndarray, right: np.ndarray, sr: int = 44100):
    stereo = np.stack([np.clip(left, -0.95, 0.95), np.clip(right, -0.95, 0.95)], axis=1)
    pcm = (stereo * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr); wf.writeframes(pcm.tobytes())


def make_bgm_guitar_piano_fmaj(out_wav: Path, duration: float):
    """68 BPM calm warm acoustic guitar fingerpicking + gentle piano in F major."""
    sr = 44100
    n = int(sr * duration)
    beat = 60.0 / 68.0  # 68 BPM!

    # Warm F major progression: F -> C/E -> Dm -> Bb
    chords = [
        (174.61, 220.00, 261.63, 349.23, 440.00),  # F
        (164.81, 196.00, 261.63, 329.63, 392.00),  # C/E
        (146.83, 220.00, 293.66, 349.23, 440.00),  # Dm
        (116.54, 174.61, 233.08, 293.66, 349.23),  # Bb
    ]

    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)
    total_beats = int(np.ceil(duration / beat)) + 1

    for b in range(total_beats):
        tb = b * beat
        if tb >= duration:
            break
        chord = chords[(b // 4) % 4]
        beat_in_bar = b % 4

        # Acoustic guitar fingerstyle arpeggio (8th-note pluck per half-beat)
        for sub, idx in [(0.0, 0 if beat_in_bar == 0 else 1), (0.5, 2 + (beat_in_bar % 2))]:
            st = tb + sub * beat
            freq = chord[idx]
            s0 = int(st * sr)
            ds = min(int(1.4 * sr), n - s0)
            if ds <= 0 or s0 < 0:
                continue
            lt = np.linspace(0, ds / sr, ds, endpoint=False)
            env = np.minimum(lt / 0.008, 1.0) * np.exp(-lt * 3.8)
            g_tone = (np.sin(2 * np.pi * freq * lt) + 0.36 * np.sin(4 * np.pi * freq * lt) * np.exp(-lt * 2.5)) * env
            pan = 0.38 if sub == 0.0 else 0.56
            l[s0:s0 + ds] += g_tone * 0.056 * (1 - pan)
            r[s0:s0 + ds] += g_tone * 0.056 * pan

        # Gentle piano cushion on beats 0 & 2
        if beat_in_bar in (0, 2):
            p_notes = [chord[3], chord[4]] if beat_in_bar == 0 else [chord[2], chord[4]]
            for k, pf in enumerate(p_notes):
                s0 = int((tb + k * 0.03) * sr)
                ds = min(int(2.4 * sr), n - s0)
                if ds <= 0 or s0 < 0:
                    continue
                lt = np.linspace(0, ds / sr, ds, endpoint=False)
                env = np.minimum(lt / 0.016, 1.0) * np.exp(-lt * 1.9)
                p_tone = (np.sin(2 * np.pi * pf * lt) + 0.22 * np.sin(4 * np.pi * pf * lt) * np.exp(-lt * 2.0)) * env
                l[s0:s0 + ds] += p_tone * 0.052 * 0.55
                r[s0:s0 + ds] += p_tone * 0.052 * 0.45

    fi = min(n, int(0.25 * sr))
    fade = np.linspace(0, 1, fi)
    l[:fi] *= fade; r[:fi] *= fade
    fo = min(n, int(0.015 * sr))
    taper = np.linspace(1, 0, fo)
    l[-fo:] *= taper; r[-fo:] *= taper
    write_stereo_wav(out_wav, l, r, sr)


def synthesize_sfx_bus(out_wav: Path, duration: float, shot_starts: dict[int, float]):
    """Grounded SFX: plastic chair scrape/tap S1/S2/S6/S8, birds & afternoon wind, clock ticks S4/S7, marker circle S5, tea cup clink S9."""
    sr = 44100
    n = int(sr * duration)
    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)

    def add_tone(t0, freq1, freq2, dur, amp, pan=0.5):
        s0 = int(t0 * sr)
        ds = min(int(dur * sr), n - s0)
        if ds <= 0 or s0 < 0:
            return
        lt = np.linspace(0, ds / sr, ds, endpoint=False)
        fr = freq1 + (freq2 - freq1) * (lt / (dur + 1e-6))
        sig = np.sin(2 * np.pi * fr * lt) * np.minimum(lt / 0.004, 1.0) * np.exp(-lt * (4.2 / dur))
        l[s0:s0 + ds] += sig * amp * (1 - pan)
        r[s0:s0 + ds] += sig * amp * pan

    def add_noise(t0, dur, amp, lp=0.18, pan=0.5):
        s0 = int(t0 * sr)
        ds = min(int(dur * sr), n - s0)
        if ds <= 0 or s0 < 0:
            return
        rng = np.random.default_rng(int(t0 * 1000) + 91)
        nz = rng.standard_normal(ds)
        flt = np.convolve(nz, np.ones(max(2, int(lp * 40))) / max(2, int(lp * 40)), mode="same")
        lt = np.linspace(0, ds / sr, ds, endpoint=False)
        env = np.minimum(lt / 0.008, 1.0) * np.exp(-lt * (4.0 / dur))
        l[s0:s0 + ds] += flt * env * amp * (1 - pan)
        r[s0:s0 + ds] += flt * env * amp * pan

    # Gentle afternoon bird chirp in S1 & S9
    for bt in [shot_starts[1] + 1.2, shot_starts[1] + 1.5, shot_starts[9] + 2.5]:
        add_tone(bt, 2100, 2650, 0.09, 0.07, 0.35)
    # S2: Kakek patting empty plastic chair (hollow tap)
    add_tone(shot_starts[2] + 3.4, 240, 120, 0.08, 0.16, 0.6)
    add_tone(shot_starts[2] + 3.65, 240, 120, 0.08, 0.14, 0.6)
    # S4: soft clock ticks
    for ct in [1.2, 2.2, 3.2, 4.2]:
        add_tone(shot_starts[4] + ct, 1600, 1400, 0.03, 0.08, 0.5)
    # S5: yellow marker circle swoosh at 34.0-35.2s
    add_noise(34.0, 0.95, 0.11, 0.10, 0.5)
    # S6: backpack set down on terrace tile + plastic chair creak
    add_tone(shot_starts[6] + 1.1, 140, 75, 0.14, 0.16, 0.45)
    # S8: pulling two plastic chairs & setting 2 tea glasses
    add_noise(shot_starts[8] + 1.2, 0.32, 0.13, 0.15, 0.5)
    add_tone(shot_starts[8] + 3.4, 1550, 1850, 0.07, 0.11, 0.48)
    add_tone(shot_starts[8] + 3.8, 1620, 1920, 0.07, 0.11, 0.52)
    # S9: warm clink of two tea glasses raised together
    add_tone(shot_starts[9] + 2.1, 2250, 2280, 0.14, 0.12, 0.5)

    write_stereo_wav(out_wav, l, r, sr)


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    seg_records = []
    for shot_num, base_dur, text in BASE_SHOTS:
        mp3_path = AUDIO_DIR / f"s{shot_num:02d}.mp3"
        json_path = AUDIO_DIR / f"s{shot_num:02d}.json"
        if mp3_path.exists() and json_path.exists():
            align = json.loads(json_path.read_text(encoding="utf-8"))
        else:
            align = synthesize_with_timestamps(text, str(mp3_path), voice_id=NARA_VOICE_ID)
            json_path.write_text(json.dumps(align, ensure_ascii=False, indent=2), encoding="utf-8")
        raw_dur = ffprobe_dur(mp3_path)
        words = extract_words(align)
        print(f"Shot {shot_num:02d}: base={base_dur:.2f}s | tts={raw_dur:.2f}s | words={len(words)}")
        seg_records.append({
            "shot": shot_num, "base_dur": base_dur, "raw_dur": raw_dur,
            "mp3": mp3_path, "words": words, "text": text,
        })

    shots_timeline = {}
    t_cursor = 0.0
    captions = []
    all_speech_events = []

    for rec in seg_records:
        sn = rec["shot"]
        req_dur = rec["base_dur"]
        needed = rec["raw_dur"] + (1.05 if sn == 10 else 0.22)
        if needed > req_dur:
            req_dur = round(min(req_dur + 0.6, max(req_dur, needed + 0.02)), 2)

        shot_start = round(t_cursor, 3)
        shot_end = round(shot_start + req_dur, 3)
        shots_timeline[str(sn)] = {"start": shot_start, "end": shot_end}

        onset = 0.06 if sn in (1, 10) else 0.12
        speech_abs_start = shot_start + onset
        all_speech_events.append({
            "id": f"s{sn:02d}", "shot": sn,
            "mp3": rec["mp3"],
            "abs_start": speech_abs_start,
            "abs_end": round(speech_abs_start + rec["raw_dur"], 3),
        })

        swords = rec["words"]
        for i, w in enumerate(swords):
            abs_w_start = speech_abs_start + w["start"]
            tampil = max(shot_start, abs_w_start - 0.080)
            if i + 1 < len(swords):
                selesai = max(tampil + 0.06, speech_abs_start + swords[i + 1]["start"] - 0.080)
            else:
                selesai = min(shot_end - 0.04, speech_abs_start + w["end"] + 0.30)

            html_w, clean_w, hl_tag = format_caption_html(w["text"])
            if not clean_w:
                continue
            captions.append({
                "idx": len(captions) + 1, "shot": sn,
                "tampil": round(tampil, 3), "selesai": round(selesai, 3),
                "ucap": round(abs_w_start, 3), "kata": clean_w,
                "html": html_w, "hl": hl_tag,
            })
        t_cursor = shot_end

    total_duration = round(t_cursor, 2)
    print(f"Computed total_duration = {total_duration:.2f}s (target 78-82s!)")

    vo_full = PROJ_DIR / "vo_full.mp3"
    cmd_vo = [FFMPEG, "-y", "-f", "lavfi", "-i", f"anullsrc=r=44100:cl=stereo:d={total_duration}"]
    fc = []
    labels = ["[0:a]"]
    for idx, ev in enumerate(all_speech_events, start=1):
        cmd_vo += ["-i", str(ev["mp3"])]
        d_ms = int(round(ev["abs_start"] * 1000))
        fc.append(f"[{idx}:a]aresample=44100,aformat=channel_layouts=stereo,adelay={d_ms}|{d_ms}[v{idx}]")
        labels.append(f"[v{idx}]")
    fc.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=first:normalize=0,atrim=0:{total_duration}[vo]")
    cmd_vo += ["-filter_complex", ";".join(fc), "-map", "[vo]", "-c:a", "libmp3lame", "-b:a", "192k", str(vo_full)]
    subprocess.run(cmd_vo, check=True, capture_output=True)

    bgm_wav = PROJ_DIR / "bgm_bed.wav"
    sfx_wav = PROJ_DIR / "sfx_bus.wav"
    sfx_mp3 = PROJ_DIR / "sfx-bus.mp3"
    make_bgm_guitar_piano_fmaj(bgm_wav, total_duration)
    shot_starts = {int(k): v["start"] for k, v in shots_timeline.items()}
    synthesize_sfx_bus(sfx_wav, total_duration, shot_starts)
    subprocess.run([FFMPEG, "-y", "-i", str(sfx_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(sfx_mp3)], check=True, capture_output=True)

    duck_conds = "+".join(
        f"between(t,{max(0, e['abs_start'] - 0.12):.2f},{min(total_duration, e['abs_end'] + 0.16):.2f})"
        for e in all_speech_events
    )
    duck_expr = f"if({duck_conds}, 0.13, 0.72)"

    premix = PROJ_DIR / "premix_tmp.wav"
    subprocess.run([
        FFMPEG, "-y", "-i", str(vo_full), "-i", str(bgm_wav), "-i", str(sfx_wav),
        "-filter_complex",
        f"[0:a]volume=1.55[vo];[1:a]volume='{duck_expr}':eval=frame[bgm];[2:a]volume=0.80[sfx];"
        f"[vo][bgm][sfx]amix=inputs=3:duration=first:normalize=0,atrim=0:{total_duration}[m]",
        "-map", "[m]", "-c:a", "pcm_s16le", str(premix),
    ], check=True, capture_output=True)

    p1 = subprocess.run([
        FFMPEG, "-y", "-i", str(premix),
        "-af", "loudnorm=I=-14.0:TP=-1.0:LRA=7:print_format=json", "-f", "null", "-",
    ], check=True, capture_output=True, text=True)
    m = re.search(r"\{[\s\S]*\}", p1.stderr)
    stats = json.loads(m.group(0))

    final_mix = PROJ_DIR / "final-mix.mp3"
    subprocess.run([
        FFMPEG, "-y", "-i", str(premix),
        "-af", (
            f"loudnorm=I=-14.0:TP=-1.0:LRA=7:"
            f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
            f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}:linear=true:print_format=json"
        ),
        "-c:a", "libmp3lame", "-b:a", "192k", str(final_mix),
    ], check=True, capture_output=True, text=True)

    p2 = subprocess.run([
        FFMPEG, "-y", "-i", str(final_mix),
        "-af", "loudnorm=I=-14.0:TP=-1.0:LRA=7:print_format=json", "-f", "null", "-",
    ], check=True, capture_output=True, text=True)
    m2 = re.search(r"\{[\s\S]*\}", p2.stderr)
    final_stats = json.loads(m2.group(0))
    premix.unlink(missing_ok=True)
    sfx_wav.unlink(missing_ok=True)

    speaking_sec = sum(e["abs_end"] - e["abs_start"] for e in all_speech_events)
    wps = round(len(captions) / max(1.0, speaking_sec), 2)

    (PROJ_DIR / "timeline_data.json").write_text(json.dumps({
        "duration": total_duration,
        "word_count": len(captions),
        "wps": wps,
        "loudness_lufs": final_stats["input_i"],
        "true_peak_dbtp": final_stats["input_tp"],
        "shots": shots_timeline,
        "segments": [{"id": e["id"], "shot": e["shot"], "start": e["abs_start"], "end": e["abs_end"]} for e in all_speech_events],
        "captions": captions,
    }, ensure_ascii=False, indent=2), encoding="utf-8")

    md = [
        "# Daftar Caption per Kata (Forced Alignment) — Kursi Plastik di Depan Rumah\n",
        "- Metode: ElevenLabs TTS (`kpuGiOkiaFKT5KG9iFbD`, `eleven_v4`, kecepatan alami 1.0x)",
        "- Lead time: `-80 ms` sebelum kata diucapkan, bertahan hingga kata berikutnya, tanpa tanda baca (G8)",
        "- Highlight: Biru `#2F6BFF` (`Aldi`, `Kakek`), Oranye `#FF8A1F` (`dua`, `lima`, `14.45`)\n",
        "| # | Shot | Tampil (s) | Selesai (s) | Ucap (s) | Kata | Highlight |",
        "|---|---:|---:|---:|---:|---|---|",
    ]
    for c in captions:
        md.append(f"| {c['idx']} | S{c['shot']} | {c['tampil']:.3f} | {c['selesai']:.3f} | {c['ucap']:.3f} | {c['kata']} | {c['hl']} |")
    (PROJ_DIR / "captions_aligned.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    print(f"\nFINAL DURATION: {total_duration:.2f}s | WORDS: {len(captions)} | WPS: {wps} | LUFS: {final_stats['input_i']} | TP: {final_stats['input_tp']} dBTP")


if __name__ == "__main__":
    main()
