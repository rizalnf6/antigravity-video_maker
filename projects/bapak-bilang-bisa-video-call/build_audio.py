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

PROJ_DIR = ROOT_DIR / "projects" / "bapak-bilang-bisa-video-call"
AUDIO_DIR = PROJ_DIR / "audio"
FFMPEG = str(ROOT_DIR / ".venv" / "Scripts" / "ffmpeg.exe")
FFPROBE = str(ROOT_DIR / ".venv" / "Scripts" / "ffprobe.exe")

# Target shot durations adjusted <= +/-1.0s from MODUL 2 base (sum = 78.25s, strictly inside 76-80s!)
# Zero audio speed-up/trim: Nara 1.0x natural voice fits every shot cleanly + 1.04s final hold in S10!
BASE_SHOTS = [
    (1,  5.65, "Sudah tiga kali video call. Yang kelihatan cuma plafon, dan dahi Bapak."),
    (2,  7.00, "Dari hidung, sampai separuh kacamata. Rani tertawa, tapi diam-diam kangen."),
    (3,  7.80, "Setelah telepon ditutup, Bapak menatap foto anaknya. Malam itu, dia bertekad bisa."),
    (4,  9.70, "Teko jatuh. Koran miring. Akhirnya, kaleng biskuit. Bapak mencatat semuanya, satu per satu."),
    (5,  9.60, "Dia juga menyiapkan dua gelas teh. Satu untuknya, satu untuk kursi kosong. Biar terasa seperti duduk bareng anaknya."),
    (6,  7.00, "Sore itu, panggilan masuk. Rani sudah siap menertawakan plafon lagi."),
    (7,  9.50, "Tapi kali ini, wajah Bapak utuh. Lengkap dengan peci, dan dua gelas teh yang masih mengepul."),
    (8,  9.00, "Rani mengangkat mugnya. Mereka minum teh bersama, di dua kota, dalam satu layar."),
    (9,  7.00, "Orang tua kita sedang belajar. Pelan-pelan, demi bisa melihat wajah kita."),
    (10, 6.00, "Telepon mereka malam ini. Sabar saja, kalau kameranya masih menghadap plafon."),
]

# G8 Highlight rules from MODUL 2: biru = Rani, Bapak | oranye = tiga, dua, tujuh
HL_BLUE = {"rani", "bapak"}
HL_ORANGE = {"tiga", "dua", "tujuh"}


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


