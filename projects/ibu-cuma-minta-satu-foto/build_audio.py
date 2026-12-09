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

PROJ_DIR = ROOT_DIR / "projects" / "ibu-cuma-minta-satu-foto"
AUDIO_DIR = PROJ_DIR / "audio"
FFMPEG = str(ROOT_DIR / ".venv" / "Scripts" / "ffmpeg.exe")
FFPROBE = str(ROOT_DIR / ".venv" / "Scripts" / "ffprobe.exe")

# Target total: 70.00 - 74.00s! S5 split cleanly to encode 1.0s silent tension beat before laughter!
BASE_SHOTS = [
    (1,  5.00, ["Acara keluarga, Ibu cuma minta satu hal. Satu foto yang bagus."]),
    (2,  7.80, ["Percobaan pertama, semua siap. Kecuali Ayah, yang matanya terpejam."]),
    (3,  7.80, ["Percobaan kedua, si bungsu kabur. Katanya, kuenya memanggil."]),
    (4,  9.80, ["Percobaan ketiga, tripod miring. Semua refleks menahan. Posisi mereka, jauh dari kata rapi."]),
    (5,  8.40, ["Mereka melihat hasilnya. Semua berantakan.", "Lalu seisi ruangan pecah tertawa."]),
    (6,  9.00, ["Anehnya, cuma di foto itu mereka tertawa beneran. Bukan tersenyum. Tertawa."]),
    (7,  9.60, ["Seminggu kemudian, Ibu pergi ke tempat cetak foto. Yang dicetak, bukan percobaan pertama. Bukan yang kedua. Tapi yang ketiga."]),
    (8,  8.80, ["Fotonya dibingkai dan digantung di ruang tamu. Ayah protes, tapi semua tahu, itulah foto terbaik mereka."]),
    (9,  5.80, ["Foto terbaik bukan yang rapi. Tapi yang bikin kita ingat tertawanya."]),
]

# G8 Highlight rules from MODUL 7: biru = Ibu, Nenek, Rafa | oranye = satu, tiga, sepuluh
HL_BLUE = {"ibu", "nenek", "rafa"}
HL_ORANGE = {"satu", "tiga", "sepuluh"}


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


