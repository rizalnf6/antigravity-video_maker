import json
import subprocess
import wave
from pathlib import Path
import numpy as np

SAMPLE_DIR = Path(r"h:\printing_video\projects\katanya-aku-berutang\sample-5s")
SFX_DIR = Path(r"h:\printing_video\assets\sfx")
FFMPEG = r"h:\printing_video\.venv\Scripts\ffmpeg.exe"
FFPROBE = r"h:\printing_video\.venv\Scripts\ffprobe.exe"

DURATION = 6.00

# Segment placement (pure 1.0x natural pacing with two clear dramatic pauses):
# Seg 1 ("Di warung kantor,")            : 0.12s -> ~1.17s  (trim trailing tail at 1.08s)
# Pause 1                                : ~0.42s gap
# Seg 2 ("Bu Wati gebrak meja!")         : 1.54s -> ~3.09s  (table slam hits at 2.65s!)
# Pause 2                                : ~0.45s gap (tense silence after table slam)
# Seg 3 ("UTANGMU LIMA RATUS RIBU MANA!!") : 3.50s -> ~5.90s (louder, assertive eleven_v4 delivery)
T_SEG1 = 0.12
T_SEG2 = 1.54
T_SEG3 = 3.50


def words_from_align(path: Path, offset_s: float) -> list:
    a = json.loads(path.read_text(encoding="utf-8"))
    words, cur, ws, we = [], [], None, None
    for ch, st, en in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
        if ch.isspace():
            if cur:
                words.append(("".join(cur), ws + offset_s, we + offset_s))
                cur, ws, we = [], None, None
        else:
            if ws is None:
                ws = st
            we = en
            cur.append(ch)
    if cur:
        words.append(("".join(cur), ws + offset_s, we + offset_s))
    return words


def build_captions() -> list:
    w1 = words_from_align(SAMPLE_DIR / "align_seg1.json", T_SEG1)
    w2 = words_from_align(SAMPLE_DIR / "align_seg2.json", T_SEG2)
    w3 = words_from_align(SAMPLE_DIR / "align_seg3.json", T_SEG3)

    # w1: Di, warung, kantor,
    # w2: Bu, Wati, gebrak, meja!
    # w3: UTANGMU, LIMA, RATUS, RIBU, MANA!!
    captions = [
        [round(w1[0][1], 3), round(w1[1][2] + 0.04, 3), "Di warung"],
        [round(w1[2][1], 3), round(min(T_SEG2 - 0.12, w1[2][2] + 0.02), 3), "kantor,"],
        [round(w2[0][1], 3), round(w2[1][2] + 0.04, 3), '<span class="hl-orange">Bu Wati</span>'],
        [round(w2[2][1], 3), round(min(T_SEG3 - 0.15, w2[3][2] + 0.05), 3), "gebrak meja!"],
        [round(w3[0][1], 3), round(w3[0][2] + 0.04, 3), '<span class="hl-orange">Utangmu</span>'],
        [round(w3[1][1], 3), round(w3[3][2] + 0.04, 3), '<span class="hl-orange">500 ribu</span>'],
        [round(w3[4][1], 3), round(min(DURATION - 0.06, w3[4][2] + 0.12), 3), '<span class="hl-red">MANA!!</span>'],
    ]
    return captions


