import json
import re
import subprocess
import sys
from pathlib import Path
import wave
import numpy as np

ROOT_DIR = Path(r"e:\agentic_video")
sys.path.insert(0, str(ROOT_DIR))
from lib.elevenlabs_tts import synthesize_with_timestamps, NARA_VOICE_ID

PROJ_DIR = ROOT_DIR / "projects" / "uang-patungan-yang-nggak-sama"
AUDIO_DIR = PROJ_DIR / "audio"
FFMPEG = str(ROOT_DIR / ".venv" / "Scripts" / "ffmpeg.exe")
FFPROBE = str(ROOT_DIR / ".venv" / "Scripts" / "ffprobe.exe")

# Target MODUL CERITA 8: 80-83 detik!
# Durations chosen so every shot cleanly encloses its 1.0x ElevenLabs TTS, respects S4/S5/S7 marker beats, and totals 81.10s.
BASE_SHOTS = [
    (1,  6.50, "Tiga saudara patungan untuk kejutan ulang tahun Ibu. Tapi setoran si bungsu paling sedikit."),
    (2,  7.45, "Bagas minta dibagi rata. Tara menunduk, uangnya cuma segitu. Dan Bagas makin kesal."),
    (3,  7.80, "Malam itu, Bagas pulang larut. Lampu dapur masih menyala. Tara berdiri di sana, penuh tepung."),
    (4,  9.00, "Dia membuat kue dari resep Ibu sendiri. Percobaan pertama gosong. Tara tidak menyerah, malam kedua ia mencoba lagi."),
    (5,  8.40, "Di meja ada struk belanja. Seratus delapan puluh enam ribu, dari kantong Tara sendiri. Di luar yang dia setor."),
    (6,  6.85, "Bagas baru mengerti. Selama ini dia cuma menghitung uang. Bukan usaha."),
    (7, 11.45, "Mereka membuka catatan bareng. Uang dan tugas dibagi ulang, sesuai kemampuan masing-masing. Tara dengan kuenya, Ayu dengan makanannya, Bagas dengan dekorasinya."),
    (8,  8.20, "Hari H, ruang tamu penuh balon. Ayu menata makanan. Dan di tengah meja, ada kue buatan Tara."),
    (9,  8.45, "Ibu masuk, terkejut. Satu suapan kue, dan matanya berkaca. Rasanya persis seperti buatan Ibu dulu."),
    (10, 7.00, "Adil itu bukan selalu sama rata. Tapi saling mengerti kemampuan masing-masing."),
]

# G8 Highlight rules MODUL 8:
# biru = Bagas, Ayu, Tara, Ibu
# oranye = lima puluh ribu, tiga ratus ribu, seratus delapan puluh enam ribu
HL_BLUE = {"bagas", "ayu", "tara", "ibu"}
ORANGE_PHRASES = [
    ["lima", "puluh", "ribu"],
    ["tiga", "ratus", "ribu"],
    ["seratus", "delapan", "puluh", "enam", "ribu"],
]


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


