import json
import base64
import subprocess
import os
import shutil

SERIES_DIR = r"e:\agentic_video\series\chinese-indonesian-100"
SCRIPTS_PATH = os.path.join(SERIES_DIR, "scripts.json")
EPISODES_DIR = os.path.join(SERIES_DIR, "episodes")
EL_BIN = shutil.which("elevenlabs")

with open(SCRIPTS_PATH, encoding="utf-8") as f:
    scripts = json.load(f)

def get_quota():
    r = subprocess.run([EL_BIN, "user", "get", "--format", "json"], capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        return None
    d = json.loads(r.stdout)
    sub = d.get("subscription", {})
    return sub.get("character_count", 0), sub.get("character_limit", 0)

def ffprobe_dur(path):
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", path],
        capture_output=True, text=True, check=True
    )
    return float(r.stdout.strip())

used, limit = get_quota()
print(f"Starting quota: {used}/{limit} (remaining: {limit - used})")

generated = []
stopped_reason = None

for ep in scripts:
    eid = ep["id"]
    ep_dir = os.path.join(EPISODES_DIR, f"ep{eid:02d}")
    os.makedirs(ep_dir, exist_ok=True)
    raw_mp3 = os.path.join(ep_dir, "vo_raw.mp3")
    align_json = os.path.join(ep_dir, "alignment.json")
    meta_json = os.path.join(ep_dir, "vo_meta.json")

    if os.path.exists(raw_mp3) and os.path.exists(align_json):
        dur = ffprobe_dur(raw_mp3)
        with open(meta_json, "w", encoding="utf-8") as mf:
            json.dump({"id": eid, "slug": ep["slug"], "raw_dur": dur, "chars": len(ep["vo"])}, mf, indent=2)
        print(f"[ep{eid:02d}] Cached ({dur:.2f}s, {len(ep['vo'])} chars)")
        generated.append(eid)
        continue

    used, limit = get_quota()
    rem = limit - used
    if rem < len(ep["vo"]):
        stopped_reason = f"Quota insufficient for ep{eid:02d} (needed {len(ep['vo'])} chars, remaining {rem})"
        print("STOP:", stopped_reason)
        break

    cmd = [
        EL_BIN, "text-to-speech", "convert_with_timestamps",
        "--voice-id", "JBFqnCBsd6RMkjVDRZzb",
        "--model-id", "eleven_v4",
        "--text", ep["vo"],
        "--voice-settings.stability", "0.45",
        "--voice-settings.similarity-boost", "0.75",
        "--format", "json"
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8")
    if res.returncode != 0:
        stopped_reason = f"API error at ep{eid:02d}: {res.stderr.strip() or res.stdout.strip()}"
        print("STOP:", stopped_reason)
        break

    try:
        data = json.loads(res.stdout)
        if "audio_base64" not in data:
            stopped_reason = f"API response missing audio at ep{eid:02d}: {res.stdout[:300]}"
            print("STOP:", stopped_reason)
            break
    except Exception as exc:
        stopped_reason = f"JSON parse error at ep{eid:02d}: {exc}"
        print("STOP:", stopped_reason)
        break

    with open(raw_mp3, "wb") as f:
        f.write(base64.b64decode(data["audio_base64"]))
    with open(align_json, "w", encoding="utf-8") as f:
        json.dump(data["alignment"], f)

    dur = ffprobe_dur(raw_mp3)
    with open(meta_json, "w", encoding="utf-8") as mf:
        json.dump({"id": eid, "slug": ep["slug"], "raw_dur": dur, "chars": len(ep["vo"])}, mf, indent=2)

    print(f"[ep{eid:02d}] Generated OK ({dur:.2f}s, {len(ep['vo'])} chars)")
    generated.append(eid)

used, limit = get_quota()
summary = {
    "generated_ids": generated,
    "count": len(generated),
    "character_count": used,
    "character_limit": limit,
    "remaining": limit - used,
    "stopped_reason": stopped_reason
}
with open(os.path.join(SERIES_DIR, "vo_batch_summary.json"), "w", encoding="utf-8") as sf:
    json.dump(summary, sf, indent=2)
print("SUMMARY:", json.dumps(summary, indent=2))
