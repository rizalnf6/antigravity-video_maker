import asyncio
import json
import subprocess
from pathlib import Path
import edge_tts

SAMPLE_DIR = Path(r"h:\printing_video\projects\katanya-aku-berutang\sample-5s")
SFX_DIR = Path(r"h:\printing_video\assets\sfx")
FFMPEG = r"h:\printing_video\.venv\Scripts\ffmpeg.exe"
FFPROBE = r"h:\printing_video\.venv\Scripts\ffprobe.exe"

DURATION = 6.00
# Segment placement (after trimming 0.06s leading silence from edge-tts):
T_SEG1 = 0.12
T_SEG2 = 1.82
T_SEG3 = 3.72

SEGS = [
    ("ms_seg1.mp3", "ms_align1.json", "Di warung kantor,", "id-ID-ArdiNeural", "+0%", "+0Hz", "+0%"),
    ("ms_seg2.mp3", "ms_align2.json", "Bu Wati gebrak meja!", "id-ID-ArdiNeural", "+4%", "+3Hz", "+5%"),
    ("ms_seg3.mp3", "ms_align3.json", "Utangmu lima ratus ribu mana?!", "id-ID-ArdiNeural", "+6%", "+12Hz", "+20%"),
]


async def gen_one(mp3_name, align_name, text, voice, rate, pitch, volume):
    comm = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, volume=volume, boundary="WordBoundary")
    words = []
    audio_bytes = bytearray()
    async for chunk in comm.stream():
        if chunk["type"] == "audio":
            audio_bytes.extend(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            words.append({
                "text": chunk["text"],
                "start": chunk["offset"] / 10_000_000.0,
                "end": (chunk["offset"] + chunk["duration"]) / 10_000_000.0,
            })
    (SAMPLE_DIR / mp3_name).write_bytes(bytes(audio_bytes))
    (SAMPLE_DIR / align_name).write_text(json.dumps(words, ensure_ascii=False, indent=2), encoding="utf-8")


async def gen_all():
    for args in SEGS:
        await gen_one(*args)


def dur(p: Path) -> float:
    return float(subprocess.check_output(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(p)],
        text=True
    ).strip())


def shifted_words(align_name: str, trim_start: float, offset_s: float) -> list:
    words = json.loads((SAMPLE_DIR / align_name).read_text(encoding="utf-8"))
    return [
        (w["text"], max(0.0, w["start"] - trim_start) + offset_s, max(0.0, w["end"] - trim_start) + offset_s)
        for w in words
    ]