def write_stereo_wav(path: Path, left: np.ndarray, right: np.ndarray, sr: int = 44100):
    stereo = np.stack([np.clip(left, -0.95, 0.95), np.clip(right, -0.95, 0.95)], axis=1)
    pcm = (stereo * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def make_bgm_piano_guitar_dm_to_fmaj(out_wav: Path, duration: float, s9_start: float):
    """76 BPM piano + acoustic guitar: D minor (S1-S8) -> F major starting S9. Zero birthday song melody."""
    sr = 44100
    n = int(sr * duration)
    beat = 60.0 / 76.0  # 76 BPM exact

    # D minor warm chord voicings (S1-S8)
    chords_dm = [
        (146.83, 220.00, 293.66, 349.23, 440.00),  # Dm
        (116.54, 174.61, 233.08, 293.66, 349.23),  # Bb
        (196.00, 233.08, 293.66, 392.00, 466.16),  # Gm7
        (110.00, 164.81, 220.00, 261.63, 329.63),  # Am (gentle, unresolved)
    ]
    # F major bright, warm chord voicings (S9-S10)
    chords_fmaj = [
        (174.61, 220.00, 261.63, 349.23, 440.00),  # F
        (130.81, 196.00, 261.63, 329.63, 392.00),  # C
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
        in_fmaj = tb >= s9_start
        chord_set = chords_fmaj if in_fmaj else chords_dm
        chord = chord_set[(b // 4) % 4]
        beat_in_bar = b % 4

        # Piano warm soft chord / arpeggio
        p_notes = [chord[0], chord[2], chord[3]] if beat_in_bar == 0 else [chord[1 + (beat_in_bar % 3)], chord[4]]
        for k, freq in enumerate(p_notes):
            start_s = int((tb + k * 0.028) * sr)
            dur_s = min(int(1.85 * sr), n - start_s)
            if dur_s <= 0:
                continue
            lt = np.linspace(0, dur_s / sr, dur_s, endpoint=False)
            env = np.minimum(lt / 0.014, 1.0) * np.exp(-lt * 2.2)
            tone = (
                0.76 * np.sin(2 * np.pi * freq * lt)
                + 0.24 * np.sin(4 * np.pi * freq * lt)
                + 0.07 * np.sin(6 * np.pi * freq * lt)
            ) * env
            pan = 0.38 if k % 2 == 0 else 0.56
            l[start_s:start_s + dur_s] += tone * 0.068 * (1 - pan)
            r[start_s:start_s + dur_s] += tone * 0.068 * pan

        # Acoustic guitar warm plucked arpeggio on eighth-note subdivisions
        for sub in (0, 1):
            tg = tb + sub * (beat * 0.5)
            if tg >= duration:
                break
            g_freq = chord[1 + ((b * 2 + sub) % 4)] * (0.5 if sub == 0 and beat_in_bar in (0, 2) else 1.0)
            start_s = int(tg * sr)
            dur_s = min(int(0.85 * sr), n - start_s)
            if dur_s <= 0:
                continue
            lt = np.linspace(0, dur_s / sr, dur_s, endpoint=False)
            env = np.minimum(lt / 0.005, 1.0) * np.exp(-lt * 3.8)
            pluck = (
                0.70 * np.sin(2 * np.pi * g_freq * lt)
                + 0.25 * np.sin(4 * np.pi * g_freq * lt) * np.exp(-lt * 2.5)
                + 0.12 * np.sin(6 * np.pi * g_freq * lt) * np.exp(-lt * 5.0)
            ) * env
            pan = 0.62 if sub == 0 else 0.45
            l[start_s:start_s + dur_s] += pluck * 0.044 * (1 - pan)
            r[start_s:start_s + dur_s] += pluck * 0.044 * pan

    fi = min(n, int(0.20 * sr))
    fade = np.linspace(0, 1, fi)
    l[:fi] *= fade
    r[:fi] *= fade
    fo = min(n, int(0.015 * sr))
    taper = np.linspace(1, 0, fo)
    l[-fo:] *= taper
    r[-fo:] *= taper
    write_stereo_wav(out_wav, l, r, sr)


def synthesize_sfx_bus(out_wav: Path, duration: float, shots_timeline: dict, labels_events: list):
    """G12 & MODUL 8: Light pop on label appear, soft ding on marker circle, subtle grounded scene SFX."""
    sr = 44100
    n = int(sr * duration)
    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)

    def add_tone(t0, f1, f2, dur, amp, pan=0.5, harm=0.0):
        s0 = int(t0 * sr)
        ds = min(int(dur * sr), n - s0)
        if ds <= 0 or s0 < 0:
            return
        lt = np.linspace(0, ds / sr, ds, endpoint=False)
        fr = f1 + (f2 - f1) * (lt / (dur + 1e-6))
        sig = np.sin(2 * np.pi * fr * lt)
        if harm > 0:
            sig = sig + harm * np.sin(4 * np.pi * fr * lt)
        sig *= np.minimum(lt / 0.005, 1.0) * np.exp(-lt * (4.2 / dur))
        l[s0:s0 + ds] += sig * amp * (1 - pan)
        r[s0:s0 + ds] += sig * amp * pan

    def add_noise(t0, dur, amp, lp=0.25, pan=0.5):
        s0 = int(t0 * sr)
        ds = min(int(dur * sr), n - s0)
        if ds <= 0 or s0 < 0:
            return
        rng = np.random.default_rng(int(t0 * 1000) + 17)
        nz = rng.standard_normal(ds)
        k = max(2, int(lp * 40))
        flt = np.convolve(nz, np.ones(k) / k, mode="same")
        lt = np.linspace(0, ds / sr, ds, endpoint=False)
        env = np.minimum(lt / 0.01, 1.0) * np.exp(-lt * (4.0 / dur))
        l[s0:s0 + ds] += flt * env * amp * (1 - pan)
        r[s0:s0 + ds] += flt * env * amp * pan

    def add_ding(t0, pan=0.5):
        # Soft clear chime bell ding on marker circle
        add_tone(t0, 1174.66, 1174.66, 0.42, 0.14, pan, harm=0.18)
        add_tone(t0 + 0.03, 1760.00, 1760.00, 0.35, 0.07, pan)

    def add_pop(t0, pan=0.5):
        # Light bubble pop on topic label appear
        add_tone(t0, 420, 780, 0.06, 0.12, pan)

    # 1. Label appear soft pop (G12)
    for t_pop in labels_events:
        add_pop(t_pop, 0.5)

    # 2. Marker circle dings (S1, S4, S5, S7)
    s1_t = shots_timeline["1"]["start"]
    s3_t = shots_timeline["3"]["start"]
    s4_t = shots_timeline["4"]["start"]
    s5_t = shots_timeline["5"]["start"]
    s6_t = shots_timeline["6"]["start"]
    s7_t = shots_timeline["7"]["start"]
    s8_t = shots_timeline["8"]["start"]
    s9_t = shots_timeline["9"]["start"]

    add_ding(s1_t + 0.65, 0.5)   # S1 red circle on TARA Rp50.000
    add_ding(25.00, 0.5)         # S4 yellow circle on JANGAN PELIT TELUR! (exact beat 25.0-26.2s)
    add_ding(34.00, 0.5)         # S5 yellow circle on Rp186.000 (exact beat 34.0-35.2s)
    add_ding(54.00, 0.5)         # S7 yellow circle on KUE (exact beat 54.0-55.2s)

    # 3. Subtle grounded scene Foley (no forbidden sounds)
    add_tone(s1_t + 0.15, 620, 520, 0.05, 0.08, 0.45)        # phone notification tap
    add_noise(s3_t + 1.80, 0.55, 0.08, 0.25, 0.55)             # flour sifting rustle
    add_noise(s4_t + 0.60, 0.35, 0.09, 0.30, 0.50)             # page flip
    add_tone(s4_t + 5.10, 920, 880, 0.08, 0.08, 0.50)          # spoon / mixing bowl tap
    add_noise(s5_t + 0.35, 0.32, 0.10, 0.20, 0.50)             # paper receipt rustle
    add_noise(s6_t + 0.55, 0.25, 0.08, 0.25, 0.38)             # laptop bag placed on chair
    add_noise(s7_t + 1.20, 0.55, 0.09, 0.35, 0.50)             # marker pen writing on chart
    add_tone(s8_t + 3.20, 540, 680, 0.07, 0.08, 0.50)          # soft balloon / cake placed
    add_tone(s9_t + 0.20, 185, 130, 0.28, 0.13, 0.30)          # door opening for Ibu
    # Gentle clapping burst in S9 (hand claps, no singing)
    for ci in range(5):
        add_noise(s9_t + 1.45 + ci * 0.34, 0.06, 0.11, 0.12, 0.55)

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
        needed = rec["raw_dur"] + (1.16 if sn == 10 else 0.15)
        if needed > req_dur:
            req_dur = round(min(req_dur + 1.0, needed + 0.04), 2)

        shot_start = round(t_cursor, 3)
        shot_end = round(shot_start + req_dur, 3)
        shots_timeline[str(sn)] = {"start": shot_start, "end": shot_end}

        onset = 0.08 if sn in (1, 10) else 0.14
        speech_abs_start = shot_start + onset
        all_speech_events.append({
            "id": f"s{sn:02d}", "shot": sn,
            "mp3": rec["mp3"],
            "abs_start": speech_abs_start,
            "abs_end": round(speech_abs_start + rec["raw_dur"], 3),
        })

        # Clean word list for this shot first so multi-word orange phrase matching is exact
        swords = rec["words"]
        cleaned = [strip_punct_word(w["text"]) for w in swords]
        lowered = [c.lower() for c in cleaned]
        orange_flags = [False] * len(cleaned)
        for phrase in ORANGE_PHRASES:
            plen = len(phrase)
            for idx in range(0, len(lowered) - plen + 1):
                if lowered[idx:idx + plen] == phrase:
                    for k in range(plen):
                        orange_flags[idx + k] = True

        for i, w in enumerate(swords):
            clean_w = cleaned[i]
            if not clean_w:
                continue
            abs_w_start = speech_abs_start + w["start"]
            tampil = max(shot_start, abs_w_start - 0.080)
            if i + 1 < len(swords):
                selesai = max(tampil + 0.06, speech_abs_start + swords[i + 1]["start"] - 0.080)
            else:
                selesai = min(shot_end - 0.04, speech_abs_start + w["end"] + 0.30)

            key = lowered[i]
            if key in HL_BLUE:
                html_w = f'<span class="hl-blue">{clean_w}</span>'
                hl_tag = "Biru (#2F6BFF)"
            elif orange_flags[i]:
                html_w = f'<span class="hl-orange">{clean_w}</span>'
                hl_tag = "Oranye (#FF8A1F)"
            else:
                html_w = clean_w
                hl_tag = "-"

            captions.append({
                "idx": len(captions) + 1, "shot": sn,
                "tampil": round(tampil, 3), "selesai": round(selesai, 3),
                "ucap": round(abs_w_start, 3), "kata": clean_w,
                "html": html_w, "hl": hl_tag,
            })
        t_cursor = shot_end

    total_duration = round(t_cursor, 2)
    print(f"Computed total_duration = {total_duration:.2f}s (target MODUL 8: 80-83s!)")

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

    # Label appear timestamps synchronized with MODUL 8 + index.html
    label_times = [
        shots_timeline["1"]["start"] + 2.00,  # PATUNGAN TIDAK SAMA
        shots_timeline["2"]["start"] + 0.40,  # BAGAS KESAL
        shots_timeline["3"]["start"] + 0.60,  # TARA DI DAPUR SAMPAI LARUT
        shots_timeline["4"]["start"] + 4.00,  # PERCOBAAN PERTAMA GOSONG
        shots_timeline["5"]["start"] + 4.20,  # TARA PAKAI UANGNYA SENDIRI
        shots_timeline["6"]["start"] + 5.20,  # BAGAS SADAR
        shots_timeline["7"]["start"] + 2.50,  # BAGI ULANG SESUAI KEMAMPUAN
        shots_timeline["8"]["start"] + 2.00,  # SEMUA PUNYA PERAN
        shots_timeline["9"]["start"] + 4.20,  # RASANYA PERSIS RESEP IBU
        shots_timeline["10"]["start"] + 1.20, # ADIL BUKAN SELALU SAMA RATA
    ]

    bgm_wav = PROJ_DIR / "bgm_bed.wav"
    sfx_wav = PROJ_DIR / "sfx_bus.wav"
    sfx_mp3 = PROJ_DIR / "sfx-bus.mp3"
    make_bgm_piano_guitar_dm_to_fmaj(bgm_wav, total_duration, shots_timeline["9"]["start"])
    synthesize_sfx_bus(sfx_wav, total_duration, shots_timeline, label_times)
    subprocess.run([FFMPEG, "-y", "-i", str(sfx_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(sfx_mp3)], check=True, capture_output=True)

    duck_conds = "+".join(
        f"between(t,{max(0, e['abs_start'] - 0.12):.2f},{min(total_duration, e['abs_end'] + 0.16):.2f})"
        for e in all_speech_events
    )
    duck_expr = f"if({duck_conds}, 0.13, 0.72)"  # ~14.9 dB relative ducking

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
        "# Daftar Caption per Kata (Forced Alignment) — Uang Patungan Yang Nggak Sama\n",
        "- Metode: ElevenLabs TTS (`kpuGiOkiaFKT5KG9iFbD`, `eleven_v4`, kecepatan alami 1.0x)",
        "- Lead time: `-80 ms` sebelum kata diucapkan, bertahan hingga kata berikutnya, tanpa tanda baca (G8)",
        "- Highlight: Biru `#2F6BFF` (`Bagas`, `Ayu`, `Tara`, `Ibu`), Oranye `#FF8A1F` (`lima puluh ribu`, `tiga ratus ribu`, `seratus delapan puluh enam ribu`)\n",
        "| # | Shot | Tampil (s) | Selesai (s) | Ucap (s) | Kata | Highlight |",
        "|---|---:|---:|---:|---:|---|---|",
    ]
    for c in captions:
        md.append(f"| {c['idx']} | S{c['shot']} | {c['tampil']:.3f} | {c['selesai']:.3f} | {c['ucap']:.3f} | {c['kata']} | {c['hl']} |")
    (PROJ_DIR / "captions_aligned.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    print(f"\nFINAL DURATION: {total_duration:.2f}s | WORDS: {len(captions)} | WPS: {wps} | LUFS: {final_stats['input_i']} | TP: {final_stats['input_tp']} dBTP")


if __name__ == "__main__":
    main()
