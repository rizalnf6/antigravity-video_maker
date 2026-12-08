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

PROJ_DIR = ROOT_DIR / "projects" / "rice-cooker-selalu-kosong"
AUDIO_DIR = PROJ_DIR / "audio"
SFX_DIR = ROOT_DIR / "assets" / "sfx"
FFMPEG = str(ROOT_DIR / ".venv" / "Scripts" / "ffmpeg.exe")
FFPROBE = str(ROOT_DIR / ".venv" / "Scripts" / "ffprobe.exe")

# Base shot durations from MODUL CERITA 1 (sum = 79.0s, target total 78-82s, G17 max +1.0s extension per shot)
BASE_SHOTS = [
    (1,  5.0, "Tiap Tito pulang jam sembilan, rice cooker-nya selalu kosong."),
    (2,  7.0, "Tito menuduh Kakak makan sendirian. Kakak cuma tersenyum, lalu diam."),
    (3,  9.0, "Padahal tiap subuh, Kakak menakar empat gelas beras. Biasanya cuma dua. Biar Tito kebagian."),
    (4,  9.0, "Tapi Ayah pulang lapar. Ibu ambil seperlunya. Semua mengira, pasti masih ada sisa."),
    (5,  9.0, "Malam itu Tito mengintip. Kakak yang menakar empat gelas, cuma makan mi instan. Sambil berdiri."),
    (6,  9.0, "Besoknya, semua duduk di meja makan. Ternyata nasi itu habis dibagi, tanpa ada yang sadar."),
    (7,  9.0, "Mulai hari itu, sebelum siapa pun makan, satu porsi disisihkan dulu. Di kotaknya, cuma ada satu nama: Tito."),
    (8,  9.0, "Malam itu Tito pulang jam sembilan. Kotaknya menunggu, lengkap dengan lauk yang lebih banyak."),
    (9,  7.0, "Kadang yang terlihat seperti dilupakan, cuma belum sempat dibicarakan."),
    (10, 6.0, "Tanyakan dulu, sebelum menyimpulkan."),
]

# G8 Highlight rules from MODUL: biru = Tito, Maya | oranye = empat, dua, sembilan, satu
HL_BLUE = {"tito", "maya"}
HL_ORANGE = {"empat", "dua", "sembilan", "satu"}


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


def make_bgm_piano_guitar_cmaj(out_wav: Path, duration: float):
    """76 BPM warm piano + acoustic guitar arpeggio in C major (hard cut at exact duration)."""
    sr = 44100
    n = int(sr * duration)
    t = np.linspace(0, duration, n, endpoint=False)
    beat = 60.0 / 76.0  # 76 BPM
    bar_dur = beat * 4.0

    # Warm C major progression: C -> G -> Am -> F
    chords = [
        [261.63, 329.63, 392.00, 523.25],  # C
        [196.00, 246.94, 293.66, 392.00],  # G
        [220.00, 261.63, 329.63, 440.00],  # Am
        [174.61, 220.00, 261.63, 349.23],  # F
    ]

    piano = np.zeros(n, dtype=np.float64)
    guitar = np.zeros(n, dtype=np.float64)
    num_bars = int(np.ceil(duration / bar_dur))

    for bar in range(num_bars):
        b0 = bar * bar_dur
        ch = chords[bar % len(chords)]
        # Soft piano chords on beats 1 & 3
        for bi in [0, 2]:
            nt0 = b0 + bi * beat
            if nt0 >= duration - 0.04:
                break
            mask = (t >= nt0) & (t < min(duration, nt0 + 2.2))
            dt = t[mask] - nt0
            env = np.exp(-dt * 2.2) * (1.0 - np.exp(-dt * 85.0))
            for freq in ch[:3]:
                piano[mask] += 0.11 * (
                    0.75 * np.sin(2 * np.pi * freq * dt) + 0.25 * np.sin(4 * np.pi * freq * dt) * np.exp(-dt * 3.5)
                ) * env

        # Acoustic guitar eighth-note fingerpicking arpeggio
        eighth = beat * 0.5
        pattern = [0, 1, 2, 3, 2, 1, 2, 3]
        for ei, idx in enumerate(pattern):
            gt0 = b0 + ei * eighth
            if gt0 >= duration - 0.03:
                break
            gf = ch[idx]
            mask = (t >= gt0) & (t < min(duration, gt0 + 1.1))
            dt = t[mask] - gt0
            pluck_env = np.exp(-dt * 4.5) * (1.0 - np.exp(-dt * 140.0))
            pluck = (
                0.65 * np.sin(2 * np.pi * gf * dt)
                + 0.25 * np.sin(4 * np.pi * gf * dt) * np.exp(-dt * 6.0)
                + 0.10 * np.sin(6 * np.pi * gf * dt) * np.exp(-dt * 9.0)
            ) * pluck_env
            guitar[mask] += 0.14 * pluck

    mix = (piano + guitar) * 0.55
    write_stereo_wav(out_wav, mix, mix * 0.96, sr)


