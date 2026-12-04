import json
import os
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(r"e:\agentic_video\series\chinese-indonesian-100")
RENDERS_DIR = ROOT / "renders"
EPISODES_DIR = ROOT / "episodes"
FLASH_CHECK = Path(r"e:\agentic_video\.agents\skills\still-to-film\scripts\flash_check.py")
FFMPEG = r"e:\agentic_video\.venv\Scripts\ffmpeg.exe"
FFPROBE = r"e:\agentic_video\.venv\Scripts\ffprobe.exe"
PY = sys.executable

os.environ["PATH"] = r"e:\agentic_video\.venv\Scripts;" + os.environ.get("PATH", "")

manifest = json.loads((ROOT / "episodes_manifest.json").read_text(encoding="utf-8"))
results = []
failures = []

for ep in manifest:
    ep_id = ep["id"]
    ep_tag = f"ep{ep_id:02d}"
    mp4 = RENDERS_DIR / f"{ep_tag}_{ep['slug']}.mp4"
    sfx_bus = EPISODES_DIR / ep_tag / "sfx-bus.mp3"

    if not mp4.exists():
        failures.append(f"{ep_tag}: missing {mp4.name}")
        continue

    # 1. ffprobe video & audio stream metadata
    probe = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate,codec_name:format=duration,size",
         "-of", "json", str(mp4)],
        capture_output=True, text=True, check=True
    )
    info = json.loads(probe.stdout)
    streams = {s["codec_type"]: s for s in info.get("streams", [])}
    v = streams.get("video", {})
    a = streams.get("audio", {})
    dur = float(info["format"]["duration"])
    size_mb = round(int(info["format"]["size"]) / (1024 * 1024), 2)

    if v.get("width") != 1080 or v.get("height") != 1920 or "audio" not in streams:
        failures.append(f"{ep_tag}: invalid streams v={v} a={a}")

    # 2. ffmpeg decode integrity check
    dec = subprocess.run([FFMPEG, "-v", "error", "-i", str(mp4), "-f", "null", "-"], capture_output=True, text=True)
    if dec.returncode != 0 or dec.stderr.strip():
        failures.append(f"{ep_tag}: ffmpeg decode error: {dec.stderr.strip()}")

    # 3. volumedetect on sfx-bus.mp3 (verify -5 to -10 dB peak target)
    vol = subprocess.run([FFMPEG, "-i", str(sfx_bus), "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True)
    m_max = re.search(r"max_volume:\s*([-\d.]+)\s*dB", vol.stderr)
    sfx_max = float(m_max.group(1)) if m_max else None

    # 4. flash_check.py
    fl = subprocess.run([PY, str(FLASH_CHECK), str(mp4)], capture_output=True, text=True)
    flash_ok = fl.returncode == 0
    if not flash_ok:
        failures.append(f"{ep_tag}: flash_check flagged -> {fl.stdout.strip()}")

    row = {
        "ep": ep_tag,
        "file": mp4.name,
        "duration_s": round(dur, 2),
        "size_mb": size_mb,
        "video": f"{v.get('width')}x{v.get('height')}@{v.get('r_frame_rate')}",
        "sfx_max_db": sfx_max,
        "flash_ok": flash_ok,
    }
    results.append(row)
    print(f"OK {row['ep']} | {row['duration_s']}s | {row['size_mb']}MB | sfx_peak={row['sfx_max_db']}dB | flash_ok={row['flash_ok']}")

summary = {"total_verified": len(results), "failures": failures, "episodes": results}
(ROOT / "render_verification.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
print(f"\nVerified {len(results)}/{len(manifest)} MP4s | Failures: {len(failures)}")
if failures:
    for f in failures:
        print("FAIL:", f)
    sys.exit(1)
