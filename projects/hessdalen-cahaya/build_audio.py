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

PROJ_DIR = ROOT_DIR / "projects" / "hessdalen-cahaya"
AUDIO_DIR = PROJ_DIR / "audio"
FFMPEG = str(ROOT_DIR / ".venv" / "Scripts" / "ffmpeg.exe")
FFPROBE = str(ROOT_DIR / ".venv" / "Scripts" / "ffprobe.exe")

SR = 44100
TOTAL_DUR = 72.00

# Fixed 7-beat timeline matching the brief (Parchment 12fps 0-31s -> Editorial CRT 10fps 31-72s)
SHOTS = [
    (1,  0.00,  9.00, 0.25, "Warga sebuah lembah di Norwegia melaporkan cahaya aneh. Peneliti datang membawa kamera dan radar. Tapi apakah semua orang melihat hal yang sama?"),
    (2,  9.00, 20.00, 0.25, "Ini Hessdalen. Sejak awal delapan puluhan, ada laporan cahaya yang tampak diam dan ada yang bergerak. Tahun 1984, tim mulai mencatat pengamatan secara sistematis."),
    (3, 20.00, 31.00, 0.20, "Dalam satu periode penelitian, ada seratus delapan puluh delapan laporan. Seratus tiga puluh lima masuk kategori cahaya yang dikenal. Lima puluh tiga sisanya dimasukkan ke kategori fenomena Hessdalen."),
    (4, 31.00, 43.00, 0.45, "Tapi lima puluh tiga laporan itu bukan lima puluh tiga kejadian yang sama kuat buktinya. Tim juga memberi nilai terpisah untuk kelengkapan detail dan kemungkinan menemukan penjelasan."),
    (5, 43.00, 54.00, 0.25, "Coba lihat satu titik cahaya ini. Dari satu gambar saja, susah menebak jaraknya. Cahaya kecil yang dekat bisa tampak mirip dengan cahaya besar yang jauh."),
    (6, 54.00, 64.00, 0.25, "Bertahun-tahun kemudian, kamera otomatis ikut memantau lembah. Arsipnya makin banyak. Tapi sebelum mencari satu jawaban, kita perlu tahu mana pengamatan yang benar-benar bisa dibandingkan."),
    (7, 64.00, 72.00, 0.14, "Kalau kamu jaga pos malam itu, kamu bakal ukur apa dulu: jaraknya, geraknya, atau warna cahayanya?"),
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


def make_doc_underscore(out_wav: Path):
    """
    Nordic investigative documentary bed:
    - 0-31s (Look B): subtle plucked marimba/felt-piano pulse in E minor (102 BPM)
    - 31-62s (Look A): clean analytical pulse
    - 62-64.0s: smoothly fades completely to zero BEFORE S7 closing question ("Musik padam; tahan pertanyaan tiga detik")
    - 64-72s: quiet natural room tone only
    """
    n = int(SR * TOTAL_DUR)
    t = np.arange(n) / SR
    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)

    # Subtle low drone (E2 = 82.41Hz, B2 = 123.47Hz)
    drone = 0.024 * np.sin(2 * np.pi * 82.41 * t) + 0.014 * np.sin(2 * np.pi * 123.47 * t)
    l += drone
    r += drone

    bpm = 102.0
    beat = 60.0 / bpm
    prog = [
        (329.63, 392.00, 493.88),  # Em
        (261.63, 329.63, 392.00),  # Cmaj
        (293.66, 369.99, 440.00),  # D
        (246.94, 293.66, 369.99),  # Bm
    ]

    bar_idx = 0
    cur = 0.0
    while cur < 63.8:
        chord = prog[bar_idx % len(prog)]
        for step in range(8):
            step_t = cur + step * (beat * 0.5)
            if step_t >= 63.8:
                break
            freq = chord[step % len(chord)] * (0.5 if step % 4 == 0 else 1.0)
            dur_n = 0.40 if step_t < 31.0 else 0.32
            m = int(SR * dur_n)
            tt = np.arange(m) / SR
            env = np.exp(-tt * (7.5 if step_t < 31.0 else 9.5)) * (1.0 - np.exp(-tt * 95.0))
            tone = (np.sin(2 * np.pi * freq * tt) + 0.18 * np.sin(4 * np.pi * freq * tt)) * env * 0.044
            pan = 0.45 if (step % 2 == 0) else 0.55
            i0 = int(step_t * SR)
            i1 = min(n, i0 + m)
            if i1 > i0:
                l[i0:i1] += tone[: i1 - i0] * (1.0 - pan) * 2.0 * 0.65
                r[i0:i1] += tone[: i1 - i0] * pan * 2.0 * 0.65

            if step % 2 == 0:
                km = int(SR * 0.13)
                tk = np.arange(km) / SR
                tick = np.sin(2 * np.pi * (86.0 * np.exp(-tk * 26.0)) * tk) * np.exp(-tk * 28.0) * 0.048
                ki1 = min(n, i0 + km)
                if ki1 > i0:
                    l[i0:ki1] += tick[: ki1 - i0]
                    r[i0:ki1] += tick[: ki1 - i0]
        bar_idx += 1
        cur += 4.0 * beat

    # Fade music down through 62.0 -> 63.95s so S7 ("Musik padam; tahan pertanyaan tiga detik") has zero music
    env = np.ones(n, dtype=np.float64)
    in_drop = (t >= 60.5) & (t < 63.95)
    env[in_drop] = 1.0 - ((t[in_drop] - 60.5) / 3.45)
    env[t >= 63.95] = 0.0

    # Gentle editorial room tone across whole track (-54 dB)
    rng = np.random.default_rng(1984)
    b, a = butter(2, [90 / (SR / 2), 1400 / (SR / 2)], btype="band")
    room = lfilter(b, a, rng.normal(0, 0.0020, n)) * np.clip((TOTAL_DUR - t) / 0.15, 0.0, 1.0)

    l = l * env + room
    r = r * env + room
    write_stereo_wav(out_wav, l, r)


