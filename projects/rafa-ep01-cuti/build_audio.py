"""Synthesize all voice lines for RAFA EP. 01 using ElevenLabs and apply per-character audio finishing."""
from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT_DIR))

from lib.elevenlabs_tts import synthesize_to_file  # noqa: E402

PROJ_DIR = Path(__file__).resolve().parent
RAW_DIR = PROJ_DIR / "audio" / "raw"
OUT_DIR = PROJ_DIR / "audio"

FFMPEG = str(ROOT_DIR / ".venv" / "Scripts" / "ffmpeg.exe")
FFPROBE = str(ROOT_DIR / ".venv" / "Scripts" / "ffprobe.exe")

VOICES = {
    "rafa": "IrYd4UHXbHwNdmPDOwLF",
    "niko": "JHaelifedLm9HxMzB9A5",
    "damar": "aAhWWwGxdDh1mLDDqRCj",
}

LINES = [
    {
        "id": "s1_rafa_vo",
        "scene": "S1",
        "speaker": "rafa",
        "mode": "vo",
        "text": "Gue masuk IT tahun 2018. Tahun 2026, cuti gue masih pakai syarat: jangan jauh-jauh dari laptop.",
        "stability": 0.72,
        "similarity_boost": 0.80,
        "tempo": 1.0,
        "phone_fx": False,
    },
    {
        "id": "s2_rafa_dlg",
        "scene": "S2",
        "speaker": "rafa",
        "mode": "dialog",
        "text": "Panduan udah gue kirim. Niko bisa cek laporan. Kalau divisi lain minta kirim angka sementara, siapa yang mutusin, Pak?",
        "stability": 0.45,
        "similarity_boost": 0.80,
        "tempo": 1.02,
        "phone_fx": False,
    },
    {
        "id": "s2_damar_dlg",
        "scene": "S2",
        "speaker": "damar",
        "mode": "dialog",
        "text": "Tulis nama saya. Kalau mendesak, saya putuskan.",
        "stability": 0.68,
        "similarity_boost": 0.80,
        "tempo": 0.96,
        "phone_fx": False,
    },
    {
        "id": "s3_rafa_vo",
        "scene": "S3",
        "speaker": "rafa",
        "mode": "vo",
        "text": "Rabu pagi gue baru mau ngopi. Niko bilang angka di laporan beda sama sumbernya. Dia udah tahan pengiriman.",
        "stability": 0.72,
        "similarity_boost": 0.80,
        "tempo": 1.0,
        "phone_fx": False,
    },
    {
        "id": "s4_damar_vn",
        "scene": "S4",
        "speaker": "damar",
        "mode": "voicemail",
        "text": "Raf, bisa masuk sebentar? Yang minta laporan udah nanya dua kali.",
        "stability": 0.68,
        "similarity_boost": 0.80,
        "tempo": 0.96,
        "phone_fx": True,
    },
    {
        "id": "s4_rafa_dlg",
        "scene": "S4",
        "speaker": "rafa",
        "mode": "dialog",
        "text": "Niko udah cek, Pak. Dia nunggu keputusan Bapak: pakai angka terakhir yang valid, atau tunggu data baru?",
        "stability": 0.45,
        "similarity_boost": 0.80,
        "tempo": 1.02,
        "phone_fx": False,
    },
    {
        "id": "s5_damar_dlg1",
        "scene": "S5",
        "speaker": "damar",
        "mode": "dialog",
        "text": "Kalau kirim angka lama, nanti dikira angka hari ini.",
        "stability": 0.68,
        "similarity_boost": 0.80,
        "tempo": 0.96,
        "phone_fx": False,
    },
    {
        "id": "s5_niko_dlg",
        "scene": "S5",
        "speaker": "niko",
        "mode": "dialog",
        "text": "Gue bisa tulis tanggal datanya di atas, Pak. Versi baru nyusul setelah dicek.",
        "stability": 0.48,
        "similarity_boost": 0.78,
        "tempo": 1.08,
        "phone_fx": False,
    },
    {
        "id": "s5_damar_dlg2",
        "scene": "S5",
        "speaker": "damar",
        "mode": "dialog",
        "text": "Oke. Saya yang kabarin divisinya.",
        "stability": 0.68,
        "similarity_boost": 0.80,
        "tempo": 0.96,
        "phone_fx": False,
    },
    {
        "id": "s6_rafa_vo",
        "scene": "S6",
        "speaker": "rafa",
        "mode": "vo",
        "text": "Niko yang ngecek. Pak Damar yang ambil keputusan. Gue cuma lihat dua orang itu akhirnya ngobrol di grup yang sama.",
        "stability": 0.72,
        "similarity_boost": 0.80,
        "tempo": 1.0,
        "phone_fx": False,
    },
    {
        "id": "s7_damar_dlg",
        "scene": "S7",
        "speaker": "damar",
        "mode": "dialog",
        "text": "Cuti berikutnya, backup-nya siapa, Raf?",
        "stability": 0.68,
        "similarity_boost": 0.80,
        "tempo": 0.96,
        "phone_fx": False,
    },
    {
        "id": "s7_rafa_dlg",
        "scene": "S7",
        "speaker": "rafa",
        "mode": "dialog",
        "text": "Cek laporan: Niko. Yang mutusin: Bapak. Laptop gue: di sini.",
        "stability": 0.45,
        "similarity_boost": 0.80,
        "tempo": 1.0,
        "phone_fx": False,
    },
    {
        "id": "s8_rafa_vo",
        "scene": "S8",
        "speaker": "rafa",
        "mode": "vo",
        "text": "Di kantor lo, kalau laptop masih wajib dibawa, itu cuti atau standby?",
        "stability": 0.72,
        "similarity_boost": 0.80,
        "tempo": 1.0,
        "phone_fx": False,
    },
]


