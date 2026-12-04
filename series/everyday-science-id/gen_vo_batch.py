import base64
import json
import os
import shutil
import subprocess

ROOT = r"e:\agentic_video\series\everyday-science-id"
SCRIPTS_PATH = os.path.join(ROOT, "scripts_id.json")
EPISODES_DIR = os.path.join(ROOT, "episodes")
EL_BIN = shutil.which("elevenlabs")
FFPROBE = r"e:\agentic_video\.venv\Scripts\ffprobe.exe"
VOICE_ID = "kpuGiOkiaFKT5KG9iFbD"


def get_quota():
    r = subprocess.run([EL_BIN, "user", "subscription", "get", "--format", "json"], capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        return None, None
    d = json.loads(r.stdout)
    return d.get("character_count", 0), d.get("character_limit", 0)


def ffprobe_dur(path):
    r = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", path],
        capture_output=True, text=True, check=True
    )
    return float(r.stdout.strip())


def main():
    with open(SCRIPTS_PATH, encoding="utf-8") as f:
        scripts = json.load(f)

    os.makedirs(EPISODES_DIR, exist_ok=True)
    generated = []
    stopped_reason = None

    for sc in scripts:
        eid = sc["id"]
        ep_dir = os.path.join(EPISODES_DIR, f"ep{eid:02d}")
        os.makedirs(ep_dir, exist_ok=True)
        raw_mp3 = os.path.join(ep_dir, "vo_raw.mp3")
        align_json = os.path.join(ep_dir, "alignment.json")
        meta_json = os.path.join(ep_dir, "vo_meta.json")

        if os.path.exists(raw_mp3) and os.path.exists(align_json) and os.path.exists(meta_json):
            dur = ffprobe_dur(raw_mp3)
            print(f"[ep{eid:02d}] Cached ({dur:.2f}s)")
            generated.append(eid)
            continue

        cmd = [
            EL_BIN, "text-to-speech", "convert_with_timestamps",
            "--voice-id", VOICE_ID,
            "--model-id", "eleven_v4",
            "--language-code", "id",
            "--text", sc["vo"],
            "--voice-settings.stability", "0.48",
            "--voice-settings.similarity-boost", "0.78",
            "--format", "json",
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8")
        if res.returncode != 0:
            stopped_reason = f"Error at ep{eid:02d}: {res.stderr.strip()}"
            print("STOP:", stopped_reason)
            break

        payload = json.loads(res.stdout)
        with open(raw_mp3, "wb") as f:
            f.write(base64.b64decode(payload["audio_base64"]))
        with open(align_json, "w", encoding="utf-8") as f:
            json.dump(payload["alignment"], f, ensure_ascii=False)
        dur = ffprobe_dur(raw_mp3)
        with open(meta_json, "w", encoding="utf-8") as f:
            json.dump({"id": eid, "slug": sc["slug"], "raw_dur": dur, "chars": len(sc["vo"])}, f, indent=2)

        generated.append(eid)
        print(f"[ep{eid:02d}] OK {sc['slug']} ({dur:.2f}s, {len(sc['vo'])} chars)")

    used, limit = get_quota()
    summary = {
        "generated_ids": generated,
        "count": len(generated),
        "character_count": used,
        "character_limit": limit,
        "remaining": (limit - used) if used is not None and limit is not None else None,
        "stopped_reason": stopped_reason,
    }
    with open(os.path.join(ROOT, "vo_batch_summary.json"), "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)
    print(f"SUMMARY: {len(generated)}/30 voiced | quota={used}/{limit}")


if __name__ == "__main__":
    main()
