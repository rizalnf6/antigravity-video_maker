import base64
import json
import os
import shutil
import subprocess

SAMPLE_DIR = r"e:\agentic_video\series\everyday-science-id\sample-5s"
os.makedirs(SAMPLE_DIR, exist_ok=True)
EL_BIN = shutil.which("elevenlabs")

TEXT_ID = "Warna di daun ini sebenarnya bersembunyi tepat di depan mata."

cmd = [
    EL_BIN, "text-to-speech", "convert_with_timestamps",
    "--voice-id", "kpuGiOkiaFKT5KG9iFbD",
    "--model-id", "eleven_v4",
    "--language-code", "id",
    "--text", TEXT_ID,
    "--voice-settings.stability", "0.48",
    "--voice-settings.similarity-boost", "0.78",
    "--format", "json",
]

res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8")
if res.returncode != 0:
    print("ERR:", res.stderr)
    raise SystemExit(res.returncode)

payload = json.loads(res.stdout)
audio_b64 = payload["audio_base64"]
with open(os.path.join(SAMPLE_DIR, "vo_raw.mp3"), "wb") as f:
    f.write(base64.b64decode(audio_b64))

with open(os.path.join(SAMPLE_DIR, "alignment.json"), "w", encoding="utf-8") as f:
    json.dump(payload["alignment"], f, indent=2)

dur = subprocess.run(
    [r"e:\agentic_video\.venv\Scripts\ffprobe.exe", "-v", "error", "-show_entries", "format=duration",
     "-of", "default=noprint_wrappers=1:nokey=1", os.path.join(SAMPLE_DIR, "vo_raw.mp3")],
    capture_output=True, text=True, check=True
).stdout.strip()

print(f"Generated vo_raw.mp3: {dur}s ({len(TEXT_ID)} chars)")
