import json
import re
import subprocess
import wave
from pathlib import Path
import numpy as np

SAMPLE_DIR = Path(r"e:\agentic_video\series\everyday-science-id\sample-5s")
SFX_DIR = Path(r"e:\agentic_video\assets\sfx")
FFMPEG = r"e:\agentic_video\.venv\Scripts\ffmpeg.exe"

LEAD_IN = 0.22
DURATION = 5.00
HIGHLIGHT = {"daun", "bersembunyi"}


def build_captions(alignment):
    chars = alignment["characters"]
    starts = alignment["character_start_times_seconds"]
    ends = alignment["character_end_times_seconds"]
    words = []
    cur, ws, we = [], None, None
    for ch, st, en in zip(chars, starts, ends):
        if ch.isspace():
            if cur:
                words.append(("".join(cur), ws + LEAD_IN, we + LEAD_IN))
                cur, ws, we = [], None, None
        else:
            if ws is None:
                ws = st
            we = en
            cur.append(ch)
    if cur:
        words.append(("".join(cur), ws + LEAD_IN, we + LEAD_IN))

    # Group into 2-3 word Zelva chunks
    captions = []
    i = 0
    while i < len(words):
        chunk = []
        clen = 0
        while i < len(words) and len(chunk) < 3 and clen < 18:
            w, st, en = words[i]
            chunk.append((w, st, en))
            clen += len(w) + 1
            i += 1
        st0 = round(chunk[0][1], 3)
        en0 = round(min(DURATION - 0.08, chunk[-1][2] + 0.10), 3)
        if captions and st0 < captions[-1][1]:
            captions[-1][1] = round(st0 - 0.01, 3)
        parts = []
        for w, _, _ in chunk:
            clean = re.sub(r"[^a-z]", "", w.lower())
            parts.append(f"<em>{w}</em>" if clean in HIGHLIGHT else w)
        captions.append([st0, en0, " ".join(parts)])
    return captions


def make_organic_bed(out_wav: Path):
    sr = 44100
    n = int(sr * DURATION)
    t = np.linspace(0, DURATION, n, endpoint=False)
    rng = np.random.default_rng(42)

    # Gentle warm breeze noise (low-passed soft air)
    white = rng.normal(0, 1, n)
    breeze = np.convolve(white, np.ones(180) / 180.0, mode="same")
    breeze = np.convolve(breeze, np.ones(90) / 90.0, mode="same")
    breeze = breeze / (np.max(np.abs(breeze)) + 1e-9) * 0.08

    # Soft warm harmonic pad swell timed to pigment reveal (~2.2s-4.5s)
    env = np.exp(-0.5 * ((t - 2.6) / 0.85) ** 2)
    pad = (0.09 * np.sin(2 * np.pi * 293.66 * t) + 0.06 * np.sin(2 * np.pi * 440.0 * t)) * env

    mono = np.clip(breeze + pad, -0.9, 0.9)
    stereo = np.stack([mono, mono * 0.96], axis=1)
    pcm = (stereo * 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def main():
    align = json.loads((SAMPLE_DIR / "alignment.json").read_text(encoding="utf-8"))
    captions = build_captions(align)

    bed_wav = SAMPLE_DIR / "ambient_bed.wav"
    make_organic_bed(bed_wav)

    sfx_bus = SAMPLE_DIR / "sfx-bus.mp3"
    final_mix = SAMPLE_DIR / "final-mix.mp3"

    # Build restrained SFX bus matching Ep 01 sound cues: dry leaf flick (0.14s) + soft tonal shimmer (2.25s) + breeze bed
    fc_sfx = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.85[bed];"
        f"[1:a]atrim=0:0.22,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-13:TP=-6.0:LRA=6,afade=t=in:st=0:d=0.02,afade=t=out:st=0.08:d=0.14,adelay=140|140[leaf];"
        f"[2:a]atrim=0:1.10,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-15:TP=-7.0:LRA=6,afade=t=in:st=0:d=0.06,afade=t=out:st=0.55:d=0.50,adelay=2250|2250[lift];"
        f"[bed][leaf][lift]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.45:level=disabled[sfx]"
    )
    subprocess.run(
        [FFMPEG, "-y", "-i", str(bed_wav), "-i", str(SFX_DIR / "lumpia_snap.mp3"), "-i", str(SFX_DIR / "pop_chime.mp3"),
         "-filter_complex", fc_sfx, "-map", "[sfx]", "-b:a", "192k", str(sfx_bus)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    lead_ms = int(round(LEAD_IN * 1000))
    fc_mix = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo[zero];"
        f"[1:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay={lead_ms}|{lead_ms}[vo];"
        f"[zero][vo]amix=inputs=2:duration=first:normalize=0,asplit=2[vo_main][vo_sc];"
        f"[2:a]aformat=sample_rates=44100:channel_layouts=stereo[sfx];"
        f"[sfx][vo_sc]sidechaincompress=threshold=0.04:ratio=1.8:attack=20:release=180:makeup=1[sfx_ducked];"
        f"[vo_main][sfx_ducked]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89:level=disabled[out]"
    )
    subprocess.run(
        [
            FFMPEG, "-y",
            "-f", "lavfi", "-t", f"{DURATION:.2f}", "-i", "anullsrc=r=44100:cl=stereo",
            "-i", str(SAMPLE_DIR / "vo_raw.mp3"),
            "-i", str(sfx_bus),
            "-filter_complex", fc_mix, "-map", "[out]", "-b:a", "192k", str(final_mix)
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    data = {"duration": DURATION, "captions": captions}
    idx_path = SAMPLE_DIR / "index.html"
    html = idx_path.read_text(encoding="utf-8")
    marker = "/* __SAMPLE_DATA__ */"
    if marker in html:
        html = html.replace(marker, f"const SAMPLE_DATA = {json.dumps(data, ensure_ascii=False)};")
    else:
        html = re.sub(r"const SAMPLE_DATA = .*?;", f"const SAMPLE_DATA = {json.dumps(data, ensure_ascii=False)};", html, count=1)
    idx_path.write_text(html, encoding="utf-8")
    print("Captions:", captions)
    print("Built sample-5s assets successfully.")


if __name__ == "__main__":
    main()
