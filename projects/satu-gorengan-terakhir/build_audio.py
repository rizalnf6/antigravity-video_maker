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

PROJ_DIR = ROOT_DIR / "projects" / "satu-gorengan-terakhir"
AUDIO_DIR = PROJ_DIR / "audio"
FFMPEG = str(ROOT_DIR / ".venv" / "Scripts" / "ffmpeg.exe")
FFPROBE = str(ROOT_DIR / ".venv" / "Scripts" / "ffprobe.exe")

# Sum = 72.50s (strictly inside 70-74s!), S9 1.0s calm final hold included!
BASE_SHOTS = [
    (1, 5.20, "Hujan deras, gorengan habis. Tinggal satu bakwan, dan empat perut."),
    (2, 7.60, "Ayah bilang sudah kenyang. Ibu bilang lagi diet. Kakak bilang tadi jajan."),
    (3, 7.50, "Piring itu berputar dari tangan ke tangan. Tidak ada yang berani mengambil."),
    (4, 9.00, "Sampai si bungsu mengambil sendok. Bakwan terakhir itu dia bagi jadi empat. Rata. Semua kebagian."),
    (5, 8.80, "Satu per satu mengambil potongannya. Pura-pura kenyang, ternyata gampang runtuh."),
    (6, 9.00, "Tiba-tiba, tirai manik dapur bergoyang. Nenek keluar. Membawa satu baskom penuh bakwan hangat."),
    (7, 9.60, "Katanya, dari dapur dia sudah mendengar. Perut empat orang, bunyinya kompak."),
    (8, 8.00, "Di rumah ini, bakwan boleh habis. Tapi tidak ada yang tertinggal."),
    (9, 7.30, "Berbagi bukan soal banyaknya. Tapi soal siapa yang berani memulai."),
]

# G8 Highlight rules from MODUL 4: biru = Arka, Nenek | oranye = empat, satu
HL_BLUE = {"arka", "nenek"}
HL_ORANGE = {"empat", "satu"}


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


