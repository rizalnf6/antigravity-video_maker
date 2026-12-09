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

PROJ_DIR = ROOT_DIR / "projects" / "ibu-selalu-bawa-buah-setelah-marah"
AUDIO_DIR = PROJ_DIR / "audio"
FFMPEG = str(ROOT_DIR / ".venv" / "Scripts" / "ffmpeg.exe")
FFPROBE = str(ROOT_DIR / ".venv" / "Scripts" / "ffprobe.exe")

# MODUL CERITA: 78-82 detik; timeline 80 detik.
BASE_SHOTS = [
    (1,  8.00, "Setiap habis marah, Ibu mengetuk pintu dua kali. Begitu Naya buka, yang menunggu cuma sepiring apel."),
    (2,  8.00, "Sore itu, Naya pulang dan melihat Ibu membaca bukunya. Di situ dia menulis kenapa dia takut presentasi."),
    (3,  8.00, "Naya tadinya ingin cerita. Tapi begitu Ibu bilang begitu, dia cuma mengambil bukunya dan meminta Ibu keluar."),
    (4,  8.00, "Naya tetap membawa apelnya masuk. Dia tahu Ibu ingat buah kesukaannya. Tapi dia masih ingin Ibu mendengarkan."),
    (5,  8.00, "Di balik pintu, Ibu sempat menunggu. Dia sudah mau bicara, tapi begitu dengar kursi bergeser, dia malah pergi."),
    (6,  8.00, "Dulu, kalau Ibu dan nenek bertengkar, besoknya mereka bikin sarapan seperti biasa. Nggak pernah ada yang membahasnya lagi."),
    (7,  8.00, "Malam itu Ibu balik membawa dua garpu. Kali ini, Ibu mau bilang sesuatu yang biasanya dia hindari."),
    (8,  8.00, "Pintu terbuka sedikit. Ibu tidak langsung masuk. Dari lorong, dia menyebut apa yang salah, tanpa menyalahkan Naya balik."),
    (9,  8.00, "Naya belum siap cerita soal presentasinya. Untuk pertama kalinya malam itu, Ibu menerima jawaban Naya tanpa mendesak."),
    (10, 8.00, "Naya menutup bukunya, lalu menggeser satu kursi. Apelnya sudah agak cokelat. Kali ini, mereka makan bareng."),
]

# G8 Highlight rules MODUL: Biru = Naya, Ibu | Oranye = dua
HL_BLUE = {"naya", "ibu"}
HL_ORANGE = {"dua"}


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
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr); wf.writeframes(pcm.tobytes())


