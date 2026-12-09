import json
import re
import subprocess
import sys
import wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, lfilter

ROOT_DIR = Path(r"e:\agentic_video")
sys.path.insert(0, str(ROOT_DIR))
sys.path.insert(0, str(ROOT_DIR / ".agents/plugins/documentary-collage-motion/skills/documentary-collage-motion/scripts"))

from lib.elevenlabs_tts import synthesize_with_timestamps, NARA_VOICE_ID
import synth_foley as sf

PROJ_DIR = ROOT_DIR / "projects" / "ufo-kelihatan-masuk-laut"
AUDIO_DIR = PROJ_DIR / "audio"
FFMPEG = str(ROOT_DIR / ".venv" / "Scripts" / "ffmpeg.exe")
FFPROBE = str(ROOT_DIR / ".venv" / "Scripts" / "ffprobe.exe")

SR = 44100
TOTAL_DUR = 76.00

# Fixed shot schedule matching the user's brief (Look B 0-26s -> Look A 26-76s)
SHOTS = [
    (1, 0.00, 7.00,  0.25, "Benda ini kelihatan melesat, terbelah dua, lalu masuk laut. Tapi apa yang sebenarnya direkam kamera?"),
    (2, 7.00, 16.00, 0.25, "Ini Aguadilla, Puerto Riko, dua puluh enam April dua ribu tiga belas. Kamera inframerah di pesawat patroli merekam objek itu dekat bandara."),
    (3, 16.00, 26.00, 0.25, "Tim penyelidik memetakan posisi pesawat dan arah kameranya. Begitu jalur objek direkonstruksi, lajunya sekitar tiga koma enam meter per detik, sebanding dengan laju angin."),
    (4, 26.00, 36.00, 0.45, "Bayangin lihat tiang dari mobil yang sedang jalan. Tiangnya tampak melesat melewati jendela. Gerak pesawat ikut membuat objek di video tadi kelihatan jauh lebih cepat."),
    (5, 36.00, 46.00, 0.25, "Di awal, dua objek yang berdekatan terlihat seperti satu. Saat pesawat naik dan sudut kameranya berubah, jarak di antara keduanya jadi lebih jelas."),
    (6, 46.00, 57.00, 0.25, "Bagian yang kelihatan seperti menyelam ternyata paling menipu. Menurut rekonstruksi, keduanya masih di atas daratan. Saat laut muncul di latar, kontras di kamera inframerah melemah."),
    (7, 57.00, 68.00, 0.25, "Dugaan utama AARO: dua lampion terbang. Ukuran dan jejak panasnya cocok. Tapi gambarnya terlalu buram untuk memastikan benda apa yang sebenarnya tertangkap kamera."),
    (8, 68.00, 76.00, 0.20, "Putar lagi bagian terakhir. Objeknya masih di atas daratan. Yang hilang kontrasnya, bukan bendanya."),
]


def ffprobe_dur(path: Path) -> float:
    r = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(r.stdout.strip())


def extract_words(align: dict) -> list[dict]:
    chars = align.get("characters", [])
    starts = align.get("character_start_times_seconds", [])
    ends = align.get("character_end_times_seconds", [])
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


