import base64
import json
import re
import shutil
import subprocess
import wave
from pathlib import Path
import numpy as np

PROJ_DIR = Path(r"e:\agentic_video\projects\sepatu-ayah-masih-yang-itu")
AUDIO_DIR = PROJ_DIR / "audio"
SFX_DIR = Path(r"e:\agentic_video\assets\sfx")
FFMPEG = r"e:\agentic_video\.venv\Scripts\ffmpeg.exe"
FFPROBE = r"e:\agentic_video\.venv\Scripts\ffprobe.exe"
EL_BIN = shutil.which("elevenlabs") or r"C:\Users\rizal\AppData\Roaming\npm\elevenlabs.cmd"

# ElevenLabs voice verified on authenticated account (Indonesian, eleven_v4)
VOICE_ID = "kpuGiOkiaFKT5KG9iFbD"
MODEL_ID = "eleven_v4"

# Hard shot boundaries (total = 82.00s, strictly inside 81-83s spec!)
SHOT_BOUNDS = {
    1:  {"start": 0.0,  "end": 5.0},
    2:  {"start": 5.0,  "end": 13.0},
    3:  {"start": 13.0, "end": 22.0},
    4:  {"start": 22.0, "end": 31.0},
    5:  {"start": 31.0, "end": 40.0},
    6:  {"start": 40.0, "end": 49.0},
    7:  {"start": 49.0, "end": 57.0},
    8:  {"start": 57.0, "end": 65.0},
    9:  {"start": 65.0, "end": 72.0},
    10: {"start": 72.0, "end": 78.0},
    11: {"start": 78.0, "end": 82.0},
}
TOTAL_DURATION = 82.00

# Exact verbatim 177-word narration segments across 11 shots.
# Each shot starts <= 0.3s after shot start (G12).
# Mandatory pauses:
#   - S6: 1.2s BEFORE "nanti dulu" (and BGM drops -30dB during that pause)
#   - S10: 1.0s BEFORE "Dan dia melambai, bangga."
SEGMENTS = [
    ("s01",  1, "Tiap pagi, Bima minta turun jauh dari gerbang. Malu dilihat teman."),
    ("s02",  2, "Ayahnya narik ojek, dari jam setengah lima pagi sampai jam sepuluh malam. Tujuh hari seminggu. Tanpa libur."),
    ("s03",  3, "Saat ambil rapor, Ayah datang langsung dari narik. Bajunya kusut, tangannya masih berminyak. Teman-teman Bima tertawa. Bima cuma menunduk."),
    ("s04",  4, "Malam itu Bima meledak. Kenapa Ayah tidak seperti ayah temannya? Ayah cuma menjawab pelan, maaf, Nak. Lalu kembali makan."),
    ("s05",  5, "Bima baru sadar, sepatu Ayah sudah empat tahun belum diganti. Ditambal lakban, supaya anaknya tetap bisa sekolah. Kakinya sering pegal."),
    ("s06a", 6, "Di buku catatan Ayah, dua puluh ribu disisihkan untuk uang sekolah Bima. Satu baris kecil, sepatu Ayah,"),
    ("s06b", 6, "nanti dulu."),
    ("s07",  7, "Tengah malam, hujan deras. Bima mencari Ayah ke pangkalan. Ayah tertidur di atas motor, nasi bungkusnya belum dimakan."),
    ("s08",  8, "Bima menaruh jaketnya di bahu Ayah. Ayah terbangun, kaget. Bima memeluknya erat, dan minta maaf berulang kali."),
    ("s09",  9, "Seminggu kemudian, Bima memberi kotak sepatu. Dari tabungan uang jajannya sendiri. Tulisannya sederhana, untuk Ayah."),
    ("s10a", 10, "Pagi itu, Bima minta diturunkan tepat di depan gerbang."),
    ("s10b", 10, "Dan dia melambai, bangga."),
    ("s11",  11, "Ayah jarang bilang lelah. Bilang terima kasih hari ini."),
]

# G8 STRICT HIGHLIGHT RULES:
# Blue #2F6BFF ONLY for person names (Bima, Rafi)
# Orange #FF8A1F ONLY for numbers/quantities (setengah lima, sepuluh, tujuh, empat, dua puluh ribu, seminggu)
HL_BLUE = {"bima", "rafi"}
HL_ORANGE = {"setengah", "lima", "sepuluh", "tujuh", "empat", "dua", "puluh", "ribu", "seminggu"}