def main():
    if not (SAMPLE_DIR / "ms_seg1.mp3").exists():
        asyncio.run(gen_all())

    trim_start = 0.06
    w1 = shifted_words("ms_align1.json", trim_start, T_SEG1)
    w2 = shifted_words("ms_align2.json", trim_start, T_SEG2)
    w3 = shifted_words("ms_align3.json", trim_start, T_SEG3)

    captions = [
        [round(w1[0][1], 3), round(w1[1][2] + 0.03, 3), "Di warung"],
        [round(w1[2][1], 3), round(w1[2][2] + 0.10, 3), "kantor,"],
        [round(w2[0][1], 3), round(w2[1][2] + 0.03, 3), '<span class="hl-orange">Bu Wati</span>'],
        [round(w2[2][1], 3), round(w2[3][2] + 0.25, 3), "gebrak meja!"],
        [round(w3[0][1], 3), round(w3[0][2] + 0.03, 3), '<span class="hl-orange">Utangmu</span>'],
        [round(w3[1][1], 3), round(w3[3][2] + 0.03, 3), '<span class="hl-orange">500 ribu</span>'],
        [round(w3[4][1], 3), round(min(DURATION - 0.10, w3[4][2] + 0.45), 3), '<span class="hl-red">MANA!!</span>'],
    ]

    vo_ms = SAMPLE_DIR / "vo_ms_preview.mp3"
    d1, d2, d3 = int(T_SEG1 * 1000), int(T_SEG2 * 1000), int(T_SEG3 * 1000)
    fc_vo = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo[zero];"
        f"[1:a]atrim={trim_start}:1.34,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-16.5:TP=-2.0:LRA=6,afade=t=out:st=1.18:d=0.10,adelay={d1}|{d1}[v1];"
        f"[2:a]atrim={trim_start}:1.46,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-15.5:TP=-2.0:LRA=6,afade=t=out:st=1.28:d=0.12,adelay={d2}|{d2}[v2];"
        f"[3:a]atrim={trim_start}:1.72,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-13.0:TP=-1.2:LRA=6,volume=1.18,afade=t=out:st=1.52:d=0.14,adelay={d3}|{d3}[v3];"
        f"[zero][v1][v2][v3]amix=inputs=4:duration=first:normalize=0,alimiter=limit=0.92:level=disabled[vo]"
    )
    subprocess.run(
        [
            FFMPEG, "-y",
            "-f", "lavfi", "-t", f"{DURATION:.2f}", "-i", "anullsrc=r=44100:cl=stereo",
            "-i", str(SAMPLE_DIR / "ms_seg1.mp3"),
            "-i", str(SAMPLE_DIR / "ms_seg2.mp3"),
            "-i", str(SAMPLE_DIR / "ms_seg3.mp3"),
            "-filter_complex", fc_vo, "-map", "[vo]", "-b:a", "192k", str(vo_ms)
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    sfx_bus = SAMPLE_DIR / "sfx-bus-ms.mp3"
    fc_sfx = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.80[bed];"
        f"[1:a]atrim=0:0.40,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-11:TP=-3.0:LRA=6,afade=t=out:st=0.22:d=0.18,adelay=3050|3050[slam];"
        f"[2:a]atrim=0:0.45,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-15:TP=-6.0:LRA=6,afade=t=out:st=0.25:d=0.20,adelay=3620|3620[whoosh];"
        f"[3:a]atrim=0:0.75,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-14:TP=-5.0:LRA=6,afade=t=in:st=0:d=0.01,afade=t=out:st=0.35:d=0.40,adelay=5250|5250[ding];"
        f"[bed][slam][whoosh][ding]amix=inputs=4:duration=first:normalize=0,alimiter=limit=0.60:level=disabled[sfx]"
    )
    subprocess.run(
        [
            FFMPEG, "-y",
            "-i", str(SAMPLE_DIR / "bgm_bed.wav"),
            "-i", str(SFX_DIR / "lumpia_snap.mp3"),
            "-i", str(SFX_DIR / "whoosh_pop.mp3"),
            "-i", str(SFX_DIR / "pop_chime.mp3"),
            "-filter_complex", fc_sfx, "-map", "[sfx]", "-b:a", "192k", str(sfx_bus)
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    final_mix = SAMPLE_DIR / "final-mix-ms.mp3"
    fc_mix = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,asplit=2[vo_main][vo_sc];"
        f"[1:a]aformat=sample_rates=44100:channel_layouts=stereo[sfx];"
        f"[sfx][vo_sc]sidechaincompress=threshold=0.04:ratio=2.0:attack=20:release=180:makeup=1[sfx_ducked];"
        f"[vo_main][sfx_ducked]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.92:level=disabled[out]"
    )
    subprocess.run(
        [
            FFMPEG, "-y",
            "-i", str(vo_ms),
            "-i", str(sfx_bus),
            "-filter_complex", fc_mix, "-map", "[out]", "-b:a", "192k", str(final_mix)
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    print("vo_ms_preview.mp3 dur:", f"{dur(vo_ms):.3f}s")
    print("final-mix-ms.mp3 dur:", f"{dur(final_mix):.3f}s")
    print("captions:")
    for c in captions:
        print(" ", c)


if __name__ == "__main__":
    main()