def make_bgm_ukulele_pizzicato_cmaj(out_wav: Path, duration: float, pause_win: tuple[float, float]):
    """108 BPM upbeat cheerful ukulele + pizzicato strings in C major (drops out briefly during S5 1.0s comedy beat!)."""
    sr = 44100
    n = int(sr * duration)
    beat = 60.0 / 108.0  # 108 BPM!

    # Bright C major comedy progression: C -> G -> Am -> F
    chords = [
        (261.63, 329.63, 392.00, 523.25),  # C
        (196.00, 293.66, 392.00, 493.88),  # G
        (220.00, 261.63, 329.63, 440.00),  # Am
        (174.61, 261.63, 349.23, 440.00),  # F
    ]

    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)
    total_beats = int(np.ceil(duration / beat)) + 1

    for b in range(total_beats):
        tb = b * beat
        if tb >= duration:
            break
        # Respect the 1.0s comedy silence gap in S5!
        if pause_win[0] <= tb <= pause_win[1]:
            continue
        chord = chords[(b // 4) % 4]
        beat_in_bar = b % 4

        for sub, amp_scale in [(0.0, 1.0), (0.5, 0.65)]:
            st = tb + sub * beat
            if pause_win[0] <= st <= pause_win[1]:
                continue
            for k, freq in enumerate(chord):
                s0 = int((st + k * 0.011) * sr)
                ds = min(int(0.35 * sr), n - s0)
                if ds <= 0 or s0 < 0:
                    continue
                lt = np.linspace(0, ds / sr, ds, endpoint=False)
                env = np.minimum(lt / 0.005, 1.0) * np.exp(-lt * 8.8)
                uke = (np.sin(2 * np.pi * freq * lt) + 0.42 * np.sin(4 * np.pi * freq * lt)) * env
                pan = 0.35 + k * 0.1
                l[s0:s0 + ds] += uke * 0.048 * amp_scale * (1 - pan)
                r[s0:s0 + ds] += uke * 0.048 * amp_scale * pan

        piz_f = (chord[0] if beat_in_bar in (0, 2) else chord[2]) * 0.5
        s0 = int(tb * sr)
        ds = min(int(0.22 * sr), n - s0)
        if ds > 0:
            lt = np.linspace(0, ds / sr, ds, endpoint=False)
            env = np.minimum(lt / 0.004, 1.0) * np.exp(-lt * 13.5)
            piz = (np.sin(2 * np.pi * piz_f * lt) + 0.24 * np.sin(4 * np.pi * piz_f * lt)) * env
            l[s0:s0 + ds] += piz * 0.072 * 0.5
            r[s0:s0 + ds] += piz * 0.072 * 0.5

    fi = min(n, int(0.20 * sr))
    fade = np.linspace(0, 1, fi)
    l[:fi] *= fade; r[:fi] *= fade
    fo = min(n, int(0.012 * sr))
    taper = np.linspace(1, 0, fo)
    l[-fo:] *= taper; r[-fo:] *= taper
    write_stereo_wav(out_wav, l, r, sr)


def synthesize_sfx_bus(out_wav: Path, duration: float, shot_starts: dict[int, float], s5_laugh_t: float):
    """Comedy SFX: shutter cekrek (S2/S3/S4), boing (tripod S4), whoosh (S2/S3), countdown beeps, comic laugh burst S5, marker circle S6, print bell S7."""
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

    def add_boing(t0, base_f=220.0, dur=0.45, amp=0.20):
        s0 = int(t0 * sr)
        ds = min(int(dur * sr), n - s0)
        if ds <= 0 or s0 < 0:
            return
        lt = np.linspace(0, ds / sr, ds, endpoint=False)
        fm = base_f + 90.0 * np.sin(2 * np.pi * 14.0 * lt) + 140.0 * lt
        sig = np.sin(2 * np.pi * fm * lt) * np.minimum(lt / 0.008, 1.0) * np.exp(-lt * 5.2)
        l[s0:s0 + ds] += sig * amp * 0.5
        r[s0:s0 + ds] += sig * amp * 0.5

    def add_noise(t0, dur, amp, lp=0.18, pan=0.5):
        s0 = int(t0 * sr)
        ds = min(int(dur * sr), n - s0)
        if ds <= 0 or s0 < 0:
            return
        rng = np.random.default_rng(int(t0 * 1000) + 55)
        nz = rng.standard_normal(ds)
        flt = np.convolve(nz, np.ones(max(2, int(lp * 40))) / max(2, int(lp * 40)), mode="same")
        lt = np.linspace(0, ds / sr, ds, endpoint=False)
        env = np.minimum(lt / 0.006, 1.0) * np.exp(-lt * (4.5 / dur))
        l[s0:s0 + ds] += flt * env * amp * (1 - pan)
        r[s0:s0 + ds] += flt * env * amp * pan

    def add_cekrek(t0):
        # Classic dual-click mechanical shutter ("cekrek!")
        add_noise(t0, 0.045, 0.28, 0.05, 0.5)
        add_tone(t0, 2100, 1200, 0.04, 0.16, 0.5)
        add_noise(t0 + 0.065, 0.045, 0.24, 0.05, 0.5)
        add_tone(t0 + 0.065, 1800, 950, 0.04, 0.14, 0.5)

    # S2: timer beep, Ibu whoosh dash, cekrek shutter!
    add_tone(shot_starts[2] + 0.30, 880, 880, 0.09, 0.14, 0.5)
    add_noise(shot_starts[2] + 1.40, 0.26, 0.18, 0.12, 0.45)
    add_cekrek(shot_starts[2] + 2.40)
    # S3: Rafa sneak whoosh + cekrek!
    add_noise(shot_starts[3] + 1.10, 0.24, 0.16, 0.12, 0.65)
    add_cekrek(shot_starts[3] + 2.40)
    # S4: comical tripod wobble BOING + 3-2-1 beeps + cekrek!
    add_boing(shot_starts[4] + 0.45, 210.0, 0.48, 0.22)
    for bdt in [5.4, 6.2, 7.0]:
        add_tone(shot_starts[4] + bdt, 920, 920, 0.08, 0.14, 0.5)
    add_cekrek(shot_starts[4] + 7.80)
    # S5: bright comedic burst/chime right when laughter breaks after 1.0s silence!
    add_tone(s5_laugh_t - 0.05, 523, 1046, 0.18, 0.18, 0.5)
    for k in range(4):
        add_noise(s5_laugh_t + k * 0.22, 0.12, 0.13, 0.12, 0.35 + k * 0.1)
    # S6: yellow marker circling faces (43.0-44.5s)
    add_noise(43.0, 1.10, 0.11, 0.10, 0.5)
    # S7: photo lab printer bell ding!
    add_tone(shot_starts[7] + 2.50, 1568, 1568, 0.22, 0.15, 0.5)
    # S8: soft wall frame hang tap
    add_tone(shot_starts[8] + 1.20, 180, 95, 0.14, 0.16, 0.5)

    write_stereo_wav(out_wav, l, r, sr)


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    seg_records = []
    for shot_num, base_dur, lines in BASE_SHOTS:
        chunks = []
        for ci, text in enumerate(lines):
            suffix = "" if len(lines) == 1 else f"_{ci}"
            mp3_path = AUDIO_DIR / f"s{shot_num:02d}{suffix}.mp3"
            json_path = AUDIO_DIR / f"s{shot_num:02d}{suffix}.json"
            if mp3_path.exists() and json_path.exists():
                align = json.loads(json_path.read_text(encoding="utf-8"))
            else:
                align = synthesize_with_timestamps(text, str(mp3_path), voice_id=NARA_VOICE_ID)
                json_path.write_text(json.dumps(align, ensure_ascii=False, indent=2), encoding="utf-8")
            raw_dur = ffprobe_dur(mp3_path)
            words = extract_words(align)
            chunks.append({"mp3": mp3_path, "raw_dur": raw_dur, "words": words, "text": text})
        tot_tts = sum(c["raw_dur"] for c in chunks) + (1.05 if len(chunks) > 1 else 0.0)
        print(f"Shot {shot_num:02d}: base={base_dur:.2f}s | tts={tot_tts:.2f}s | chunks={len(chunks)}")
        seg_records.append({"shot": shot_num, "base_dur": base_dur, "chunks": chunks, "tot_tts": tot_tts})

    shots_timeline = {}
    t_cursor = 0.0
    captions = []
    all_speech_events = []
    s5_pause_win = (0.0, 0.0)
    s5_laugh_t = 36.0

    for rec in seg_records:
        sn = rec["shot"]
        req_dur = rec["base_dur"]
        needed = rec["tot_tts"] + (1.05 if sn == 9 else 0.22)
        if needed > req_dur:
            req_dur = round(min(req_dur + 0.6, max(req_dur, needed + 0.02)), 2)

        shot_start = round(t_cursor, 3)
        shot_end = round(shot_start + req_dur, 3)
        shots_timeline[str(sn)] = {"start": shot_start, "end": shot_end}

        onset = 0.06 if sn in (1, 9) else 0.12
        chunk_cursor = shot_start + onset

        for ci, ch in enumerate(rec["chunks"]):
            abs_start = round(chunk_cursor, 3)
            abs_end = round(abs_start + ch["raw_dur"], 3)
            all_speech_events.append({
                "id": f"s{sn:02d}_{ci}", "shot": sn,
                "mp3": ch["mp3"], "abs_start": abs_start, "abs_end": abs_end,
            })
            if sn == 5 and ci == 0:
                # 1.0s quiet pause right after "Semua berantakan."!
                s5_pause_win = (abs_end, round(abs_end + 1.05, 3))
                s5_laugh_t = s5_pause_win[1]

            swords = ch["words"]
            for i, w in enumerate(swords):
                abs_w_start = abs_start + w["start"]
                tampil = max(shot_start, abs_w_start - 0.080)
                if i + 1 < len(swords):
                    selesai = max(tampil + 0.06, abs_start + swords[i + 1]["start"] - 0.080)
                else:
                    end_cap = s5_pause_win[0] if (sn == 5 and ci == 0) else (shot_end - 0.04)
                    selesai = min(end_cap, abs_start + w["end"] + 0.30)

                html_w, clean_w, hl_tag = format_caption_html(w["text"])
                if not clean_w:
                    continue
                captions.append({
                    "idx": len(captions) + 1, "shot": sn,
                    "tampil": round(tampil, 3), "selesai": round(selesai, 3),
                    "ucap": round(abs_w_start, 3), "kata": clean_w,
                    "html": html_w, "hl": hl_tag,
                })
            chunk_cursor = abs_end + (1.05 if sn == 5 and ci == 0 else 0.0)
        t_cursor = shot_end

    total_duration = round(t_cursor, 2)
    print(f"Computed total_duration = {total_duration:.2f}s (target 70-74s!) | S5 quiet = {s5_pause_win}")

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
    make_bgm_ukulele_pizzicato_cmaj(bgm_wav, total_duration, s5_pause_win)
    shot_starts = {int(k): v["start"] for k, v in shots_timeline.items()}
    synthesize_sfx_bus(sfx_wav, total_duration, shot_starts, s5_laugh_t)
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
        "s5_pause": list(s5_pause_win),
        "shots": shots_timeline,
        "segments": [{"id": e["id"], "shot": e["shot"], "start": e["abs_start"], "end": e["abs_end"]} for e in all_speech_events],
        "captions": captions,
    }, ensure_ascii=False, indent=2), encoding="utf-8")

    md = [
        "# Daftar Caption per Kata (Forced Alignment) — Ibu Cuma Minta Satu Foto\n",
        "- Metode: ElevenLabs TTS (`kpuGiOkiaFKT5KG9iFbD`, `eleven_v4`, kecepatan alami 1.0x)",
        "- Lead time: `-80 ms` sebelum kata diucapkan, bertahan hingga kata berikutnya, tanpa tanda baca (G8)",
        "- Highlight: Biru `#2F6BFF` (`Ibu`, `Nenek`, `Rafa`), Oranye `#FF8A1F` (`satu`, `tiga`, `sepuluh`)\n",
        "| # | Shot | Tampil (s) | Selesai (s) | Ucap (s) | Kata | Highlight |",
        "|---|---:|---:|---:|---:|---|---|",
    ]
    for c in captions:
        md.append(f"| {c['idx']} | S{c['shot']} | {c['tampil']:.3f} | {c['selesai']:.3f} | {c['ucap']:.3f} | {c['kata']} | {c['hl']} |")
    (PROJ_DIR / "captions_aligned.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    print(f"\nFINAL DURATION: {total_duration:.2f}s | WORDS: {len(captions)} | WPS: {wps} | LUFS: {final_stats['input_i']} | TP: {final_stats['input_tp']} dBTP")


if __name__ == "__main__":
    main()