def make_switch_click(seed=401):
    """Crisp editorial monitor toggle switch."""
    n = int(SR * 0.09)
    t = np.arange(n) / SR
    c1 = sf.make_typewriter(seed)[: min(n, 1600)]
    out = np.zeros(n, dtype=np.float64)
    out[: len(c1)] += c1 * 0.9
    out += np.sin(2 * np.pi * 190 * t) * np.exp(-t * 60.0) * 0.45
    return out


def make_ruler_slide(dur=0.55, seed=501):
    """Crisp wooden/acrylic ruler sliding across paper desk."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    noise = np.random.default_rng(seed).normal(0, 1, n)
    slide = sf.bandpass(noise, 700, 3200) * np.exp(-((t - dur * 0.45) ** 2) / (2 * (dur * 0.22) ** 2))
    tap = sf.make_typewriter(seed + 1)
    sf.add_event(slide, dur * 0.85, tap, gain=0.35)
    return slide


def make_camera_shutter(seed=601):
    """Tactile mechanical camera shutter click."""
    n = int(SR * 0.14)
    t = np.arange(n) / SR
    out = np.zeros(n, dtype=np.float64)
    c1 = sf.make_typewriter(seed)
    c2 = sf.make_typewriter(seed + 2)
    sf.add_event(out, 0.00, c1, gain=0.95)
    sf.add_event(out, 0.055, c2, gain=0.65)
    out += np.sin(2 * np.pi * 130 * t) * np.exp(-t * 50.0) * 0.30
    return out


def make_sfx_bus(out_wav: Path):
    """Exact brief Foley cues (NO UFO/aircraft sound, NO fake radio!)."""
    n = int(SR * TOTAL_DUR)
    buf = np.zeros(n, dtype=np.float64)

    # S1 (0-9s): Bunyi kertas ditarik, tanpa efek pesawat atau UFO
    sf.add_event(buf, 0.22, sf.make_page_flip(0.35, seed=101), gain=0.30)
    sf.add_event(buf, 3.85, sf.make_page_flip(0.28, seed=102), gain=0.26)

    # S2 (9-20s): Pensil menggores kertas + sobekan foto lanskap membuka laporan
    sf.add_event(buf, 10.60, sf.make_pen_scratch(1.25, seed=201), gain=0.25)
    sf.add_event(buf, 13.80, sf.make_pen_scratch(0.95, seed=202), gain=0.22)
    sf.add_event(buf, 15.65, sf.make_paper_rip(0.40, seed=203), gain=0.36)

    # S3 (20-31s): Ketukan stempel saat masing-masing kategori masuk (135 & 53) + Torn-paper rip near end (30.6s)
    sf.add_event(buf, 22.85, sf.make_thud(0.28, f_start=150, f_end=48, seed=301), gain=0.40)
    sf.add_event(buf, 26.25, sf.make_thud(0.28, f_start=150, f_end=48, seed=302), gain=0.42)
    sf.add_event(buf, 30.60, sf.make_paper_rip(0.44, seed=303), gain=0.44)

    # S4 (31-43s): Klik sakelar membuka CRT + highlight 2 kolom (G & F)
    sf.add_event(buf, 31.35, make_switch_click(seed=401), gain=0.42)
    sf.add_event(buf, 36.20, sf.make_pop(700), gain=0.14)
    sf.add_event(buf, 38.60, sf.make_pop(780), gain=0.14)

    # S5 (43-54s): Bunyi geser penggaris
    sf.add_event(buf, 46.80, make_ruler_slide(0.58, seed=501), gain=0.34)
    sf.add_event(buf, 49.90, make_ruler_slide(0.45, seed=502), gain=0.26)

    # S6 (54-64s): Bunyi klik kamera editorial (saat snapshot stasiun otomatis muncul)
    sf.add_event(buf, 55.60, make_camera_shutter(seed=601), gain=0.36)
    sf.add_event(buf, 58.20, make_camera_shutter(seed=602), gain=0.32)
    sf.add_event(buf, 60.40, make_camera_shutter(seed=603), gain=0.28)

    # S7 (64-72s): Musik padam; tahan pertanyaan tiga detik (gentle page-back slide only at 64.1s, ZERO sting!)
    sf.add_event(buf, 64.12, sf.make_page_flip(0.24, seed=701), gain=0.22)

    buf = np.tanh(buf * 1.04)
    write_stereo_wav(out_wav, buf, buf)


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    vo_events = []
    captions = []

    for sn, s_start, s_end, lead_in, text in SHOTS:
        slot_dur = s_end - s_start
        # Leave >= 3.2s pure hold after VO in S7 ("tahan pertanyaan tiga detik")!
        tail_margin = 3.20 if sn == 7 else 0.35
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
            max_cap = 1.56 if sn == 7 else 1.42
            tempo = min(max_cap, raw_dur / max_vo_dur)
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

        vo_events.append({
            "shot": sn,
            "s_start": s_start,
            "s_end": s_end,
            "abs_start": abs_start,
            "abs_end": abs_end,
            "mp3": fit_mp3,
            "text": text,
        })

    vo_full = AUDIO_DIR / "vo_full.mp3"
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

    bgm_wav = AUDIO_DIR / "bgm_bed.wav"
    sfx_wav = AUDIO_DIR / "sfx_bus.wav"
    make_doc_underscore(bgm_wav)
    make_sfx_bus(sfx_wav)

    duck_conds = "+".join(
        f"between(t,{max(0, e['abs_start'] - 0.12):.2f},{min(TOTAL_DUR, e['abs_end'] + 0.18):.2f})"
        for e in vo_events
    )
    duck_expr = f"if({duck_conds}, 0.18, 0.62)"

    premix = AUDIO_DIR / "premix_tmp.wav"
    subprocess.run([
        FFMPEG, "-y", "-i", str(vo_full), "-i", str(bgm_wav), "-i", str(sfx_wav),
        "-filter_complex",
        f"[0:a]volume=1.62[vo];[1:a]volume='{duck_expr}':eval=frame[bgm];[2:a]volume=0.84[sfx];"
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
        "split_at": 31.0,
        "loudness_lufs": final_stats["input_i"],
        "true_peak_dbtp": final_stats["input_tp"],
        "shots": [
            {
                "shot": e["shot"], "start": e["s_start"], "end": e["s_end"],
                "vo_start": e["abs_start"], "vo_end": e["abs_end"], "text": e["text"],
            }
            for e in vo_events
        ],
        "captions": captions,
    }, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"\nAUDIO READY: duration={TOTAL_DUR}s | LUFS={final_stats['input_i']} | TP={final_stats['input_tp']} dBTP")


if __name__ == "__main__":
    main()