def make_bgm_guitar_marimba_gmaj(out_wav: Path, duration: float):
    """84 BPM warm acoustic guitar + gentle marimba in G major (hard cut at exact duration)."""
    sr = 44100
    n = int(sr * duration)
    t = np.linspace(0, duration, n, endpoint=False)
    beat = 60.0 / 84.0  # 84 BPM!
    bar_dur = beat * 4.0

    # G major warm progression: G -> D -> Em -> C
    chords = [
        (196.00, 293.66, 392.00, 493.88),  # G3 D4 G4 B4
        (146.83, 293.66, 369.99, 440.00),  # D3 D4 F#4 A4
        (164.81, 329.63, 392.00, 493.88),  # E3 E4 G4 B4
        (130.81, 261.63, 329.63, 392.00),  # C3 C4 E4 G4
    ]

    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)
    total_beats = int(np.ceil(duration / beat)) + 1

    for b in range(total_beats):
        tb = b * beat
        if tb >= duration:
            break
        chord = chords[(b // 4) % len(chords)]
        beat_in_bar = b % 4

        # Warm acoustic guitar root pluck on beats 0 & 2, soft strums on 1 & 3
        notes_idx = [0, 1, 2] if beat_in_bar in (0, 2) else [1, 2, 3]
        for k, ni in enumerate(notes_idx):
            freq = chord[ni]
            start_s = int((tb + k * 0.024) * sr)
            dur_s = min(int(1.45 * sr), n - start_s)
            if dur_s <= 0:
                continue
            lt = np.linspace(0, dur_s / sr, dur_s, endpoint=False)
            env = np.minimum(lt / 0.014, 1.0) * np.exp(-lt * 2.5)
            tone = (np.sin(2 * np.pi * freq * lt) + 0.34 * np.sin(4 * np.pi * freq * lt) + 0.10 * np.sin(6 * np.pi * freq * lt)) * env
            pan = 0.38 if ni % 2 == 0 else 0.62
            l[start_s:start_s + dur_s] += tone * 0.072 * (1 - pan)
            r[start_s:start_s + dur_s] += tone * 0.072 * pan

        # Gentle marimba eighth-note sparkles on G pentatonic / G major
        for sub, note_pick in [(0.0, chord[3]), (0.5, chord[2])]:
            mt = tb + sub * beat
            start_s = int(mt * sr)
            dur_s = min(int(0.45 * sr), n - start_s)
            if dur_s <= 0:
                continue
            lt = np.linspace(0, dur_s / sr, dur_s, endpoint=False)
            env = np.minimum(lt / 0.005, 1.0) * np.exp(-lt * 7.5)
            marimba = (np.sin(2 * np.pi * note_pick * lt) + 0.18 * np.sin(8 * np.pi * note_pick * lt) * np.exp(-lt * 18.0)) * env
            pan = 0.64 if sub == 0.0 else 0.36
            l[start_s:start_s + dur_s] += marimba * 0.055 * (1 - pan)
            r[start_s:start_s + dur_s] += marimba * 0.055 * pan

    # Subtle fade-in first 0.25s; exact hard cut at end!
    fi = min(n, int(0.25 * sr))
    fade = np.linspace(0, 1, fi)
    l[:fi] *= fade; r[:fi] *= fade
    # Tiny 12ms anti-click taper at absolute end frame
    fo = min(n, int(0.012 * sr))
    taper = np.linspace(1, 0, fo)
    l[-fo:] *= taper; r[-fo:] *= taper
    write_stereo_wav(out_wav, l, r, sr)


def synthesize_sfx_bus(out_wav: Path, duration: float, shot_starts: dict[int, float]):
    """Grounded tactile SFX synced to Modul 2 beats (dial beep, tap, click, clatter, pour, slide, ringtone)."""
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
        sig = np.sin(2 * np.pi * fr * lt) * np.minimum(lt / 0.006, 1.0) * np.exp(-lt * (4.5 / dur))
        l[s0:s0 + ds] += sig * amp * (1 - pan)
        r[s0:s0 + ds] += sig * amp * pan

    def add_noise_burst(t0, dur, amp, lp=0.15, pan=0.5):
        s0 = int(t0 * sr)
        ds = min(int(dur * sr), n - s0)
        if ds <= 0 or s0 < 0:
            return
        rng = np.random.default_rng(int(t0 * 1000) + 19)
        nz = rng.standard_normal(ds)
        flt = np.convolve(nz, np.ones(max(2, int(lp * 40))) / max(2, int(lp * 40)), mode="same")
        lt = np.linspace(0, ds / sr, ds, endpoint=False)
        env = np.minimum(lt / 0.01, 1.0) * np.exp(-lt * (4.0 / dur))
        sig = flt * env
        l[s0:s0 + ds] += sig * amp * (1 - pan)
        r[s0:s0 + ds] += sig * amp * pan

    # S1: video call ring beep
    add_tone(shot_starts[1] + 0.10, 620, 620, 0.22, 0.14, 0.6)
    # S2: phone typing taps
    for dt in [1.8, 2.0, 2.2, 2.5]:
        add_tone(shot_starts[2] + dt, 920, 620, 0.05, 0.12, 0.5)
    # S3: hang-up click
    add_tone(shot_starts[3] + 0.35, 420, 220, 0.09, 0.18, 0.5)
    # S4: teapot clatter, newspaper rustle, biscuit tin clink, marker scribble
    add_tone(shot_starts[4] + 1.05, 540, 210, 0.18, 0.22, 0.45)
    add_noise_burst(shot_starts[4] + 2.1, 0.25, 0.14, 0.2, 0.55)
    add_tone(shot_starts[4] + 3.1, 380, 320, 0.12, 0.20, 0.5)
    add_noise_burst(shot_starts[4] + 6.0, 0.75, 0.10, 0.35, 0.5)  # yellow marker underline at 26.0s!
    # S5: warm tea pouring into glasses + rattan chair slide
    add_noise_burst(shot_starts[5] + 0.8, 1.4, 0.14, 0.18, 0.48)
    add_tone(shot_starts[5] + 4.8, 180, 120, 0.35, 0.16, 0.52)
    # S6: gentle incoming call chime (G5 -> D6)
    add_tone(shot_starts[6] + 0.45, 783.99, 783.99, 0.24, 0.16, 0.5)
    add_tone(shot_starts[6] + 0.72, 1174.66, 1174.66, 0.32, 0.15, 0.5)
    # S7: connected warm chime
    add_tone(shot_starts[7] + 0.15, 587.33, 783.99, 0.22, 0.14, 0.5)
    # S8: soft ceramic/glass toast clink
    add_tone(shot_starts[8] + 3.2, 1560, 1480, 0.16, 0.12, 0.5)
    # S9: light tape press sound
    add_noise_burst(shot_starts[9] + 1.8, 0.16, 0.12, 0.25, 0.5)
    # S10: outgoing call tone
    add_tone(shot_starts[10] + 0.40, 783.99, 783.99, 0.20, 0.14, 0.5)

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
        print(f"Shot {shot_num:02d}: base={base_dur:.1f}s | tts={raw_dur:.2f}s | words={len(words)}")
        seg_records.append({
            "shot": shot_num, "base_dur": base_dur, "raw_dur": raw_dur,
            "mp3": mp3_path, "words": words, "text": text,
        })

    # Natural 1.0x speed placement (NO time-stretch/speedup per G17!)
    shots_timeline = {}
    t_cursor = 0.0
    captions = []
    all_speech_events = []

    for rec in seg_records:
        sn = rec["shot"]
        req_dur = rec["base_dur"]
        needed = rec["raw_dur"] + 0.30
        if needed > req_dur:
            req_dur = round(min(req_dur + 1.0, max(req_dur, needed + 0.05)), 2)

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
            abs_w_start = speech_abs_start + w["start"]
            tampil = max(shot_start, abs_w_start - 0.080)  # -80 ms lead time!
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
    print(f"Computed total_duration = {total_duration:.2f}s (target 76-80s!)")

    # Assemble dry voiceover bus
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

    # Synthesize 84 BPM G major acoustic guitar + marimba BGM & synced SFX bus
    bgm_wav = PROJ_DIR / "bgm_bed.wav"
    sfx_wav = PROJ_DIR / "sfx_bus.wav"
    sfx_mp3 = PROJ_DIR / "sfx-bus.mp3"
    make_bgm_guitar_marimba_gmaj(bgm_wav, total_duration)
    shot_starts = {int(k): v["start"] for k, v in shots_timeline.items()}
    synthesize_sfx_bus(sfx_wav, total_duration, shot_starts)
    subprocess.run([FFMPEG, "-y", "-i", str(sfx_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(sfx_mp3)], check=True, capture_output=True)

    # Dynamic ducking volume expression (>= 14 dB under VO!) + 2-pass loudnorm to -14.0 LUFS / <= -1.0 dBTP
    duck_conds = "+".join(
        f"between(t,{max(0, e['abs_start'] - 0.12):.2f},{min(total_duration, e['abs_end'] + 0.16):.2f})"
        for e in all_speech_events
    )
    duck_expr = f"if({duck_conds}, 0.13, 0.72)"  # ~14.9 dB attenuation (>= 14 dB!)

    premix = PROJ_DIR / "premix_tmp.wav"
    subprocess.run([
        FFMPEG, "-y", "-i", str(vo_full), "-i", str(bgm_wav), "-i", str(sfx_wav),
        "-filter_complex",
        f"[0:a]volume=1.55[vo];[1:a]volume='{duck_expr}':eval=frame[bgm];[2:a]volume=0.82[sfx];"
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
        "# Daftar Caption per Kata (Forced Alignment) — Bapak Bilang Bisa Video Call\n",
        "- Metode: ElevenLabs TTS (`kpuGiOkiaFKT5KG9iFbD`, `eleven_v4`, kecepatan alami 1.0x)",
        "- Lead time: `-80 ms` sebelum kata diucapkan, bertahan hingga kata berikutnya, tanpa tanda baca (G8)",
        "- Highlight: Biru `#2F6BFF` (`Rani`, `Bapak`), Oranye `#FF8A1F` (`tiga`, `dua`, `tujuh`)\n",
        "| # | Shot | Tampil (s) | Selesai (s) | Ucap (s) | Kata | Highlight |",
        "|---|---:|---:|---:|---:|---|---|",
    ]
    for c in captions:
        md.append(f"| {c['idx']} | S{c['shot']} | {c['tampil']:.3f} | {c['selesai']:.3f} | {c['ucap']:.3f} | {c['kata']} | {c['hl']} |")
    (PROJ_DIR / "captions_aligned.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    print(f"\nFINAL DURATION: {total_duration:.2f}s | WORDS: {len(captions)} | WPS: {wps} | LUFS: {final_stats['input_i']} | TP: {final_stats['input_tp']} dBTP")


if __name__ == "__main__":
    main()