def make_bgm_ukulele_pizzicato_gmaj(out_wav: Path, duration: float):
    """104 BPM light cheerful ukulele + pizzicato strings in G major (hard cut at exact duration)."""
    sr = 44100
    n = int(sr * duration)
    beat = 60.0 / 104.0  # 104 BPM!

    # Bright G major comic-warm progression: G -> Em -> C -> D
    chords = [
        (392.00, 493.88, 587.33, 783.99),  # G
        (329.63, 392.00, 493.88, 659.25),  # Em
        (261.63, 329.63, 392.00, 523.25),  # C
        (293.66, 369.99, 440.00, 587.33),  # D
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

        # Ukulele bright bouncy strums (down on beat, crisp up-chop on offbeat)
        for sub, amp_scale in [(0.0, 1.0), (0.5, 0.65)]:
            st = tb + sub * beat
            for k, freq in enumerate(chord):
                s0 = int((st + k * 0.012) * sr)
                ds = min(int(0.38 * sr), n - s0)
                if ds <= 0 or s0 < 0:
                    continue
                lt = np.linspace(0, ds / sr, ds, endpoint=False)
                env = np.minimum(lt / 0.005, 1.0) * np.exp(-lt * 8.5)
                uke = (np.sin(2 * np.pi * freq * lt) + 0.42 * np.sin(4 * np.pi * freq * lt)) * env
                pan = 0.35 + k * 0.1
                l[s0:s0 + ds] += uke * 0.048 * amp_scale * (1 - pan)
                r[s0:s0 + ds] += uke * 0.048 * amp_scale * pan

        # Playful pizzicato bass bounce on beats 0 & 2, fifth on 1 & 3
        piz_f = (chord[0] if beat_in_bar in (0, 2) else chord[2]) * 0.5
        s0 = int(tb * sr)
        ds = min(int(0.24 * sr), n - s0)
        if ds > 0:
            lt = np.linspace(0, ds / sr, ds, endpoint=False)
            env = np.minimum(lt / 0.004, 1.0) * np.exp(-lt * 13.0)
            piz = (np.sin(2 * np.pi * piz_f * lt) + 0.25 * np.sin(4 * np.pi * piz_f * lt)) * env
            l[s0:s0 + ds] += piz * 0.075 * 0.5
            r[s0:s0 + ds] += piz * 0.075 * 0.5

    fi = min(n, int(0.20 * sr))
    fade = np.linspace(0, 1, fi)
    l[:fi] *= fade; r[:fi] *= fade
    fo = min(n, int(0.012 * sr))
    taper = np.linspace(1, 0, fo)
    l[-fo:] *= taper; r[-fo:] *= taper
    write_stereo_wav(out_wav, l, r, sr)


def synthesize_sfx_bus(out_wav: Path, duration: float, shot_starts: dict[int, float]):
    """Comedy-warm SFX: stomach growl S2, 3x plate spin whoosh S3, spoon slice S4, sizzling wok + beads S6, pop laughs S7."""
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
        sig = np.sin(2 * np.pi * fr * lt) * np.minimum(lt / 0.006, 1.0) * np.exp(-lt * (4.0 / dur))
        l[s0:s0 + ds] += sig * amp * (1 - pan)
        r[s0:s0 + ds] += sig * amp * pan

    def add_noise(t0, dur, amp, lp=0.18, pan=0.5):
        s0 = int(t0 * sr)
        ds = min(int(dur * sr), n - s0)
        if ds <= 0 or s0 < 0:
            return
        rng = np.random.default_rng(int(t0 * 1000) + 41)
        nz = rng.standard_normal(ds)
        flt = np.convolve(nz, np.ones(max(2, int(lp * 40))) / max(2, int(lp * 40)), mode="same")
        lt = np.linspace(0, ds / sr, ds, endpoint=False)
        env = np.minimum(lt / 0.01, 1.0) * np.exp(-lt * (4.0 / dur))
        l[s0:s0 + ds] += flt * env * amp * (1 - pan)
        r[s0:s0 + ds] += flt * env * amp * pan

    # S2: comic stomach growl!
    add_tone(shot_starts[2] + 2.4, 95, 62, 0.55, 0.22, 0.45)
    # S3: 3x plate whooshes as it rotates around table!
    for wdt, pan in [(1.2, 0.3), (2.8, 0.7), (4.4, 0.5)]:
        add_noise(shot_starts[3] + wdt, 0.28, 0.16, 0.15, pan)
    # S4: crisp spoon slicing bakwan twice (cross-cut!)
    for sdt in [4.2, 4.75]:
        add_tone(shot_starts[4] + sdt, 1200, 680, 0.12, 0.15, 0.5)
    # S6: sizzling pan (desis wajan) + whip-pan whoosh + beaded curtain rattle!
    add_noise(shot_starts[6] + 0.20, 1.40, 0.16, 0.08, 0.65)
    add_noise(shot_starts[6] + 1.80, 0.25, 0.20, 0.12, 0.5)
    for bdt in [2.2, 2.35, 2.5]:
        add_tone(shot_starts[6] + bdt, 1450, 1850, 0.07, 0.12, 0.55)
    # S7: soft basin thud on wooden table
    add_tone(shot_starts[7] + 0.5, 160, 85, 0.18, 0.18, 0.5)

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
        needed = rec["raw_dur"] + 0.24
        if needed > req_dur:
            req_dur = round(min(req_dur + 1.0, max(req_dur, needed + 0.05)), 2)

        shot_start = round(t_cursor, 3)
        shot_end = round(shot_start + req_dur, 3)
        shots_timeline[str(sn)] = {"start": shot_start, "end": shot_end}

        onset = 0.08 if sn in (1, 9) else 0.14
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
    print(f"Computed total_duration = {total_duration:.2f}s (target 70-74s!)")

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
    make_bgm_ukulele_pizzicato_gmaj(bgm_wav, total_duration)
    shot_starts = {int(k): v["start"] for k, v in shots_timeline.items()}
    synthesize_sfx_bus(sfx_wav, total_duration, shot_starts)
    subprocess.run([FFMPEG, "-y", "-i", str(sfx_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(sfx_mp3)], check=True, capture_output=True)

    duck_conds = "+".join(
        f"between(t,{max(0, e['abs_start'] - 0.12):.2f},{min(total_duration, e['abs_end'] + 0.16):.2f})"
        for e in all_speech_events
    )
    duck_expr = f"if({duck_conds}, 0.13, 0.72)"  # ~14.9 dB relative ducking!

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
        "# Daftar Caption per Kata (Forced Alignment) — Satu Gorengan Terakhir\n",
        "- Metode: ElevenLabs TTS (`kpuGiOkiaFKT5KG9iFbD`, `eleven_v4`, kecepatan alami 1.0x)",
        "- Lead time: `-80 ms` sebelum kata diucapkan, bertahan hingga kata berikutnya, tanpa tanda baca (G8)",
        "- Highlight: Biru `#2F6BFF` (`Arka`, `Nenek`), Oranye `#FF8A1F` (`empat`, `satu`)\n",
        "| # | Shot | Tampil (s) | Selesai (s) | Ucap (s) | Kata | Highlight |",
        "|---|---:|---:|---:|---:|---|---|",
    ]
    for c in captions:
        md.append(f"| {c['idx']} | S{c['shot']} | {c['tampil']:.3f} | {c['selesai']:.3f} | {c['ucap']:.3f} | {c['kata']} | {c['hl']} |")
    (PROJ_DIR / "captions_aligned.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    print(f"\nFINAL DURATION: {total_duration:.2f}s | WORDS: {len(captions)} | WPS: {wps} | LUFS: {final_stats['input_i']} | TP: {final_stats['input_tp']} dBTP")


if __name__ == "__main__":
    main()