def write_stereo_wav(path: Path, left: np.ndarray, right: np.ndarray):
    stereo = np.stack([np.clip(left, -0.96, 0.96), np.clip(right, -0.96, 0.96)], axis=1)
    pcm = (stereo * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def make_doc_underscore(out_wav: Path, s8_cut_time: float):
    """
    Documentary music bed:
    - 0-26s (Look B): warm acoustic/marimba investigative pulse (108 BPM)
    - 26-46s (Look A): subtle clean synth/piano inquisitive pulse
    - 46-68s (S6-S7): music drops low (-9 dB) per brief ("lalu musik turun", "Musik tetap rendah")
    - Fades completely to 0 before S8 final sentence (s8_cut_time)
    """
    n = int(SR * TOTAL_DUR)
    t = np.arange(n) / SR
    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)

    # Subtle sub-bass investigative drone (D2 = 73.42Hz, A2 = 110Hz)
    drone = 0.032 * np.sin(2 * np.pi * 73.42 * t) + 0.018 * np.sin(2 * np.pi * 110.0 * t)
    l += drone
    r += drone

    # Pulse notes in D minor / Dorian investigative documentary mood
    bpm = 108.0
    beat = 60.0 / bpm
    prog = [
        (293.66, 349.23, 440.00),  # Dm
        (261.63, 329.63, 392.00),  # C
        (233.08, 293.66, 349.23),  # Bb
        (220.00, 261.63, 329.63),  # Am
    ]
    total_beats = int(TOTAL_DUR / beat)
    for b in range(total_beats):
        tb = b * beat
        if tb >= s8_cut_time:
            break
        bar = (b // 4) % 4
        chord = prog[bar]
        freq = chord[b % 3]
        dur = 0.28
        s0 = int(tb * SR)
        ds = min(int(dur * SR), n - s0)
        if ds <= 0:
            continue
        lt = np.linspace(0, ds / SR, ds, endpoint=False)
        env = np.minimum(lt / 0.006, 1.0) * np.exp(-lt * 11.5)
        if tb < 26.0:
            # Look B: warm wooden pluck / felt piano
            sig = (np.sin(2 * np.pi * freq * lt) + 0.25 * np.sin(4 * np.pi * freq * lt)) * env * 0.065
        else:
            # Look A: tighter crystalline investigative pulse
            sig = (np.sin(2 * np.pi * freq * lt) + 0.14 * np.sin(6 * np.pi * freq * lt)) * env * 0.055
        pan = 0.42 if (b % 2 == 0) else 0.58
        l[s0:s0 + ds] += sig * (1.0 - pan) * 1.4
        r[s0:s0 + ds] += sig * pan * 1.4

    # Envelope: low during S6-S7 (47.5s-68s), fade cleanly to zero before final sentence in S8
    env_all = np.ones(n, dtype=np.float64)
    # Fade in 0.4s
    fi = int(0.4 * SR)
    env_all[:fi] = np.linspace(0.0, 1.0, fi)
    # Drop down smoothly at 47.0..48.5s -> 0.34 level through 68s
    i_drop0, i_drop1 = int(47.0 * SR), int(48.5 * SR)
    env_all[i_drop0:i_drop1] = np.linspace(1.0, 0.32, i_drop1 - i_drop0)
    env_all[i_drop1:] = 0.32
    # Fade completely out 0.9s before s8_cut_time ("Matikan musik sebelum kalimat terakhir")
    i_out0 = max(0, int((s8_cut_time - 0.9) * SR))
    i_out1 = max(i_out0 + 1, int(s8_cut_time * SR))
    env_all[i_out0:i_out1] = np.linspace(0.32, 0.0, i_out1 - i_out0)
    env_all[i_out1:] = 0.0

    l *= env_all
    r *= env_all
    write_stereo_wav(out_wav, l, r)


def make_road_hum(dur=2.4, seed=41):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    rumble = sf.bandpass(rng.normal(0, 1, n), 75, 240) * 0.45
    tire = np.sin(2 * np.pi * 112.0 * t) * 0.18 + np.sin(2 * np.pi * 168.0 * t) * 0.08
    env = np.minimum(t / 0.25, 1.0) * np.minimum((dur - t) / 0.35, 1.0)
    return (rumble + tire) * env


def make_monitor_switch(seed=42):
    n = int(SR * 0.14)
    t = np.linspace(0, 0.14, n, endpoint=False)
    snap = sf.bandpass(np.random.default_rng(seed).normal(0, 1, n), 1400, 6000) * np.exp(-t * 95.0)
    relay = np.sin(2 * np.pi * 1650.0 * t) * np.exp(-t * 65.0) * 0.35
    degauss = np.sin(2 * np.pi * 120.0 * t) * np.exp(-t * 24.0) * 0.40
    return snap + relay + degauss


def make_tape_press(dur=0.22, seed=22):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sticky = sf.bandpass(np.random.default_rng(seed).normal(0, 1, n), 1800, 6200) * np.exp(-t * 26.0)
    pat = sf.make_thud(0.12, 130, 52, seed=seed + 1) * 0.35
    out = sticky * 0.7
    out[:len(pat)] += pat
    return out


def make_sfx_bus(out_wav: Path):
    """Exact editorial Foley per brief (NO whoosh in S1, NO water SFX in S6!)."""
    n = int(SR * TOTAL_DUR)
    buf = np.zeros(n, dtype=np.float64)

    # S1 (0-7s): Tiga bunyi klik editor yang ringan. Tidak ada suara benda melesat.
    for t_ck, freq, seed in [(0.42, 720, 101), (2.45, 760, 102), (4.65, 800, 103)]:
        sf.add_event(buf, t_ck, sf.make_pop(freq), gain=0.12)
        sf.add_event(buf, t_ck, sf.make_typewriter(seed), gain=0.08)

    # S2 (7-16s): Kertas digeser, selotip ditekan.
    sf.add_event(buf, 7.15, sf.make_page_flip(0.28, seed=201), gain=0.28)
    sf.add_event(buf, 9.35, make_tape_press(0.24, seed=202), gain=0.30)

    # S3 (16-26s): Goresan pensil dan sobekan kertas tepat di akhir shot.
    sf.add_event(buf, 17.10, sf.make_pen_scratch(1.15, seed=301), gain=0.24)
    sf.add_event(buf, 19.60, sf.make_pen_scratch(0.95, seed=302), gain=0.22)
    sf.add_event(buf, 25.58, sf.make_paper_rip(0.42, seed=303), gain=0.44)

    # S4 (26-36s): Dengung jalan sebentar, lalu bunyi sakelar monitor. Keduanya efek editorial.
    sf.add_event(buf, 26.85, make_road_hum(2.50, seed=401), gain=0.26)
    sf.add_event(buf, 31.20, make_monitor_switch(seed=402), gain=0.34)

    # S5 (36-46s): Tiga klik ringan saat frame berganti.
    for t_ck, freq, seed in [(36.60, 680, 501), (39.30, 740, 502), (42.00, 810, 503)]:
        sf.add_event(buf, t_ck, sf.make_pop(freq), gain=0.11)
        sf.add_event(buf, t_ck, sf.make_typewriter(seed), gain=0.11)

    # S6 (46-57s): Bunyi gesek kertas, lalu musik turun. Tidak ada efek air.
    sf.add_event(buf, 46.20, sf.make_page_flip(0.26, seed=601), gain=0.26)
    sf.add_event(buf, 51.40, sf.make_paper_crinkle(0.40, seed=602), gain=0.20)

    # S7 (57-68s): Lipatan kertas. Musik tetap rendah.
    sf.add_event(buf, 57.45, sf.make_paper_crinkle(0.50, seed=701), gain=0.26)
    sf.add_event(buf, 61.10, sf.make_page_flip(0.22, seed=702), gain=0.18)

    # S8 (68-76s): Clean replay cue click only (no whoosh, no water).
    sf.add_event(buf, 68.12, sf.make_typewriter(801), gain=0.10)

    buf = np.tanh(buf * 1.05)
    write_stereo_wav(out_wav, buf, buf)
    return True


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    vo_events = []
    captions = []
    s8_last_sentence_t = 70.8

    for sn, s_start, s_end, lead_in, text in SHOTS:
        slot_dur = s_end - s_start
        # Leave margin at end of slot; S8 leaves >=1.5s silent hold after VO
        tail_margin = 1.60 if sn == 8 else 0.35
        max_vo_dur = slot_dur - lead_in - tail_margin

        raw_mp3 = AUDIO_DIR / f"s{sn:02d}_raw.mp3"
        fit_mp3 = AUDIO_DIR / f"s{sn:02d}.mp3"
        json_path = AUDIO_DIR / f"s{sn:02d}.json"

        if raw_mp3.exists() and json_path.exists():
            align = json.loads(json_path.read_text(encoding="utf-8"))
        else:
            align = synthesize_with_timestamps(text, str(raw_mp3), voice_id=NARA_VOICE_ID)
            json_path.write_text(json.dumps(align, ensure_ascii=False, indent=2), encoding="utf-8")

        raw_dur = ffprobe_dur(raw_mp3)
        tempo = 1.0
        if raw_dur > max_vo_dur:
            tempo = min(1.22, raw_dur / max_vo_dur)
            subprocess.run([
                FFMPEG, "-y", "-i", str(raw_mp3),
                "-af", f"atempo={tempo:.4f}",
                "-c:a", "libmp3lame", "-b:a", "192k", str(fit_mp3),
            ], check=True, capture_output=True)
            final_dur = ffprobe_dur(fit_mp3)
        else:
            fit_mp3.write_bytes(raw_mp3.read_bytes())
            final_dur = raw_dur

        abs_start = round(s_start + lead_in, 3)
        abs_end = round(abs_start + final_dur, 3)
        print(f"S{sn:02d} [{s_start:05.2f}-{s_end:05.2f}]: raw={raw_dur:.2f}s tempo={tempo:.3f}x -> fit={final_dur:.2f}s (ends {abs_end:.2f}s)")

        words = extract_words(align)
        for w in words:
            ws = abs_start + (w["start"] / tempo)
            we = abs_start + (w["end"] / tempo)
            captions.append({
                "shot": sn,
                "start": round(ws, 3),
                "end": round(we, 3),
                "text": w["text"],
            })
            if sn == 8 and w["text"].lower().startswith("yang"):
                # "Yang hilang adalah kontrasnya, bukan bendanya." -> mute music before this!
                s8_last_sentence_t = ws

        vo_events.append({
            "shot": sn,
            "s_start": s_start,
            "s_end": s_end,
            "abs_start": abs_start,
            "abs_end": abs_end,
            "mp3": fit_mp3,
            "text": text,
        })

    # Assemble 76.00s VO track
    vo_full = PROJ_DIR / "vo_full.mp3"
    cmd_vo = [FFMPEG, "-y", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=stereo:d={TOTAL_DUR}"]
    fc, labels = [], ["[0:a]"]
    for idx, ev in enumerate(vo_events, start=1):
        cmd_vo += ["-i", str(ev["mp3"])]
        d_ms = int(round(ev["abs_start"] * 1000))
        fc.append(f"[{idx}:a]aresample={SR},aformat=channel_layouts=stereo,adelay={d_ms}|{d_ms}[v{idx}]")
        labels.append(f"[v{idx}]")
    fc.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=first:normalize=0,atrim=0:{TOTAL_DUR}[vo]")
    cmd_vo += ["-filter_complex", ";".join(fc), "-map", "[vo]", "-c:a", "libmp3lame", "-b:a", "192k", str(vo_full)]
    subprocess.run(cmd_vo, check=True, capture_output=True)

    bgm_wav = PROJ_DIR / "bgm_bed.wav"
    sfx_wav = PROJ_DIR / "sfx_bus.wav"
    make_doc_underscore(bgm_wav, s8_last_sentence_t)
    make_sfx_bus(sfx_wav)

    duck_conds = "+".join(
        f"between(t,{max(0, e['abs_start'] - 0.12):.2f},{min(TOTAL_DUR, e['abs_end'] + 0.18):.2f})"
        for e in vo_events
    )
    duck_expr = f"if({duck_conds}, 0.18, 0.65)"

    premix = PROJ_DIR / "premix_tmp.wav"
    subprocess.run([
        FFMPEG, "-y", "-i", str(vo_full), "-i", str(bgm_wav), "-i", str(sfx_wav),
        "-filter_complex",
        f"[0:a]volume=1.60[vo];[1:a]volume='{duck_expr}':eval=frame[bgm];[2:a]volume=0.85[sfx];"
        f"[vo][bgm][sfx]amix=inputs=3:duration=first:normalize=0,atrim=0:{TOTAL_DUR}[m]",
        "-map", "[m]", "-c:a", "pcm_s16le", str(premix),
    ], check=True, capture_output=True)

    p1 = subprocess.run([
        FFMPEG, "-y", "-i", str(premix),
        "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-",
    ], check=True, capture_output=True, text=True)
    stats = json.loads(re.search(r"\{[\s\S]*\}", p1.stderr).group(0))

    final_mix = PROJ_DIR / "final-mix.mp3"
    subprocess.run([
        FFMPEG, "-y", "-i", str(premix),
        "-af", (
            f"loudnorm=I=-14.0:TP=-1.5:LRA=7:"
            f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
            f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}:linear=true:print_format=json"
        ),
        "-c:a", "libmp3lame", "-b:a", "192k", str(final_mix),
    ], check=True, capture_output=True)

    p2 = subprocess.run([
        FFMPEG, "-y", "-i", str(final_mix),
        "-af", "loudnorm=I=-14.0:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-",
    ], check=True, capture_output=True, text=True)
    final_stats = json.loads(re.search(r"\{[\s\S]*\}", p2.stderr).group(0))
    premix.unlink(missing_ok=True)

    (PROJ_DIR / "timeline_data.json").write_text(json.dumps({
        "duration": TOTAL_DUR,
        "split_at": 26.0,
        "loudness_lufs": final_stats["input_i"],
        "true_peak_dbtp": final_stats["input_tp"],
        "s8_music_off_at": round(s8_last_sentence_t, 3),
        "shots": [
            {
                "shot": e["shot"], "start": e["s_start"], "end": e["s_end"],
                "vo_start": e["abs_start"], "vo_end": e["abs_end"], "text": e["text"],
            }
            for e in vo_events
        ],
        "captions": captions,
    }, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"\nAUDIO READY: duration={TOTAL_DUR}s | LUFS={final_stats['input_i']} | TP={final_stats['input_tp']} dBTP | s8_music_off={s8_last_sentence_t:.2f}s")


if __name__ == "__main__":
    main()
