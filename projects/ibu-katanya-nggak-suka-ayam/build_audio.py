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

PROJ_DIR = ROOT_DIR / "projects" / "ibu-katanya-nggak-suka-ayam"
AUDIO_DIR = PROJ_DIR / "audio"
FFMPEG = str(ROOT_DIR / ".venv" / "Scripts" / "ffmpeg.exe")
FFPROBE = str(ROOT_DIR / ".venv" / "Scripts" / "ffprobe.exe")

# Target MODUL CERITA: 78-82 detik; total 80.70s encloses all 1.0x narration cleanly + 1.09s final hold!
BASE_SHOTS = [
    (1, 7.45, "Setiap ada ayam goreng, Ibu selalu kasih ke Dika. Di piring Ibu, dari dulu, cuma ada sayur."),
    (2, 8.72, "Kalau Dika nawarin, jawabannya selalu sama. Lama-lama Dika percaya, Ibu memang lebih suka bayam daripada ayam goreng."),
    (3, 7.68, "Besoknya, Dika pulang lebih cepat. Dari pintu dapur, dia melihat Ibu belum menyadari kalau dia sudah sampai."),
    (4, 8.16, "Ibu mencuil kulit ayam dan mencicipinya. Dika kenal senyum kecil itu. Dia juga begitu kalau dapat bagian terenak."),
    (5, 8.32, "Ibu menaruh sisa potongannya di piring biru, seperti biasa. Bahkan sebelum Dika duduk, ayam itu sudah disiapkan untuknya."),
    (6, 9.45, "Dika akhirnya bertanya. Ibu mengangguk, agak malu. Katanya, dari kecil dia juga selalu mencari bagian yang paling kriuk."),
    (7, 7.50, "Dika sudah mau mengambil ayamnya seperti biasa. Tapi kali ini, dia berhenti dan membagi potongan itu jadi dua."),
    (8, 7.05, "Bagian yang paling kriuk dia taruh di piring Ibu. Lalu Dika ambil bayam juga, biar lauk mereka sama."),
    (9, 8.48, "Sebelum Dika sempat protes, Ibu mencuil separuh kulitnya. Pelan-pelan, bagian yang kriuk itu balik ke piring Dika."),
    (10, 7.89, "Bayamnya masih ada di piring Ibu. Bedanya, malam itu terdengar kriuk dari kedua sisi meja."),
]