def ffprobe_dur(path: Path) -> float:
    r = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(r.stdout.strip())


def synth_elevenlabs(seg_id: str, text: str):
    mp3_path = AUDIO_DIR / f"{seg_id}.mp3"
    align_path = AUDIO_DIR / f"{seg_id}.json"
    if mp3_path.exists() and align_path.exists():
        return
    cmd = [
        EL_BIN, "text-to-speech", "convert_with_timestamps",
        "--voice-id", VOICE_ID,
        "--model-id", MODEL_ID,
        "--language-code", "id",
        "--text", text,
        "--voice-settings.stability", "0.58",
        "--voice-settings.similarity-boost", "0.78",
        "--format", "json",
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8")
    if res.returncode != 0:
        raise RuntimeError(f"ElevenLabs error on {seg_id}: {res.stderr.strip() or res.stdout.strip()}")
    payload = json.loads(res.stdout)
    mp3_path.write_bytes(base64.b64decode(payload["audio_base64"]))
    align_path.write_text(json.dumps(payload["alignment"], ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[{seg_id}] Synthesized ElevenLabs ({len(text)} chars, dur={ffprobe_dur(mp3_path):.2f}s)")


def extract_words_from_alignment(align: dict) -> list[dict]:
    """Convert ElevenLabs character-level forced alignment into exact per-word start/end times."""
    chars = align["characters"]
    starts = align["character_start_times_seconds"]
    ends = align["character_end_times_seconds"]

    words = []
    cur_chars = []
    cur_start = None
    cur_end = None

    for ch, s, e in zip(chars, starts, ends):
        if ch.isspace():
            if cur_chars:
                words.append({"text": "".join(cur_chars), "start": cur_start, "end": cur_end})
                cur_chars = []
                cur_start = None
                cur_end = None
        else:
            if not cur_chars:
                cur_start = s
            cur_chars.append(ch)
            cur_end = e
    if cur_chars:
        words.append({"text": "".join(cur_chars), "start": cur_start, "end": cur_end})
    return words


def strip_punct_word(word: str) -> str:
    return re.sub(r"^[^\w]+|[^\w]+$", "", word)


def format_caption_html(raw_word: str):
    clean_disp = strip_punct_word(raw_word)
    if not clean_disp:
        return "", "", "-"
    key = clean_disp.lower()
    if key in HL_BLUE:
        return f'<span class="hl-blue">{clean_disp}</span>', clean_disp, "Biru (#2F6BFF)"
    if key in HL_ORANGE:
        return f'<span class="hl-orange">{clean_disp}</span>', clean_disp, "Oranye (#FF8A1F)"
    return clean_disp, clean_disp, "-"


def write_stereo_wav(path: Path, left: np.ndarray, right: np.ndarray, sr: int = 44100):
    stereo = np.stack([np.clip(left, -0.95, 0.95), np.clip(right, -0.95, 0.95)], axis=1)
    pcm = (stereo * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr); wf.writeframes(pcm.tobytes())


def make_bgm_d_minor_to_f_major(out_wav: Path, duration: float, s6_pause_start: float):
    """
    68 BPM soft piano + thin cello (within 66-72 BPM spec):
    - D minor (Dm -> Bb -> Gm -> A7) for Shots 1-9
    - Modulates to F major (F -> C -> Bb -> F) starting Shot 10 (72.0s)!
    - Drops -30 dB (0.0316x) for 1.2s during Shot 6 pause before 'nanti dulu'!
    - Hard cut at exact end (82.00s)!
    """
    sr = 44100
    n = int(sr * duration)
    t = np.linspace(0, duration, n, endpoint=False)
    beat = 60.0 / 68.0  # 68 BPM
    bar_dur = beat * 4.0

    chords_dm = [
        [146.83, 220.00, 293.66, 349.23],  # Dm
        [116.54, 174.61, 233.08, 293.66],  # Bb
        [196.00, 233.08, 293.66, 392.00],  # Gm
        [110.00, 164.81, 220.00, 277.18],  # A7
    ]
    chords_fmaj = [
        [174.61, 220.00, 261.63, 349.23],  # F
        [130.81, 196.00, 261.63, 329.63],  # C
        [116.54, 174.61, 233.08, 293.66],  # Bb
        [174.61, 261.63, 329.63, 392.00],  # Fadd9
    ]

    s10_start = SHOT_BOUNDS[10]["start"]
    piano = np.zeros(n, dtype=np.float64)
    cello = np.zeros(n, dtype=np.float64)
    num_bars = int(np.ceil(duration / bar_dur))

    for bar in range(num_bars):
        bar_t0 = bar * bar_dur
        use_major = bar_t0 >= (s10_start - 0.35)
        ch = chords_fmaj[bar % len(chords_fmaj)] if use_major else chords_dm[bar % len(chords_dm)]
        for bi in range(4):
            nt0 = bar_t0 + bi * beat
            if nt0 >= duration - 0.05:
                break
            freq = ch[bi % len(ch)]
            mask = (t >= nt0) & (t < min(duration, nt0 + 2.4))
            dt = t[mask] - nt0
            env = np.exp(-dt * 2.1) * (1.0 - np.exp(-dt * 85.0))
            tone = (
                0.72 * np.sin(2 * np.pi * freq * dt)
                + 0.20 * np.sin(2 * np.pi * freq * 2.0 * dt) * np.exp(-dt * 3.0)
                + 0.08 * np.sin(2 * np.pi * freq * 3.0 * dt) * np.exp(-dt * 5.0)
            ) * env
            piano[mask] += 0.24 * tone

        # Thin warm cello pad (root + 5th harmonic warmth)
        mask_b = (t >= bar_t0) & (t < min(duration, bar_t0 + bar_dur))
        dt_b = t[mask_b] - bar_t0
        pad_env = np.sin(np.pi * np.clip(dt_b / bar_dur, 0, 1)) ** 0.72
        cello_root = ch[0] * 0.5
        pad = (
            0.55 * np.sin(2 * np.pi * cello_root * dt_b)
            + 0.28 * np.sin(2 * np.pi * cello_root * 2.0 * dt_b)
            + 0.17 * np.sin(2 * np.pi * ch[1] * dt_b)
        ) * pad_env
        cello[mask_b] += (0.18 if use_major else 0.13) * pad

    dyn = np.ones(n, dtype=np.float64) * 0.65
    dyn[t >= s10_start] = 0.85

    # STRICT -30 dB dip (0.0316x) during 1.2s Shot 6 pause before "nanti dulu"!
    dip_a = s6_pause_start
    dip_b = s6_pause_start + 1.20
    dip_mask = (t >= dip_a) & (t <= dip_b)
    dyn[dip_mask] *= 0.0316
    ramp_in = (t >= dip_a - 0.08) & (t < dip_a)
    if np.any(ramp_in):
        u = (t[ramp_in] - (dip_a - 0.08)) / 0.08
        dyn[ramp_in] *= (1.0 - u) + 0.0316 * u
    ramp_out = (t > dip_b) & (t <= dip_b + 0.18)
    if np.any(ramp_out):
        u = (t[ramp_out] - dip_b) / 0.18
        dyn[ramp_out] *= 0.0316 * (1.0 - u) + u

    mix = (piano + cello) * dyn * 0.45
    write_stereo_wav(out_wav, mix, mix * 0.97, sr)


def synth_sfx_library():
    sr = 44100
    rng = np.random.default_rng(77)
    files = {}

    # 1. Motor idle + morning birds (S1)
    p_moto_idle = AUDIO_DIR / "sfx_moto_idle.wav"
    dur = 4.8; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    putt = (0.28 * np.sin(2 * np.pi * 58 * t) + 0.18 * np.sin(2 * np.pi * 116 * t)) * (0.55 + 0.45 * np.sin(2 * np.pi * 11 * t))
    birds = np.zeros(n)
    for bt in [0.6, 1.8, 3.1, 4.0]:
        m = (t >= bt) & (t < bt + 0.25)
        dt = t[m] - bt
        birds[m] += 0.18 * np.sin(2 * np.pi * (2600 + 900 * np.sin(2 * np.pi * 14 * dt)) * dt) * np.sin(np.pi * dt / 0.25)
    sig = (putt * 0.42 + birds) * np.minimum(1.0, t / 0.2) * np.minimum(1.0, (dur - t) / 0.3)
    write_stereo_wav(p_moto_idle, sig, sig * 0.95, sr)
    files["moto_idle"] = str(p_moto_idle)

    # 2. Motor starter + idle (S2)
    p_start = AUDIO_DIR / "sfx_moto_starter.wav"
    dur = 2.6; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    crank = np.zeros(n)
    m1 = t < 0.75
    crank[m1] = 0.25 * np.sin(2 * np.pi * 190 * t[m1]) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t[m1]))
    m2 = t >= 0.65
    crank[m2] += 0.24 * np.sin(2 * np.pi * 64 * t[m2]) * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * t[m2]))
    write_stereo_wav(p_start, crank * np.minimum(1.0, (dur - t) / 0.25), crank * np.minimum(1.0, (dur - t) / 0.25), sr)
    files["moto_start"] = str(p_start)

    # 3. Ceramic hallway footsteps + short Rafi chuckle without words (S3)
    p_hall = AUDIO_DIR / "sfx_hall_steps.wav"
    dur = 3.0; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    sig = np.zeros(n)
    for st0 in [0.15, 0.72, 1.30, 1.88, 2.45]:
        m = (t >= st0) & (t < st0 + 0.10)
        dt = t[m] - st0
        sig[m] += 0.36 * np.sin(2 * np.pi * 520 * dt) * np.exp(-dt * 38) + rng.normal(0, 0.10, int(np.sum(m))) * np.exp(-dt * 30)
    write_stereo_wav(p_hall, sig, sig, sr)
    files["hall_steps"] = str(p_hall)

    p_laugh = AUDIO_DIR / "sfx_chuckle.wav"
    dur = 1.0; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    sig = np.zeros(n)
    for ct in [0.10, 0.34, 0.58]:
        m = (t >= ct) & (t < ct + 0.14)
        dt = t[m] - ct
        sig[m] += 0.22 * np.sin(2 * np.pi * (240 - 45 * dt) * dt) * np.sin(np.pi * dt / 0.14)
    write_stereo_wav(p_laugh, sig, sig, sr)
    files["chuckle"] = str(p_laugh)

    # 4. Small fan hum + spoon clink on rice paper (S4)
    p_fan = AUDIO_DIR / "sfx_fan_spoon.wav"
    dur = 7.5; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    fan = np.convolve(rng.normal(0, 1, n), np.ones(140) / 140.0, mode="same") * 0.18 + 0.06 * np.sin(2 * np.pi * 105 * t)
    for st0 in [1.2, 6.2]:
        m = (t >= st0) & (t < st0 + 0.16)
        dt = t[m] - st0
        fan[m] += 0.24 * np.sin(2 * np.pi * 2350 * dt) * np.exp(-dt * 18)
    write_stereo_wav(p_fan, fan * np.minimum(1.0, (dur - t) / 0.3), fan * np.minimum(1.0, (dur - t) / 0.3), sr)
    files["fan_spoon"] = str(p_fan)

    # 5. Duct tape rip + night crickets (S5)
    p_tape = AUDIO_DIR / "sfx_tape_crickets.wav"
    dur = 7.5; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    rip = np.zeros(n)
    m_rip = (t >= 1.1) & (t < 1.85)
    dt_r = t[m_rip] - 1.1
    rip[m_rip] = np.convolve(rng.normal(0, 1, int(np.sum(m_rip))), np.ones(6) / 6.0, mode="same") * 0.32 * np.sin(np.pi * dt_r / 0.75)
    for k in range(10):
        c0 = 0.4 + k * 0.70
        m = (t >= c0) & (t < c0 + 0.22)
        dt = t[m] - c0
        rip[m] += 0.11 * np.sin(2 * np.pi * 4300 * dt) * (0.5 + 0.5 * np.sin(2 * np.pi * 24 * dt)) * np.sin(np.pi * dt / 0.22)
    write_stereo_wav(p_tape, rip, rip * 0.94, sr)
    files["tape_crickets"] = str(p_tape)

    # 6. Page turn (S6)
    p_page = AUDIO_DIR / "sfx_page_turn.wav"
    dur = 0.7; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    sig = np.convolve(rng.normal(0, 1, n), np.ones(18) / 18.0, mode="same") * 0.28 * np.sin(np.pi * t / dur)
    write_stereo_wav(p_page, sig, sig, sr)
    files["page_turn"] = str(p_page)

    # 7. Rain + distant thunder + tarp water drops (S7) & softer rain + cloth rustle (S8)
    p_rain = AUDIO_DIR / "sfx_rain_thunder.wav"
    dur = 8.0; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    rain = np.convolve(rng.normal(0, 1, n), np.ones(14) / 14.0, mode="same") * 0.22
    m_th = (t >= 2.2) & (t < 4.5)
    dt_th = t[m_th] - 2.2
    rain[m_th] += np.convolve(rng.normal(0, 1, int(np.sum(m_th))), np.ones(220) / 220.0, mode="same") * 0.38 * np.sin(np.pi * dt_th / 2.3)
    for dt0 in [0.8, 1.9, 3.3, 4.9, 6.1, 7.1]:
        m = (t >= dt0) & (t < dt0 + 0.08)
        dt = t[m] - dt0
        rain[m] += 0.22 * np.sin(2 * np.pi * 1150 * dt) * np.exp(-dt * 45)
    write_stereo_wav(p_rain, rain, rain * 0.95, sr)
    files["rain_thunder"] = str(p_rain)

    p_rain_soft = AUDIO_DIR / "sfx_rain_cloth.wav"
    dur = 7.8; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    sig = np.convolve(rng.normal(0, 1, n), np.ones(18) / 18.0, mode="same") * 0.14
    for ct in [0.6, 3.2]:
        m = (t >= ct) & (t < ct + 0.9)
        dt = t[m] - ct
        sig[m] += np.convolve(rng.normal(0, 1, int(np.sum(m))), np.ones(32) / 32.0, mode="same") * 0.26 * np.sin(np.pi * dt / 0.9)
    write_stereo_wav(p_rain_soft, sig, sig * 0.94, sr)
    files["rain_cloth"] = str(p_rain_soft)

    # 8. Raffia pull + cardboard box open (S9)
    p_box = AUDIO_DIR / "sfx_box_open.wav"
    dur = 2.4; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    sig = np.zeros(n)
    m1 = (t >= 0.15) & (t < 0.75)
    sig[m1] = np.convolve(rng.normal(0, 1, int(np.sum(m1))), np.ones(10) / 10.0, mode="same") * 0.26 * np.sin(np.pi * (t[m1] - 0.15) / 0.60)
    m2 = (t >= 1.15) & (t < 2.05)
    sig[m2] = np.convolve(rng.normal(0, 1, int(np.sum(m2))), np.ones(28) / 28.0, mode="same") * 0.30 * np.sin(np.pi * (t[m2] - 1.15) / 0.90)
    write_stereo_wav(p_box, sig, sig, sr)
    files["box_open"] = str(p_box)

    # 9. Motor stop + morning birds (S10)
    p_stop = AUDIO_DIR / "sfx_moto_stop.wav"
    dur = 4.2; n = int(sr * dur); t = np.linspace(0, dur, n, endpoint=False)
    sig = np.zeros(n)
    m1 = t < 1.1
    sig[m1] = 0.22 * np.sin(2 * np.pi * (70 - 25 * t[m1]) * t[m1]) * (1.0 - t[m1] / 1.1)
    for bt in [1.4, 2.4, 3.3]:
        m = (t >= bt) & (t < bt + 0.24)
        dt = t[m] - bt
        sig[m] += 0.20 * np.sin(2 * np.pi * (2700 + 800 * np.sin(2 * np.pi * 15 * dt)) * dt) * np.sin(np.pi * dt / 0.24)
    write_stereo_wav(p_stop, sig, sig, sr)
    files["moto_stop"] = str(p_stop)

    return files


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    for seg_id, _sh, text in SEGMENTS:
        synth_elevenlabs(seg_id, text)

    # Group segments by shot and compute tempo fit so each shot starts <=0.22s & never overflows shot cut!
    by_shot = {}
    for seg_id, sh, text in SEGMENTS:
        by_shot.setdefault(sh, []).append((seg_id, text))

    placed = []
    raw_words_all = []
    spoken_total_dur = 0.0
    s6_pause_start = 45.2

    for sh in range(1, 12):
        sh_start = SHOT_BOUNDS[sh]["start"]
        sh_end = SHOT_BOUNDS[sh]["end"]
        sh_dur = sh_end - sh_start
        items = by_shot[sh]

        # Measure raw spoken durations from forced-alignment last word end (trim leading/trailing silence)
        seg_infos = []
        for seg_id, text in items:
            align = json.loads((AUDIO_DIR / f"{seg_id}.json").read_text(encoding="utf-8"))
            words = extract_words_from_alignment(align)
            raw_dur = ffprobe_dur(AUDIO_DIR / f"{seg_id}.mp3")
            t_first = max(0.0, words[0]["start"] - 0.03)
            t_last = min(raw_dur, words[-1]["end"] + 0.07)
            seg_infos.append((seg_id, text, words, t_first, t_last, t_last - t_first))

        lead_in = 0.16  # <= 0.30s after shot starts (G12)
        tail_margin = 0.22
        mandatory_gap = 1.20 if sh == 6 else (1.05 if sh == 10 else 0.0)
        avail_speech = sh_dur - lead_in - tail_margin - mandatory_gap
        sum_speech = sum(x[5] for x in seg_infos)

        # Fit speech cleanly inside shot window while staying within 2.0-2.6 wps!
        tempo = 1.0
        if sum_speech > avail_speech:
            tempo = min(1.38, sum_speech / max(0.4, avail_speech))
        else:
            # Check if speaking rate would be < 2.05 wps
            n_words = sum(len(x[2]) for x in seg_infos)
            if (n_words / max(0.2, sum_speech)) < 2.05:
                tempo = max(1.0, (2.12 * sum_speech) / max(1, n_words))
                tempo = min(tempo, sum_speech / max(0.4, avail_speech) if sum_speech > avail_speech else 1.22)

        cur_t = sh_start + lead_in
        for idx, (seg_id, text, words, t_first, t_last, active_raw) in enumerate(seg_infos):
            if idx == 1 and mandatory_gap > 0:
                if sh == 6:
                    s6_pause_start = round(cur_t, 3)
                cur_t += mandatory_gap

            scaled_dur = active_raw / tempo
            spoken_total_dur += scaled_dur
            trimmed = AUDIO_DIR / f"{seg_id}_fit.wav"

            af = (
                f"atrim={t_first:.4f}:{t_last:.4f},asetpts=PTS-STARTPTS,"
                f"atempo={tempo:.4f},"
                f"aformat=sample_rates=44100:channel_layouts=stereo,"
                f"loudnorm=I=-14.0:TP=-1.5:LRA=6,"
                f"afade=t=out:st={max(0.05, scaled_dur - 0.05):.4f}:d=0.05"
            )
            subprocess.run(
                [FFMPEG, "-y", "-i", str(AUDIO_DIR / f"{seg_id}.mp3"), "-af", af, str(trimmed)],
                check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
            placed.append((seg_id, sh, round(cur_t, 3), round(scaled_dur, 3), tempo, trimmed))

            for w in words:
                sp_s = max(0.0, (w["start"] - t_first) / tempo) + cur_t
                sp_e = max(0.0, (w["end"] - t_first) / tempo) + cur_t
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

            cur_t += scaled_dur

    # Hold each caption word until next word's display_start (unless pause > 0.65s or shot cut!)
    for i in range(len(raw_words_all) - 1):
        cur_sh_end = SHOT_BOUNDS[raw_words_all[i]["shot"]]["end"]
        nxt_s = raw_words_all[i + 1]["display_start"]
        gap = nxt_s - raw_words_all[i]["spoken_end"]
        if gap <= 0.65 and raw_words_all[i + 1]["shot"] == raw_words_all[i]["shot"]:
            raw_words_all[i]["display_end"] = round(max(raw_words_all[i]["display_start"] + 0.05, nxt_s - 0.008), 3)
        else:
            raw_words_all[i]["display_end"] = round(min(cur_sh_end - 0.02, raw_words_all[i]["spoken_end"] + 0.22), 3)
    raw_words_all[-1]["display_end"] = round(min(TOTAL_DURATION - 0.05, raw_words_all[-1]["spoken_end"] + 0.35), 3)

    # 1. Assemble full narration track
    vo_full = PROJ_DIR / "vo_full.mp3"
    inputs = ["-f", "lavfi", "-t", f"{TOTAL_DURATION:.2f}", "-i", "anullsrc=r=44100:cl=stereo"]
    fc_parts = ["[0:a]aformat=sample_rates=44100:channel_layouts=stereo[zero];"]
    labels = ["[zero]"]
    for idx, (_sid, _sh, st_s, _dur, _tmp, wav_p) in enumerate(placed, start=1):
        inputs.extend(["-i", str(wav_p)])
        ms = int(round(st_s * 1000))
        fc_parts.append(f"[{idx}:a]adelay={ms}|{ms}[v{idx}];")
        labels.append(f"[v{idx}]")
    fc_parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=first:normalize=0,loudnorm=I=-14.0:TP=-1.5:LRA=7[vo]")
    subprocess.run(
        [FFMPEG, "-y", *inputs, "-filter_complex", "".join(fc_parts), "-map", "[vo]", "-b:a", "192k", str(vo_full)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )

    # 2. Build BGM (68 BPM Dm -> Fmaj at S10, -30 dB dip during S6 pause, hard cut at 82.00s)
    bgm_wav = PROJ_DIR / "bgm_bed.wav"
    make_bgm_d_minor_to_f_major(bgm_wav, TOTAL_DURATION, s6_pause_start)

    # 3. Build SFX events strictly per spec (pop on labels + ding on marker + per-shot SFX)
    sfx_lib = synth_sfx_library()
    label_pop_times = [
        2.00, 5.50, 9.00, 14.00, 17.00, 23.00, 31.50, 36.00,
        40.50, 45.00, 49.50, 50.00, 58.00, 65.50, 72.50, 78.30, 79.50,
    ]
    sfx_events = [(pt, str(SFX_DIR / "pop_chime.mp3"), -15.0, 0.25) for pt in label_pop_times]
    sfx_events.extend([
        (0.05,  sfx_lib["moto_idle"],     -15.0, 4.70),  # S1: mesin motor idle, burung pagi
        (5.10,  sfx_lib["moto_start"],    -14.0, 2.50),  # S2: starter motor
        (8.20,  str(SFX_DIR / "finale_ding.mp3"), -11.0, 0.70),  # S2: ding spidol
        (13.10, sfx_lib["hall_steps"],    -13.0, 2.90),  # S3: langkah lantai keramik
        (17.80, sfx_lib["chuckle"],       -13.0, 0.90),  # S3: tawa singkat Rafi tanpa kata
        (22.10, sfx_lib["fan_spoon"],     -15.0, 7.30),  # S4: kipas angin & sendok
        (31.10, sfx_lib["tape_crickets"], -14.0, 7.30),  # S5: lakban ditarik & jangkrik
        (42.50, sfx_lib["page_turn"],     -12.0, 0.68),  # S6: halaman dibalik
        (44.00, str(SFX_DIR / "finale_ding.mp3"), -11.0, 0.70),  # S6: ding spidol
        (49.05, sfx_lib["rain_thunder"],  -15.0, 7.90),  # S7: hujan, petir jauh, tetes terpal
        (57.05, sfx_lib["rain_cloth"],    -15.0, 7.70),  # S8: hujan melembut, kain bergesek
        (65.80, sfx_lib["box_open"],      -13.0, 2.30),  # S9: tali rafia & kardus dibuka
        (67.80, str(SFX_DIR / "finale_ding.mp3"), -11.0, 0.70),  # S9: ding spidol
        (72.05, sfx_lib["moto_stop"],     -14.0, 4.10),  # S10: motor berhenti, burung pagi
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
    subprocess.run(
        [FFMPEG, "-y", *s_inputs, "-filter_complex", "".join(s_fc), "-map", "[sfx]", "-b:a", "192k", str(sfx_bus)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )

    # 4. Final 2-pass loudnorm strictly to -14.0 LUFS (+/-0.5) & <= -1.0 dBTP (zero clipping)
    raw_mix = PROJ_DIR / "raw_mix.wav"
    fc_mix = (
        "[0:a]aformat=sample_rates=44100:channel_layouts=stereo,asplit=2[vo_main][vo_sc];"
        "[1:a]aformat=sample_rates=44100:channel_layouts=stereo[sfx];"
        "[sfx][vo_sc]sidechaincompress=threshold=0.03:ratio=2.5:attack=15:release=200:makeup=1[sfx_ducked];"
        "[vo_main][sfx_ducked]amix=inputs=2:duration=first:normalize=0[out]"
    )
    subprocess.run(
        [FFMPEG, "-y", "-i", str(vo_full), "-i", str(sfx_bus), "-filter_complex", fc_mix, "-map", "[out]", str(raw_mix)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )

    p1 = subprocess.run(
        [FFMPEG, "-y", "-i", str(raw_mix), "-af", "loudnorm=I=-14.0:TP=-1.2:LRA=7:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    stats = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S).group(0))
    final_mix = PROJ_DIR / "final-mix.mp3"
    ln2 = (
        f"loudnorm=I=-14.0:TP=-1.2:LRA=7:measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:offset={stats['target_offset']}:linear=true"
    )
    subprocess.run(
        [FFMPEG, "-y", "-i", str(raw_mix), "-af", ln2, "-b:a", "192k", str(final_mix)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    raw_mix.unlink(missing_ok=True)

    p_ver = subprocess.run(
        [FFMPEG, "-y", "-i", str(final_mix), "-af", "loudnorm=I=-14.0:TP=-1.2:LRA=7:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    vstats = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p_ver.stderr, re.S).group(0))

    # Deliverable #3: Forced-alignment word captions table
    md = [
        "# Daftar Caption per Kata (Forced Alignment) — Sepatu Ayah Masih yang Itu",
        "",
        f"- Metode: ElevenLabs TTS (`{VOICE_ID}`, model `{MODEL_ID}`) character-level forced alignment -> kata",
        "- Lead time: `-80 ms` sebelum kata diucapkan, bertahan hingga kata berikutnya, tanpa tanda baca (G8)",
        "- Highlight: Biru `#2F6BFF` (`Bima`, `Rafi`), Oranye `#FF8A1F` (`setengah`, `lima`, `sepuluh`, `tujuh`, `empat`, `dua`, `puluh`, `ribu`, `seminggu`)",
        "",
        "| # | Shot | Tampil (s) | Selesai (s) | Ucap (s) | Kata | Highlight |",
        "|---|---:|---:|---:|---:|---|---|",
    ]
    for idx, w in enumerate(raw_words_all, start=1):
        md.append(f"| {idx} | S{w['shot']} | {w['display_start']:.3f} | {w['display_end']:.3f} | {w['spoken_start']:.3f} | {w['word']} | {w['hl']} |")
    (PROJ_DIR / "captions_aligned.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    wps = round(len(raw_words_all) / spoken_total_dur, 2)
    timeline_data = {
        "duration": TOTAL_DURATION,
        "word_count": len(raw_words_all),
        "wps": wps,
        "s6_pause_start": s6_pause_start,
        "loudness_lufs": vstats["input_i"],
        "true_peak_dbtp": vstats["input_tp"],
        "shots": SHOT_BOUNDS,
        "segments": [{"id": sid, "shot": sh, "start": st, "end": round(st + d, 3), "tempo": tmp} for sid, sh, st, d, tmp, _ in placed],
        "captions": [[w["display_start"], w["display_end"], w["html"], w["word"]] for w in raw_words_all],
    }
    (PROJ_DIR / "timeline_data.json").write_text(json.dumps(timeline_data, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"FINAL DURATION: {TOTAL_DURATION}s | WORDS: {len(raw_words_all)} | WPS: {wps} | LUFS: {vstats['input_i']} | TP: {vstats['input_tp']} dBTP")
    for sid, sh, st, d, tmp, _ in placed:
        print(f"  S{sh:02d} ({sid}): {st:.3f}s -> {st+d:.3f}s (dur={d:.2f}s, tempo={tmp:.2f}x, shot_end={SHOT_BOUNDS[sh]['end']:.1f}s)")


if __name__ == "__main__":
    main()