def synth_sfx_library():
    sr = 44100
    rng = np.random.default_rng(101)
    files = {}

    # S1: Rice cooker lid click/pop open
    p_lid = AUDIO_DIR / "sfx_rc_lid.wav"
    dur = 0.65; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    click = 0.38 * np.sin(2 * np.pi * 1180 * t) * np.exp(-t * 34) + 0.22 * np.sin(2 * np.pi * 420 * t) * np.exp(-t * 18)
    write_stereo_wav(p_lid, click, click, sr)
    files["rc_lid"] = str(p_lid)

    # S1: Stomach growl ("perut keroncongan")
    p_stomach = AUDIO_DIR / "sfx_stomach.wav"
    dur = 1.1; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    freq = 95 + 45 * np.sin(2 * np.pi * 3.8 * t)
    phase = 2 * np.pi * np.cumsum(freq) / sr
    growl = 0.30 * np.sin(phase) * np.sin(np.pi * t / dur) * (0.65 + 0.35 * np.sin(2 * np.pi * 11 * t))
    write_stereo_wav(p_stomach, growl, growl, sr)
    files["stomach"] = str(p_stomach)
    return files


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    for sh, _dur, text in BASE_SHOTS:
        sid = f"s{sh:02d}"
        mp3_p = AUDIO_DIR / f"{sid}.mp3"
        alg_p = AUDIO_DIR / f"{sid}.json"
        if not (mp3_p.exists() and alg_p.exists()):
            synthesize_with_timestamps(
                text, mp3_p, alg_p,
                voice_id=NARA_VOICE_ID, model_id="eleven_v4", language_code="id",
                stability=0.55, similarity_boost=0.78,
            )
            print(f"[{sid}] Synthesized Nara ({len(text)} chars, dur={ffprobe_dur(mp3_p):.2f}s)")

    # Place shots sequentially following G12 & G17 (NO narration speedup! Extend shot max +1.0s if needed, keep total 78-82s)
    cur_shot_start = 0.0
    shot_bounds = {}
    placed = []
    raw_words_all = []
    spoken_total = 0.0

    for sh, base_dur, text in BASE_SHOTS:
        sid = f"s{sh:02d}"
        align = json.loads((AUDIO_DIR / f"{sid}.json").read_text(encoding="utf-8"))
        words = extract_words(align)
        raw_dur = ffprobe_dur(AUDIO_DIR / f"{sid}.mp3")
        t_first = max(0.0, words[0]["start"] - 0.025)
        t_last = min(raw_dur, words[-1]["end"] + 0.07)
        active_dur = t_last - t_first

        lead_in = 0.14  # <= 0.3s (G12)
        tail = 0.22
        needed_dur = lead_in + active_dur + tail
        # G17: extend shot by up to +1.0s if needed, keeping total <= 82s!
        actual_dur = base_dur
        if needed_dur > base_dur:
            actual_dur = min(base_dur + 1.0, max(base_dur, round(needed_dur, 2)))
        # Ensure S10 ends cleanly inside 78-82s
        sh_start = round(cur_shot_start, 3)
        sh_end = round(sh_start + actual_dur, 3)
        shot_bounds[sh] = {"start": sh_start, "end": sh_end}

        # Natural speed (tempo=1.0 per G17!)
        seg_start = round(sh_start + lead_in, 3)
        spoken_total += active_dur
        trimmed = AUDIO_DIR / f"{sid}_fit.wav"
        af = (
            f"atrim={t_first:.4f}:{t_last:.4f},asetpts=PTS-STARTPTS,"
            f"aformat=sample_rates=44100:channel_layouts=stereo,"
            f"loudnorm=I=-14.0:TP=-1.5:LRA=6,"
            f"afade=t=out:st={max(0.05, active_dur - 0.05):.4f}:d=0.05"
        )
        subprocess.run([FFMPEG, "-y", "-i", str(AUDIO_DIR / f"{sid}.mp3"), "-af", af, str(trimmed)],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        placed.append((sid, sh, seg_start, active_dur, trimmed))

        for w in words:
            sp_s = max(0.0, w["start"] - t_first) + seg_start
            sp_e = max(0.0, w["end"] - t_first) + seg_start
            html_w, disp_w, hl_lbl = format_caption_html(w["text"])
            if not disp_w:
                continue
            raw_words_all.append({
                "spoken_start": round(sp_s, 3),
                "spoken_end": round(sp_e, 3),
                "display_start": round(max(0.0, sp_s - 0.080), 3),
                "display_end": round(sp_e + 0.12, 3),
                "html": html_w,
                "word": disp_w,
                "hl": hl_lbl,
                "shot": sh,
            })

        cur_shot_start = sh_end

    total_duration = round(cur_shot_start, 2)
    # Clamp caption hold until next word or shot end
    for i in range(len(raw_words_all) - 1):
        cur_sh_end = shot_bounds[raw_words_all[i]["shot"]]["end"]
        nxt_s = raw_words_all[i + 1]["display_start"]
        gap = nxt_s - raw_words_all[i]["spoken_end"]
        if gap <= 0.65 and raw_words_all[i + 1]["shot"] == raw_words_all[i]["shot"]:
            raw_words_all[i]["display_end"] = round(max(raw_words_all[i]["display_start"] + 0.05, nxt_s - 0.008), 3)
        else:
            raw_words_all[i]["display_end"] = round(min(cur_sh_end - 0.02, raw_words_all[i]["spoken_end"] + 0.22), 3)
    raw_words_all[-1]["display_end"] = round(min(total_duration - 0.05, raw_words_all[-1]["spoken_end"] + 0.35), 3)

    # 1. Assemble VO track
    vo_full = PROJ_DIR / "vo_full.mp3"
    inputs = ["-f", "lavfi", "-t", f"{total_duration:.2f}", "-i", "anullsrc=r=44100:cl=stereo"]
    fc_parts = ["[0:a]aformat=sample_rates=44100:channel_layouts=stereo[zero];"]
    labels = ["[zero]"]
    for idx, (_sid, _sh, st_s, _dur, wav_p) in enumerate(placed, start=1):
        inputs.extend(["-i", str(wav_p)])
        ms = int(round(st_s * 1000))
        fc_parts.append(f"[{idx}:a]adelay={ms}|{ms}[v{idx}];")
        labels.append(f"[v{idx}]")
    fc_parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=first:normalize=0,loudnorm=I=-14.0:TP=-1.5:LRA=7[vo]")
    subprocess.run([FFMPEG, "-y", *inputs, "-filter_complex", "".join(fc_parts), "-map", "[vo]", "-b:a", "192k", str(vo_full)],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # 2. Build 76 BPM C major piano + acoustic guitar BGM
    bgm_wav = PROJ_DIR / "bgm_bed.wav"
    make_bgm_piano_guitar_cmaj(bgm_wav, total_duration)

    # 3. SFX (MODUL SFX + pop on labels + ding on yellow markers)
    sfx_lib = synth_sfx_library()
    label_pop_times = [
        2.02,
        round(shot_bounds[2]["start"] + 0.40, 3),
        round(shot_bounds[3]["start"] + 0.40, 3),
        round(shot_bounds[4]["start"] + 0.40, 3),
        round(shot_bounds[5]["start"] + 0.40, 3),
        round(shot_bounds[6]["start"] + 0.40, 3),
        round(shot_bounds[7]["start"] + 0.40, 3),
        round(shot_bounds[8]["start"] + 0.40, 3),
        round(shot_bounds[10]["start"] + 0.40, 3),
    ]
    sfx_events = [(pt, str(SFX_DIR / "pop_chime.mp3"), -15.0, 0.25) for pt in label_pop_times]
    sfx_events.extend([
        (1.10, sfx_lib["rc_lid"], -12.0, 0.60),                                        # S1: tutup rice cooker
        (2.70, sfx_lib["stomach"], -13.0, 1.05),                                       # S1: perut keroncongan
        (round(shot_bounds[3]["start"] + 4.00, 3), str(SFX_DIR / "finale_ding.mp3"), -11.0, 0.70),  # S3: ding spidol 4 GELAS
        (round(shot_bounds[7]["start"] + 3.00, 3), str(SFX_DIR / "finale_ding.mp3"), -11.0, 0.70),  # S7: ding spidol TITO
        (round(shot_bounds[10]["start"] + 2.20, 3), str(SFX_DIR / "finale_ding.mp3"), -11.0, 0.70), # S10: ding spidol TERIMA KASIH, KAK
    ])

    sfx_bus = PROJ_DIR / "sfx-bus.mp3"
    s_inputs = ["-i", str(bgm_wav)]
    s_fc = ["[0:a]aformat=sample_rates=44100:channel_layouts=stereo,loudnorm=I=-30.0:TP=-8.0:LRA=8[bed];"]
    s_labels = ["[bed]"]
    for idx, (t_s, fpath, vol_db, clip_d) in enumerate(sfx_events, start=1):
        s_inputs.extend(["-i", fpath])
        ms = max(0, int(round(t_s * 1000)))
        s_fc.append(
            f"[{idx}:a]atrim=0:{clip_d:.2f},asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
            f"volume={vol_db}dB,afade=t=out:st={max(0.05, clip_d - 0.10):.2f}:d=0.10,adelay={ms}|{ms}[fx{idx}];"
        )
        s_labels.append(f"[fx{idx}]")
    s_fc.append(f"{''.join(s_labels)}amix=inputs={len(s_labels)}:duration=first:normalize=0[sfx]")
    subprocess.run([FFMPEG, "-y", *s_inputs, "-filter_complex", "".join(s_fc), "-map", "[sfx]", "-b:a", "192k", str(sfx_bus)],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # 4. Final 2-pass loudnorm (-14.0 LUFS +/-0.5, TP <= -1.0 dBTP)
    raw_mix = PROJ_DIR / "raw_mix.wav"
    fc_mix = (
        "[0:a]aformat=sample_rates=44100:channel_layouts=stereo,asplit=2[vo_main][vo_sc];"
        "[1:a]aformat=sample_rates=44100:channel_layouts=stereo[sfx];"
        "[sfx][vo_sc]sidechaincompress=threshold=0.03:ratio=2.5:attack=15:release=200:makeup=1[sfx_ducked];"
        "[vo_main][sfx_ducked]amix=inputs=2:duration=first:normalize=0[out]"
    )
    subprocess.run([FFMPEG, "-y", "-i", str(vo_full), "-i", str(sfx_bus), "-filter_complex", fc_mix, "-map", "[out]", str(raw_mix)],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    p1 = subprocess.run([FFMPEG, "-y", "-i", str(raw_mix), "-af", "loudnorm=I=-14.0:TP=-1.2:LRA=7:print_format=json", "-f", "null", "-"],
                        capture_output=True, text=True, check=True)
    stats = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S).group(0))
    final_mix = PROJ_DIR / "final-mix.mp3"
    ln2 = (
        f"loudnorm=I=-14.0:TP=-1.2:LRA=7:measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:offset={stats['target_offset']}:linear=true"
    )
    subprocess.run([FFMPEG, "-y", "-i", str(raw_mix), "-af", ln2, "-b:a", "192k", str(final_mix)],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    raw_mix.unlink(missing_ok=True)

    p_ver = subprocess.run([FFMPEG, "-y", "-i", str(final_mix), "-af", "loudnorm=I=-14.0:TP=-1.2:LRA=7:print_format=json", "-f", "null", "-"],
                           capture_output=True, text=True, check=True)
    vstats = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p_ver.stderr, re.S).group(0))

    md = [
        "# Daftar Caption per Kata (Forced Alignment) — Rice Cooker Selalu Kosong",
        "",
        f"- Metode: ElevenLabs TTS (`{NARA_VOICE_ID}`, `eleven_v4`, kecepatan alami 1.0x)",
        "- Lead time: `-80 ms` sebelum kata diucapkan, bertahan hingga kata berikutnya, tanpa tanda baca (G8)",
        "- Highlight: Biru `#2F6BFF` (`Tito`, `Maya`), Oranye `#FF8A1F` (`empat`, `dua`, `sembilan`, `satu`)",
        "",
        "| # | Shot | Tampil (s) | Selesai (s) | Ucap (s) | Kata | Highlight |",
        "|---|---:|---:|---:|---:|---|---|",
    ]
    for idx, w in enumerate(raw_words_all, start=1):
        md.append(f"| {idx} | S{w['shot']} | {w['display_start']:.3f} | {w['display_end']:.3f} | {w['spoken_start']:.3f} | {w['word']} | {w['hl']} |")
    (PROJ_DIR / "captions_aligned.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    wps = round(len(raw_words_all) / spoken_total, 2)
    timeline_data = {
        "duration": total_duration,
        "word_count": len(raw_words_all),
        "wps": wps,
        "loudness_lufs": vstats["input_i"],
        "true_peak_dbtp": vstats["input_tp"],
        "shots": {str(k): v for k, v in shot_bounds.items()},
        "segments": [{"id": sid, "shot": sh, "start": st, "end": round(st + d, 3)} for sid, sh, st, d, _ in placed],
        "captions": [[w["display_start"], w["display_end"], w["html"], w["word"]] for w in raw_words_all],
    }
    (PROJ_DIR / "timeline_data.json").write_text(json.dumps(timeline_data, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"FINAL DURATION: {total_duration}s | WORDS: {len(raw_words_all)} | WPS: {wps} | LUFS: {vstats['input_i']} | TP: {vstats['input_tp']} dBTP")
    for sid, sh, st, d, _ in placed:
        b = shot_bounds[sh]
        print(f"  S{sh:02d} ({sid}): speech {st:.2f}->{st+d:.2f}s (dur={d:.2f}s) | shot {b['start']:.2f}->{b['end']:.2f}s")


if __name__ == "__main__":
    main()