def make_bgm_soft_piano_68bpm(out_wav: Path, duration: float, s7_start: float):
    """68 BPM Piano lembut: tegang pelan (Am/Dm S1-S6) lalu hangat terbuka (F/C/G S7-S10)."""
    sr = 44100
    n = int(sr * duration)
    beat = 60.0 / 68.0  # 68 BPM exact!

    chords_tense = [
        (220.00, 261.63, 329.63, 440.00),  # Am
        (146.83, 220.00, 261.63, 349.23),  # Dm7
        (174.61, 220.00, 261.63, 329.63),  # Fmaj7
        (164.81, 246.94, 329.63, 392.00),  # Em
    ]
    chords_warm = [
        (174.61, 220.00, 261.63, 349.23),  # F
        (130.81, 261.63, 329.63, 392.00),  # C
        (196.00, 246.94, 293.66, 392.00),  # G
        (130.81, 261.63, 329.63, 523.25),  # C high resolve
    ]

    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)
    total_beats = int(np.ceil(duration / beat)) + 1

    for b in range(total_beats):
        tb = b * beat
        if tb >= duration:
            break
        warm = tb >= s7_start
        chord = (chords_warm if warm else chords_tense)[(b // 4) % 4]
        beat_in_bar = b % 4

        notes = [chord[0], chord[1], chord[2]] if beat_in_bar == 0 else ([chord[2], chord[3]] if beat_in_bar == 2 else [chord[1]])
        for k, freq in enumerate(notes):
            start_s = int((tb + k * 0.032) * sr)
            dur_s = min(int(2.1 * sr), n - start_s)
            if dur_s <= 0:
                continue
            lt = np.linspace(0, dur_s / sr, dur_s, endpoint=False)
            env = np.minimum(lt / 0.016, 1.0) * np.exp(-lt * 2.0)
            tone = (
                0.78 * np.sin(2 * np.pi * freq * lt)
                + 0.22 * np.sin(4 * np.pi * freq * lt)
                + 0.05 * np.sin(6 * np.pi * freq * lt)
            ) * env
            pan = 0.42 if k % 2 == 0 else 0.58
            l[start_s:start_s + dur_s] += tone * 0.068 * (1 - pan)
            r[start_s:start_s + dur_s] += tone * 0.068 * pan

    fi = min(n, int(0.35 * sr))
    fade = np.linspace(0, 1, fi)
    l[:fi] *= fade; r[:fi] *= fade
    fo = min(n, int(0.02 * sr))
    taper = np.linspace(1, 0, fo)
    l[-fo:] *= taper; r[-fo:] *= taper
    write_stereo_wav(out_wav, l, r, sr)


def synthesize_sfx_bus(out_wav: Path, duration: float, shots_timeline: dict, knock_times: dict, label_times: list):
    """Exact MODUL SFX: identical two wooden knocks in S1, S5, S8 + grounded Foley + label pop."""
    sr = 44100
    n = int(sr * duration)
    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)

    def add_tone(t0, f1, f2, dur, amp, pan=0.5):
        s0 = int(t0 * sr)
        ds = min(int(dur * sr), n - s0)
        if ds <= 0 or s0 < 0:
            return
        lt = np.linspace(0, ds / sr, ds, endpoint=False)
        fr = f1 + (f2 - f1) * (lt / (dur + 1e-6))
        sig = np.sin(2 * np.pi * fr * lt) * np.minimum(lt / 0.004, 1.0) * np.exp(-lt * (4.5 / dur))
        l[s0:s0 + ds] += sig * amp * (1 - pan)
        r[s0:s0 + ds] += sig * amp * pan

    def add_noise(t0, dur, amp, lp_k=8, pan=0.5):
        s0 = int(t0 * sr)
        ds = min(int(dur * sr), n - s0)
        if ds <= 0 or s0 < 0:
            return
        rng = np.random.default_rng(int(t0 * 1000) + 73)
        nz = rng.standard_normal(ds)
        flt = np.convolve(nz, np.ones(max(2, lp_k)) / max(2, lp_k), mode="same")
        lt = np.linspace(0, ds / sr, ds, endpoint=False)
        env = np.minimum(lt / 0.006, 1.0) * np.exp(-lt * (4.2 / dur))
        l[s0:s0 + ds] += flt * env * amp * (1 - pan)
        r[s0:s0 + ds] += flt * env * amp * pan

    def add_two_identical_knocks(t0, pan=0.6):
        """Identical two wooden door knocks (0.28s spacing) shared across S1, S5, and S8."""
        for off in (0.0, 0.28):
            add_tone(t0 + off, 255, 105, 0.095, 0.22, pan)
            add_noise(t0 + off, 0.045, 0.14, lp_k=4, pan=pan)

    for tp in label_times:
        add_tone(tp, 430, 780, 0.06, 0.11, 0.5)

    s = {int(k): v["start"] for k, v in shots_timeline.items()}

    # S1: Two identical knocks + door hinge + receding steps
    add_two_identical_knocks(knock_times["s1"], pan=0.62)
    add_tone(s[1] + 3.10, 210, 155, 0.28, 0.12, 0.62)
    add_tone(s[1] + 4.40, 140, 90, 0.08, 0.08, 0.65)
    add_tone(s[1] + 4.95, 130, 85, 0.08, 0.06, 0.68)

    # S2: Elastic strap snap + page flip
    add_tone(s[2] + 1.80, 380, 210, 0.07, 0.14, 0.55)
    add_noise(s[2] + 2.50, 0.24, 0.10, lp_k=5, pan=0.55)

    # S3: Book placed on table + chair legs scrape
    add_tone(s[3] + 1.40, 175, 95, 0.12, 0.14, 0.5)
    add_noise(s[3] + 4.10, 0.35, 0.12, lp_k=14, pan=0.4)

    # S4: Plate set on desk + small fork touching ceramic
    add_tone(s[4] + 1.20, 1850, 1650, 0.08, 0.09, 0.45)
    add_tone(s[4] + 3.40, 2320, 2180, 0.08, 0.09, 0.45)

    # S5: EXACT same two knocks + muffled chair scrape from behind door
    add_two_identical_knocks(knock_times["s5"], pan=0.45)
    add_noise(s[5] + 4.30, 0.36, 0.11, lp_k=16, pan=0.42)

    # S6: Faucet water drops + cutting board slide
    for wi in range(4):
        add_tone(s[6] + 1.50 + wi * 0.45, 1180, 1680, 0.04, 0.09, 0.55)
    add_noise(s[6] + 0.85, 0.32, 0.10, lp_k=12, pan=0.45)

    # S7: Drawer shut + two small forks clink softly
    add_tone(s[7] + 1.35, 150, 82, 0.16, 0.16, 0.5)
    add_tone(s[7] + 2.30, 2400, 2260, 0.08, 0.08, 0.5)
    add_tone(s[7] + 2.42, 2480, 2310, 0.07, 0.07, 0.5)

    # S8: Two knocks + gentle door hinge
    add_two_identical_knocks(knock_times["s8"], pan=0.55)
    add_tone(s[8] + 2.15, 220, 170, 0.28, 0.10, 0.48)

    # S9: Gentle door widen + subtle fan hum
    add_tone(s[9] + 1.65, 200, 165, 0.24, 0.09, 0.48)

    # S10: Chair slide + two forks touching ceramic plate
    add_noise(s[10] + 1.60, 0.40, 0.13, lp_k=14, pan=0.55)
    add_tone(s[10] + 4.20, 2280, 2140, 0.08, 0.08, 0.48)
    add_tone(s[10] + 4.45, 2360, 2200, 0.08, 0.08, 0.52)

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

    # First check durations & adjust tightly within 78-82s while reserving >=1.0s hold in S10 & clear apology beat in S8!
    shots_timeline = {}
    t_cursor = 0.0
    captions = []
    all_speech_events = []

    for rec in seg_records:
        sn = rec["shot"]
        req_dur = round(max(6.8, rec["raw_dur"] + (1.16 if sn == 10 else 0.16)), 2)
        if sn == 2:
            # S2 M (min 3.8s) + I (exact 4.0s) >= raw_dur + 0.16
            req_dur = round(max(req_dur, 8.05), 2)
        if sn == 8:
            # S8 leaves brief space for two knocks & clear apology pause
            req_dur = round(max(req_dur, rec["raw_dur"] + 0.35), 2)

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

        swords = rec["words"]
        for i, w in enumerate(swords):
            clean_w = strip_punct_word(w["text"])
            if not clean_w:
                continue
            abs_w_start = speech_abs_start + w["start"]
            tampil = max(shot_start, abs_w_start - 0.080)
            if i + 1 < len(swords):
                selesai = max(tampil + 0.06, speech_abs_start + swords[i + 1]["start"] - 0.080)
            else:
                selesai = min(shot_end - 0.04, speech_abs_start + w["end"] + 0.30)

            key = clean_w.lower()
            if key in HL_BLUE:
                html_w = f'<span class="hl-blue">{clean_w}</span>'
                hl_tag = "Biru (#2F6BFF)"
            elif key in HL_ORANGE:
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
    print(f"Computed total_duration = {total_duration:.2f}s (target MODUL: 78-82s!)")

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

    label_times = [shots_timeline["2"]["start"] + 0.35]  # TADI SORE in S2 M segment
    knock_times = {
        "s1": shots_timeline["1"]["start"] + 1.80,
        "s5": shots_timeline["5"]["start"] + 1.80,
        "s8": shots_timeline["8"]["start"] + 0.45,
    }

    bgm_wav = PROJ_DIR / "bgm_bed.wav"
    sfx_wav = PROJ_DIR / "sfx_bus.wav"
    sfx_mp3 = PROJ_DIR / "sfx-bus.mp3"
    make_bgm_soft_piano_68bpm(bgm_wav, total_duration, shots_timeline["7"]["start"])
    synthesize_sfx_bus(sfx_wav, total_duration, shots_timeline, knock_times, label_times)
    subprocess.run([FFMPEG, "-y", "-i", str(sfx_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(sfx_mp3)], check=True, capture_output=True)

    # Lower BGM during door knocks (-26 dB) and S8/S9 apology + pause, plus >=14 dB ducking under narration
    nar_conds = "+".join(
        f"between(t,{max(0, e['abs_start'] - 0.12):.2f},{min(total_duration, e['abs_end'] + 0.16):.2f})"
        for e in all_speech_events
    )
    knock_conds = "+".join([
        f"between(t,{kt - 0.12:.2f},{kt + 0.65:.2f})" for kt in knock_times.values()
    ] + [f"between(t,{shots_timeline['8']['start']:.2f},{shots_timeline['9']['start'] + 2.2:.2f})"])
    duck_expr = f"if({knock_conds}, 0.05, if({nar_conds}, 0.13, 0.72))"

    premix = PROJ_DIR / "premix_tmp.wav"
    subprocess.run([
        FFMPEG, "-y", "-i", str(vo_full), "-i", str(bgm_wav), "-i", str(sfx_wav),
        "-filter_complex",
        f"[0:a]volume=1.55[vo];[1:a]volume='{duck_expr}':eval=frame[bgm];[2:a]volume=0.88[sfx];"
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
            f"alimiter=limit=0.84:attack=2:release=40,"
            f"loudnorm=I=-14.0:TP=-1.4:LRA=7:"
            f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
            f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}:linear=false:print_format=json"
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
        "knock_times": knock_times,
        "segments": [{"id": e["id"], "shot": e["shot"], "start": e["abs_start"], "end": e["abs_end"]} for e in all_speech_events],
        "captions": captions,
    }, ensure_ascii=False, indent=2), encoding="utf-8")

    md = [
        "# Daftar Caption per Kata (Forced Alignment) — Ibu Selalu Bawa Buah Setelah Marah\n",
        "- Metode: ElevenLabs TTS (`kpuGiOkiaFKT5KG9iFbD`, `eleven_v4`, kecepatan alami 1.0x)",
        "- Lead time: `-80 ms` sebelum kata diucapkan, bertahan hingga kata berikutnya, tanpa tanda baca (G8)",
        "- Highlight: Biru `#2F6BFF` (`Naya`, `Ibu`), Oranye `#FF8A1F` (`dua`)\n",
        "| # | Shot | Tampil (s) | Selesai (s) | Ucap (s) | Kata | Highlight |",
        "|---|---:|---:|---:|---:|---|---|",
    ]
    for c in captions:
        md.append(f"| {c['idx']} | S{c['shot']} | {c['tampil']:.3f} | {c['selesai']:.3f} | {c['ucap']:.3f} | {c['kata']} | {c['hl']} |")
    (PROJ_DIR / "captions_aligned.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    print(f"\nFINAL DURATION: {total_duration:.2f}s | WORDS: {len(captions)} | WPS: {wps} | LUFS: {final_stats['input_i']} | TP: {final_stats['input_tp']} dBTP")


if __name__ == "__main__":
    main()