def probe_duration(path: Path) -> float:
    res = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
        capture_output=True,
        text=True,
        check=True,
    )
    return round(float(res.stdout.strip()), 3)


def process_clip(raw_mp3: Path, out_wav: Path, *, tempo: float, phone_fx: bool) -> float:
    filters = ["silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB"]
    if abs(tempo - 1.0) > 0.005:
        filters.append(f"atempo={tempo:.3f}")
    if phone_fx:
        # Authentic voice-note / phone-speaker bandpass filter ONLY for S4 Pak Damar
        filters.append("highpass=f=360,lowpass=f=3000,acompressor=threshold=-18dB:ratio=4:attack=5:release=60,volume=1.2")
    else:
        filters.append("loudnorm=I=-16:TP=-1.5:LRA=9")
    subprocess.run(
        [FFMPEG, "-y", "-v", "error", "-i", str(raw_mp3), "-af", ",".join(filters), "-ar", "44100", "-ac", "1", str(out_wav)],
        check=True,
    )
    return probe_duration(out_wav)


def main() -> None:
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest = {}

    for item in LINES:
        lid = item["id"]
        raw_mp3 = RAW_DIR / f"{lid}.mp3"
        out_wav = OUT_DIR / f"{lid}.wav"
        if not raw_mp3.exists():
            print(f"[tts] Synthesizing {lid} ({item['speaker']} / {item['mode']})...")
            synthesize_to_file(
                item["text"],
                raw_mp3,
                voice_id=VOICES[item["speaker"]],
                model_id="eleven_v4",
                language_code="id",
                stability=item["stability"],
                similarity_boost=item["similarity_boost"],
            )
        else:
            print(f"[tts] Cached {raw_mp3.name}")

        dur = process_clip(raw_mp3, out_wav, tempo=item["tempo"], phone_fx=item["phone_fx"])
        manifest[lid] = {
            "scene": item["scene"],
            "speaker": item["speaker"],
            "mode": item["mode"],
            "phone_fx": item["phone_fx"],
            "duration": dur,
            "file": f"audio/{lid}.wav",
            "text": item["text"],
        }
        print(f"      -> {out_wav.name}: {dur:.3f}s")

    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    total_speech = sum(v["duration"] for v in manifest.values())
    print(f"\n[done] 13 clips ready. Total speech = {total_speech:.2f}s. Manifest -> {manifest_path}")


if __name__ == "__main__":
    main()
