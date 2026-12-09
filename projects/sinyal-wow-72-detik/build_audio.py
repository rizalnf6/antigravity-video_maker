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

PROJ_DIR = ROOT_DIR / "projects" / "sinyal-wow-72-detik"
AUDIO_DIR = PROJ_DIR / "audio"
FFMPEG = str(ROOT_DIR / ".venv" / "Scripts" / "ffmpeg.exe")
FFPROBE = str(ROOT_DIR / ".venv" / "Scripts" / "ffprobe.exe")

SR = 44100
TOTAL_DUR = 72.00

# Fixed shot schedule per brief:
# 0-35s: Look B Parchment Scrapbook (12fps collage)
# 35-72s: Look A Editorial CRT (10fps collage)
SHOTS = [
    (1, 0.00, 8.00,  0.25, "Sebuah teleskop menangkap sinyal aneh selama tujuh puluh dua detik. Jejaknya tertinggal di kertas: enam karakter dan satu tulisan tangan."),
    (2, 8.00, 17.00, 0.25, "Lima belas Agustus seribu sembilan ratus tujuh puluh tujuh. Teleskop Big Ear di Ohio sedang memantau langit untuk mencari sinyal radio yang tidak biasa."),
    (3, 17.00, 26.00, 0.20, "Beberapa hari kemudian, Jerry Ehman memeriksa hasil cetaknya. Dia melingkari enam karakter dalam satu kolom, lalu menulis 'Wow!' di sebelahnya."),
    (4, 26.00, 35.00, 0.20, "Enam karakter itu bukan sandi. Masing-masing mencatat kekuatan sinyal dalam satu interval. Baca dari atas ke bawah: sinyalnya menguat, mencapai puncak, lalu melemah."),
    (5, 35.00, 45.00, 0.45, "Sekitar tujuh puluh dua detik adalah waktu sinyal itu tertangkap. Karena Bumi berputar, satu titik di langit cuma sebentar berada dalam jangkauan pandang teleskop."),
    (6, 45.00, 55.00, 0.25, "Pengamatan berikutnya belum menangkap sinyal yang sama. Tim Arecibo Wow mengusulkan satu kemungkinan: pancaran radio dari awan hidrogen yang sesaat menguat."),
    (7, 55.00, 64.00, 0.30, "Itu masih dugaan. Kita tahu sinyalnya tercatat, tapi data yang ada belum cukup untuk memastikan dari mana asalnya."),
    (8, 64.00, 72.00, 0.25, "Kalau kamu yang menemukan catatan ini, menurutmu sinyalnya datang dari mana?"),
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
    Documentary music bed:
    - 0-35s (Look B): warm investigative marimba/rhodes pulse (104 BPM)
    - 35-45s (Look A): understated scientific pulse
    - 45-55s (S6): smoothly drops down ("Musik mulai turun")
    - 55-58s (S7): fades cleanly out leaving room tone + VO ("dengung CRT padam. Sisakan room tone")
    - 58-72s (S7 tail + S8): zero music, zero sting — subtle studio room tone only!
    """
    n = int(SR * TOTAL_DUR)
    t = np.arange(n) / SR
    l = np.zeros(n, dtype=np.float64)
    r = np.zeros(n, dtype=np.float64)

    # Subtle sub-bass drone (A1=55Hz / E2=82.4Hz) fading out at 56s
    drone = 0.028 * np.sin(2 * np.pi * 55.0 * t) + 0.016 * np.sin(2 * np.pi * 82.41 * t)
    l += drone
    r += drone

    bpm = 104.0
    beat = 60.0 / bpm
    prog = [
        (220.00, 261.63, 329.63),  # Am
        (174.61, 220.00, 261.63),  # Fmaj
        (196.00, 246.94, 293.66),  # G
        (164.81, 196.00, 246.94),  # Em
    ]

    bar_idx = 0
    cur = 0.0
    while cur < 57.8:
        chord = prog[bar_idx % len(prog)]
        for step in range(8):
            step_t = cur + step * (beat * 0.5)
            if step_t >= 57.8:
                break
            freq = chord[step % len(chord)] * (1.0 if step % 2 == 0 else 2.0)
            dur_n = 0.42 if step_t < 35.0 else 0.34
            m = int(SR * dur_n)
            tt = np.arange(m) / SR
            env = np.exp(-tt * (7.2 if step_t < 35.0 else 9.0)) * (1.0 - np.exp(-tt * 95.0))
            tone = (np.sin(2 * np.pi * freq * tt) + 0.22 * np.sin(4 * np.pi * freq * tt)) * env * 0.046
            pan = 0.44 if (step % 2 == 0) else 0.56
            i0 = int(step_t * SR)
            i1 = min(n, i0 + m)
            if i1 > i0:
                l[i0:i1] += tone[: i1 - i0] * (1.0 - pan) * 2.0 * 0.65
                r[i0:i1] += tone[: i1 - i0] * pan * 2.0 * 0.65

            if step % 2 == 0:
                km = int(SR * 0.14)
                tk = np.arange(km) / SR
                tick = np.sin(2 * np.pi * (88.0 * np.exp(-tk * 26.0)) * tk) * np.exp(-tk * 28.0) * 0.052
                ki1 = min(n, i0 + km)
                if ki1 > i0:
                    l[i0:ki1] += tick[: ki1 - i0]
                    r[i0:ki1] += tick[: ki1 - i0]
        bar_idx += 1
        cur += 4.0 * beat

    # Master music envelope:
    # 0-45s: 1.0 | 45-55s (S6): ramps down 1.0 -> 0.22 | 55-57.8s: fades out to 0.0
    env = np.ones(n, dtype=np.float64)
    in_s6 = (t >= 45.0) & (t < 55.0)
    env[in_s6] = 1.0 - 0.78 * ((t[in_s6] - 45.0) / 10.0)
    in_s7_fade = (t >= 55.0) & (t < 57.8)
    env[in_s7_fade] = 0.22 * (1.0 - (t[in_s7_fade] - 55.0) / 2.8)
    env[t >= 57.8] = 0.0

    # Gentle natural editorial room tone across entire video (-54 dB warm air, stays during S7/S8)
    rng = np.random.default_rng(7701)
    room_raw = rng.normal(0, 0.0022, n)
    b, a = butter(2, [90 / (SR / 2), 1400 / (SR / 2)], btype="band")
    room = lfilter(b, a, room_raw)
    fade_end = np.clip((TOTAL_DUR - t) / 0.15, 0.0, 1.0)
    room = room * fade_end

    l = l * env + room
    r = r * env + room
    write_stereo_wav(out_wav, l, r)


def make_dot_matrix_burst(bursts=9, seed=111):
    """Short editorial 1977 line-printer / dot-matrix burst (non-radio mechanical pins)."""
    n = int(SR * 0.72)
    t = np.arange(n) / SR
    out = np.zeros(n, dtype=np.float64)
    rng = np.random.default_rng(seed)
    for k in range(bursts):
        t0 = k * 0.068
        i0 = int(t0 * SR)
        m = int(SR * 0.036)
        tt = np.arange(m) / SR
        pin = sf.bandpass(rng.normal(0, 1, m), 1900, 6800) * np.exp(-tt * 110.0)
        ping = np.sin(2 * np.pi * (1750 + (k % 3) * 140) * tt) * np.exp(-tt * 180.0) * 0.25
        i1 = min(n, i0 + m)
        out[i0:i1] += (pin + ping)[: i1 - i0]
    return out * np.clip((0.72 - t) / 0.05, 0.0, 1.0)


def make_crt_hum(dur=20.0, fade_out_at=20.0, seed=505):
    """Low editorial CRT monitor transformer/tube hum + power-off drop (NOT a space radio signal)."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Smooth power-on thump at start
    thump = np.sin(2 * np.pi * 110 * t) * np.exp(-t * 36.0) * 0.45
    # Gentle 60Hz/120Hz hum
    hum = 0.09 * np.sin(2 * np.pi * 60.0 * t) + 0.055 * np.sin(2 * np.pi * 120.0 * t)
    # Soft static tube air
    air = sf.bandpass(np.random.default_rng(seed).normal(0, 0.025, n), 180, 1800)
    sig = thump + hum + air
    # Power-off click + drop near fade_out_at
    env = np.clip(t / 0.25, 0.0, 1.0)
    off_mask = t >= fade_out_at
    dt_off = np.maximum(0.0, t - fade_out_at)
    env[off_mask] *= np.exp(-dt_off[off_mask] * 5.5)
    sig = sig * env
    # Click at power-off
    ic = int(fade_out_at * SR)
    if 0 <= ic < n - 1200:
        sig[ic:ic + 1200] += sf.make_typewriter(seed + 1)[:1200] * 0.5
    return sig


def make_card_desk(seed=601):
    """Crisp heavy paper card touching wooden desk surface."""
    n = int(SR * 0.18)
    t = np.arange(n) / SR
    slap = sf.bandpass(np.random.default_rng(seed).normal(0, 1, n), 450, 3200) * np.exp(-t * 48.0)
    thud = np.sin(2 * np.pi * 95 * t) * np.exp(-t * 35.0) * 0.35
    return slap + thud


def make_sfx_bus(out_wav: Path):
    """Exact editorial Foley cues per brief (ZERO radio audio, ZERO sting in S8!)."""
    n = int(SR * TOTAL_DUR)
    buf = np.zeros(n, dtype=np.float64)

    # S1 (0-8s): Kertas ditarik, bunyi printer dot-matrix pendek
    sf.add_event(buf, 0.18, sf.make_page_flip(0.32, seed=101), gain=0.28)
    sf.add_event(buf, 1.35, make_dot_matrix_burst(bursts=7, seed=102), gain=0.24)
    sf.add_event(buf, 4.90, make_dot_matrix_burst(bursts=5, seed=103), gain=0.18)

    # S2 (8-17s): Stempel karet dan gesekan lembar foto
    sf.add_event(buf, 8.42, sf.make_thud(0.28, f_start=150, f_end=48, seed=201), gain=0.38)
    sf.add_event(buf, 8.42, make_card_desk(seed=202), gain=0.26)
    sf.add_event(buf, 10.65, sf.make_page_flip(0.34, seed=203), gain=0.28)

    # S3 (17-26s): Goresan pena pelan sebagai efek editorial, bukan audio arsip (quiet during 3s hold)
    sf.add_event(buf, 18.25, sf.make_pen_scratch(1.05, seed=301), gain=0.22)
    sf.add_event(buf, 20.15, sf.make_pen_scratch(0.95, seed=302), gain=0.20)

    # S4 (26-35s): Enam ketukan mekanis pendek (6->E->Q->U->J->5); bunyi sobekan di akhir shot
    for idx, t_tap in enumerate([27.45, 28.30, 29.15, 30.05, 31.85, 32.75]):
        sf.add_event(buf, t_tap, sf.make_pop(640 + idx * 55), gain=0.14)
        sf.add_event(buf, t_tap, sf.make_typewriter(400 + idx), gain=0.14)
    sf.add_event(buf, 34.58, sf.make_paper_rip(0.44, seed=499), gain=0.44)

    # S5 (35-45s) -> S7 start (55.3s): Dengung monitor CRT rendah, lalu padam di awal S7
    sf.add_event(buf, 35.12, make_crt_hum(dur=21.2, fade_out_at=20.20, seed=501), gain=0.30)

    # S6 (45-55s): Bunyi kartu menyentuh meja
    sf.add_event(buf, 45.45, make_card_desk(seed=601), gain=0.32)
    sf.add_event(buf, 49.80, make_card_desk(seed=602), gain=0.32)
    sf.add_event(buf, 50.10, sf.make_page_flip(0.22, seed=603), gain=0.18)

    # S7 (55-64s): CRT hum powers off at 55.32s (handled above), quiet paper slide into final printout
    sf.add_event(buf, 58.20, sf.make_page_flip(0.24, seed=701), gain=0.16)

    # S8 (64-72s): Tidak ada sting. Biarkan pertanyaannya menggantung.

    buf = np.tanh(buf * 1.04)
    write_stereo_wav(out_wav, buf, buf)


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    vo_events = []
    captions = []

    for sn, s_start, s_end, lead_in, text in SHOTS:
        slot_dur = s_end - s_start
        # Leave >= 3.2s hold after VO in S8 ("Tahan tiga detik terakhir")!
        tail_margin = 3.20 if sn == 8 else 0.35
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
            tempo = min(1.42, raw_dur / max_vo_dur)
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

    # Assemble 72.00s VO track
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
        f"[0:a]volume=1.62[vo];[1:a]volume='{duck_expr}':eval=frame[bgm];[2:a]volume=0.82[sfx];"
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
        "split_at": 35.0,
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