# G8 Highlight rules MODUL: Biru = Dika, Ibu | Oranye = dua
HL_BLUE = {"dika", "ibu"}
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
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def make_bgm_guitar_piano_gmaj(out_wav: Path, duration: float, s2_start: float):
    """74 BPM acoustic guitar + soft piano in G major. Mulai tipis (S1), membuka hangat dari S2."""
    sr = 44100
    n = int(sr * duration)
    beat = 60.0 / 74.0  # 74 BPM exact

    # G major: G, D/F#, Em7, Cmaj7
    chords = [
        (196.00, 246.94, 293.66, 392.00, 493.88),  # G
        (185.00, 220.00, 293.66, 369.99, 440.00),  # D/F#
        (164.81, 246.94, 293.66, 392.00, 493.88),  # Em7
        (130.81, 246.94, 293.66, 329.63, 493.88),  # Cmaj7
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
        # Thin start in S1, fuller warm texture starting S2
        thin_scale = 0.55 if tb < s2_start else 1.0

        # Warm acoustic guitar fingerpicking (eighth notes)
        for sub in (0, 1):
            tg = tb + sub * (beat * 0.5)
            if tg >= duration:
                break
            g_freq = chord[0 if (beat_in_bar == 0 and sub == 0) else 1 + ((b * 2 + sub) % 4)]
            start_s = int(tg * sr)
            dur_s = min(int(0.95 * sr), n - start_s)
            if dur_s <= 0:
                continue
            lt = np.linspace(0, dur_s / sr, dur_s, endpoint=False)
            env = np.minimum(lt / 0.004, 1.0) * np.exp(-lt * 3.6)
            pluck = (
                0.72 * np.sin(2 * np.pi * g_freq * lt)
                + 0.24 * np.sin(4 * np.pi * g_freq * lt) * np.exp(-lt * 2.5)
                + 0.10 * np.sin(6 * np.pi * g_freq * lt) * np.exp(-lt * 5.0)
            ) * env
            pan = 0.58 if sub == 0 else 0.42
            l[start_s:start_s + dur_s] += pluck * 0.056 * thin_scale * (1 - pan)
            r[start_s:start_s + dur_s] += pluck * 0.056 * thin_scale * pan

        # Soft piano pad/chords gently blooming from beat 0 of bar (stronger after S1)
        if tb >= s2_start * 0.5 and beat_in_bar in (0, 2):
            notes = [chord[1], chord[3], chord[4]] if beat_in_bar == 0 else [chord[2], chord[3]]
            for k, freq in enumerate(notes):
                start_s = int((tb + k * 0.025) * sr)
                dur_s = min(int(1.8 * sr), n - start_s)
                if dur_s <= 0:
                    continue
                lt = np.linspace(0, dur_s / sr, dur_s, endpoint=False)
                env = np.minimum(lt / 0.018, 1.0) * np.exp(-lt * 2.1)
                tone = (
                    0.78 * np.sin(2 * np.pi * freq * lt)
                    + 0.22 * np.sin(4 * np.pi * freq * lt)
                ) * env
                pan = 0.40 if k % 2 == 0 else 0.60
                l[start_s:start_s + dur_s] += tone * 0.052 * thin_scale * (1 - pan)
                r[start_s:start_s + dur_s] += tone * 0.052 * thin_scale * pan

    fi = min(n, int(0.85 * sr))
    fade = np.linspace(0, 1, fi)
    l[:fi] *= fade; r[:fi] *= fade
    fo = min(n, int(0.02 * sr))
    taper = np.linspace(1, 0, fo)
    l[-fo:] *= taper; r[-fo:] *= taper
    write_stereo_wav(out_wav, l, r, sr)


def synthesize_sfx_bus(out_wav: Path, duration: float, shots_timeline: dict, label_times: list, crunch_times: list):
    """Grounded SFX per MODUL: chairs/plates, door latch, bag floor, crisp KRIUK bites, tudung, utensils, ladle, paper card."""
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
            sig += harm * np.sin(4 * np.pi * fr * lt)
        sig *= np.minimum(lt / 0.004, 1.0) * np.exp(-lt * (4.2 / dur))
        l[s0:s0 + ds] += sig * amp * (1 - pan)
        r[s0:s0 + ds] += sig * amp * pan

    def add_noise(t0, dur, amp, lp_k=4, pan=0.5, hp=False):
        s0 = int(t0 * sr)
        ds = min(int(dur * sr), n - s0)
        if ds <= 0 or s0 < 0:
            return
        rng = np.random.default_rng(int(t0 * 1000) + 41)
        nz = rng.standard_normal(ds)
        flt = np.convolve(nz, np.ones(max(2, lp_k)) / max(2, lp_k), mode="same")
        if hp and len(flt) > 2:
            flt = np.diff(flt, prepend=flt[0]) * 1.4
        lt = np.linspace(0, ds / sr, ds, endpoint=False)
        env = np.minimum(lt / 0.005, 1.0) * np.exp(-lt * (4.5 / dur))
        l[s0:s0 + ds] += flt * env * amp * (1 - pan)
        r[s0:s0 + ds] += flt * env * amp * pan

    def add_kriuk(t0, pan=0.6):
        """Crisp multi-transient fried chicken skin crunch without clipping peaks!"""
        for off, dur, amp in [(0.00, 0.08, 0.13), (0.07, 0.10, 0.15), (0.15, 0.08, 0.11), (0.21, 0.07, 0.07)]:
            add_noise(t0 + off, dur, amp, lp_k=2, pan=pan, hp=True)
            add_tone(t0 + off, 1850, 950, 0.035, 0.04, pan)

    # Label light pop (G12)
    for t_pop in label_times:
        add_tone(t_pop, 430, 790, 0.06, 0.12, 0.5)

    s = {int(k): v["start"] for k, v in shots_timeline.items()}

    # S1: Kursi bergeser + piring beradu pelan
    add_noise(s[1] + 0.45, 0.38, 0.14, lp_k=14, pan=0.35)
    add_tone(s[1] + 2.40, 2100, 1950, 0.09, 0.08, 0.55)
    # S2: Gesekan piring
    add_noise(s[2] + 1.80, 0.30, 0.10, lp_k=10, pan=0.45)
    # S3: Kait pintu + tas menyentuh lantai
    add_tone(s[3] + 0.35, 760, 480, 0.07, 0.14, 0.25)
    add_tone(s[3] + 2.10, 145, 75, 0.18, 0.20, 0.30)
    add_noise(s[3] + 2.10, 0.14, 0.12, lp_k=12, pan=0.30)
    # S4: Kriuk kulit ayam
    add_kriuk(crunch_times["s4"], pan=0.65)
    # S5: Tudung saji diletakkan + kertas menyentuh meja
    add_noise(s[5] + 2.20, 0.22, 0.12, lp_k=8, pan=0.42)
    add_noise(s[5] + 3.60, 0.16, 0.10, lp_k=4, pan=0.45, hp=True)
    # S6: Sendok berhenti mengaduk / desis panci pelan
    add_tone(s[6] + 1.10, 1680, 1540, 0.08, 0.08, 0.65)
    # S7: Tudung terangkat + garpu mengetuk piring
    add_noise(s[7] + 0.55, 0.24, 0.10, lp_k=8, pan=0.38)
    add_tone(s[7] + 3.40, 2250, 2150, 0.08, 0.10, 0.42)
    # S8: Garpu dan sendok menyentuh piring
    add_tone(s[8] + 1.40, 1980, 1840, 0.08, 0.09, 0.55)
    add_tone(s[8] + 3.60, 1860, 1780, 0.08, 0.08, 0.40)
    # S9: Kriuk singkat + garpu beradu pelan
    add_kriuk(s[9] + 2.40, pan=0.58)
    add_tone(s[9] + 4.30, 2080, 1980, 0.08, 0.08, 0.45)
    # S10: Dua gigitan renyah bergantian + tawa kecil hangat (non-singing soft chuckle)
    add_kriuk(crunch_times["s10_a"], pan=0.62)
    add_kriuk(crunch_times["s10_b"], pan=0.38)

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
        needed = rec["raw_dur"] + (1.16 if sn == 10 else 0.16)
        if needed > req_dur:
            req_dur = round(needed + 0.02, 2)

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

    label_times = [
        shots_timeline["1"]["start"] + 2.05,  # IBU SELALU PILIH SAYUR
        shots_timeline["3"]["start"] + 0.80,  # PULANG SEBELUM MAKAN
    ]
    crunch_times = {
        "s4":    shots_timeline["4"]["start"] + 2.35,
        "s10_a": shots_timeline["10"]["start"] + 3.40,
        "s10_b": shots_timeline["10"]["start"] + 4.35,
    }

    bgm_wav = PROJ_DIR / "bgm_bed.wav"
    sfx_wav = PROJ_DIR / "sfx_bus.wav"
    sfx_mp3 = PROJ_DIR / "sfx-bus.mp3"
    make_bgm_guitar_piano_gmaj(bgm_wav, total_duration, shots_timeline["2"]["start"])
    synthesize_sfx_bus(sfx_wav, total_duration, shots_timeline, label_times, crunch_times)
    subprocess.run([FFMPEG, "-y", "-i", str(sfx_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(sfx_mp3)], check=True, capture_output=True)

    # Duck >=14 dB during narration, AND deep duck (-24 dB = 0.04) around KRIUK beats in S4 & S10 per MODUL!
    nar_conds = "+".join(
        f"between(t,{max(0, e['abs_start'] - 0.12):.2f},{min(total_duration, e['abs_end'] + 0.16):.2f})"
        for e in all_speech_events
    )
    kriuk_conds = "+".join([
        f"between(t,{crunch_times['s4'] - 0.08:.2f},{crunch_times['s4'] + 0.42:.2f})",
        f"between(t,{crunch_times['s10_a'] - 0.08:.2f},{crunch_times['s10_b'] + 0.42:.2f})",
    ])
    duck_expr = f"if({kriuk_conds}, 0.04, if({nar_conds}, 0.13, 0.72))"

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
        "crunch_times": crunch_times,
        "segments": [{"id": e["id"], "shot": e["shot"], "start": e["abs_start"], "end": e["abs_end"]} for e in all_speech_events],
        "captions": captions,
    }, ensure_ascii=False, indent=2), encoding="utf-8")

    md = [
        "# Daftar Caption per Kata (Forced Alignment) — Ibu Katanya Nggak Suka Ayam\n",
        "- Metode: ElevenLabs TTS (`kpuGiOkiaFKT5KG9iFbD`, `eleven_v4`, kecepatan alami 1.0x)",
        "- Lead time: `-80 ms` sebelum kata diucapkan, bertahan hingga kata berikutnya, tanpa tanda baca (G8)",
        "- Highlight: Biru `#2F6BFF` (`Dika`, `Ibu`), Oranye `#FF8A1F` (`dua`)\n",
        "| # | Shot | Tampil (s) | Selesai (s) | Ucap (s) | Kata | Highlight |",
        "|---|---:|---:|---:|---:|---|---|",
    ]
    for c in captions:
        md.append(f"| {c['idx']} | S{c['shot']} | {c['tampil']:.3f} | {c['selesai']:.3f} | {c['ucap']:.3f} | {c['kata']} | {c['hl']} |")
    (PROJ_DIR / "captions_aligned.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    print(f"\nFINAL DURATION: {total_duration:.2f}s | WORDS: {len(captions)} | WPS: {wps} | LUFS: {final_stats['input_i']} | TP: {final_stats['input_tp']} dBTP")


if __name__ == "__main__":
    main()