def make_bgm_bed(out_wav: Path):
    """84.5 BPM G-major comedic tension pluck bed + light warung room tone."""
    sr = 44100
    n = int(sr * DURATION)
    t = np.linspace(0, DURATION, n, endpoint=False)
    rng = np.random.default_rng(85)

    beat = 60.0 / 84.5
    half_beat = beat / 2.0

    notes = [
        (0 * half_beat, 196.00, 0.22),
        (1 * half_beat, 293.66, 0.15),
        (2 * half_beat, 246.94, 0.20),
        (3 * half_beat, 392.00, 0.16),
        (4 * half_beat, 164.81, 0.22),
        (5 * half_beat, 246.94, 0.15),
        (6 * half_beat, 329.63, 0.20),
        # Tension drop during pause 2 -> assertive line
        (10 * half_beat, 261.63, 0.20),
        (11 * half_beat, 329.63, 0.18),
        (12 * half_beat, 369.99, 0.22),
        (13 * half_beat, 392.00, 0.24),
        (14 * half_beat, 293.66, 0.20),
        (15 * half_beat, 392.00, 0.24),
    ]

    sig = np.zeros(n, dtype=np.float64)
    for t0, freq, amp in notes:
        if t0 >= DURATION:
            continue
        mask = t >= t0
        dt = t[mask] - t0
        env = np.exp(-dt * 8.5) * (1.0 - np.exp(-dt * 180.0))
        pluck = (np.sin(2 * np.pi * freq * dt) + 0.35 * np.sin(2 * np.pi * freq * 2.0 * dt)) * env
        sig[mask] += amp * pluck

    white = rng.normal(0, 1, n)
    room = np.convolve(white, np.ones(160) / 160.0, mode="same")
    room = room / (np.max(np.abs(room)) + 1e-9) * 0.025

    mono = np.clip(sig * 0.50 + room, -0.9, 0.9)
    stereo = np.stack([mono, mono * 0.96], axis=1)
    pcm = (stereo * 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def main():
    captions = build_captions()

    # Assemble 3 VO segments with exact pauses and louder assertive Seg 3
    vo_paced = SAMPLE_DIR / "vo_paced.mp3"
    d1, d2, d3 = int(T_SEG1 * 1000), int(T_SEG2 * 1000), int(T_SEG3 * 1000)
    fc_vo = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo[zero];"
        f"[1:a]atrim=0:1.08,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-16.5:TP=-2.0:LRA=6,afade=t=out:st=0.96:d=0.12,adelay={d1}|{d1}[v1];"
        f"[2:a]atrim=0:1.58,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-15.5:TP=-2.0:LRA=6,afade=t=out:st=1.44:d=0.14,adelay={d2}|{d2}[v2];"
        f"[3:a]aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-13.0:TP=-1.2:LRA=6,volume=1.18,adelay={d3}|{d3}[v3];"
        f"[zero][v1][v2][v3]amix=inputs=4:duration=first:normalize=0,alimiter=limit=0.92:level=disabled[vo]"
    )
    subprocess.run(
        [
            FFMPEG, "-y",
            "-f", "lavfi", "-t", f"{DURATION:.2f}", "-i", "anullsrc=r=44100:cl=stereo",
            "-i", str(SAMPLE_DIR / "vo_seg1.mp3"),
            "-i", str(SAMPLE_DIR / "vo_seg2.mp3"),
            "-i", str(SAMPLE_DIR / "vo_seg3.mp3"),
            "-filter_complex", fc_vo, "-map", "[vo]", "-b:a", "192k", str(vo_paced)
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    bgm_wav = SAMPLE_DIR / "bgm_bed.wav"
    make_bgm_bed(bgm_wav)

    # Synced SFX:
    # 1. Table slam impact right after "gebrak meja!" (~2.68s)
    # 2. Pan whoosh as camera sweeps to coworkers/Dimas (~3.35s)
    # 3. Sharp exclamation sting / ding on "MANA!!" (~5.45s)
    sfx_bus = SAMPLE_DIR / "sfx-bus.mp3"
    fc_sfx = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.80[bed];"
        f"[1:a]atrim=0:0.40,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-11:TP=-3.0:LRA=6,afade=t=out:st=0.22:d=0.18,adelay=2680|2680[slam];"
        f"[2:a]atrim=0:0.45,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-15:TP=-6.0:LRA=6,afade=t=out:st=0.25:d=0.20,adelay=3350|3350[whoosh];"
        f"[3:a]atrim=0:0.75,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-14:TP=-5.0:LRA=6,afade=t=in:st=0:d=0.01,afade=t=out:st=0.35:d=0.40,adelay=5420|5420[ding];"
        f"[bed][slam][whoosh][ding]amix=inputs=4:duration=first:normalize=0,alimiter=limit=0.60:level=disabled[sfx]"
    )
    subprocess.run(
        [
            FFMPEG, "-y",
            "-i", str(bgm_wav),
            "-i", str(SFX_DIR / "lumpia_snap.mp3"),
            "-i", str(SFX_DIR / "whoosh_pop.mp3"),
            "-i", str(SFX_DIR / "pop_chime.mp3"),
            "-filter_complex", fc_sfx, "-map", "[sfx]", "-b:a", "192k", str(sfx_bus)
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    final_mix = SAMPLE_DIR / "final-mix.mp3"
    fc_mix = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,asplit=2[vo_main][vo_sc];"
        f"[1:a]aformat=sample_rates=44100:channel_layouts=stereo[sfx];"
        f"[sfx][vo_sc]sidechaincompress=threshold=0.04:ratio=2.0:attack=20:release=180:makeup=1[sfx_ducked];"
        f"[vo_main][sfx_ducked]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.92:level=disabled[out]"
    )
    subprocess.run(
        [
            FFMPEG, "-y",
            "-i", str(vo_paced),
            "-i", str(sfx_bus),
            "-filter_complex", fc_mix, "-map", "[out]", "-b:a", "192k", str(final_mix)
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    (SAMPLE_DIR / "captions.json").write_text(
        json.dumps({"duration": DURATION, "captions": captions}, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )
    dur_out = subprocess.check_output(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(final_mix)],
        text=True
    ).strip()
    print("final-mix duration:", dur_out)
    print("captions:")
    for c in captions:
        print(" ", c)


if __name__ == "__main__":
    main()
