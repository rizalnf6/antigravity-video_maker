"""Bootstrap ElevenLabs auth and ensure Indonesian voice 'Nara' is ready after git pull.

Usage:
    .venv\\Scripts\\python.exe scripts\\setup_elevenlabs.py [--connect]
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

from dotenv import dotenv_values, load_dotenv
from elevenlabs import ElevenLabs

ROOT_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = ROOT_DIR / ".env"
EXAMPLE_PATH = ROOT_DIR / ".env.example"

NARA_VOICE_ID = "kpuGiOkiaFKT5KG9iFbD"
NARA_PUBLIC_USER_ID = "b801b985cdc08764ca945c5a91e596e87a48f5afb26ee615659ddbdc9cdbf8dd"
NARA_NAME = "Nara - Clear, Professional"
DEFAULT_MODEL_ID = "eleven_v4"
DEFAULT_LANG = "id"


def find_cli() -> str | None:
    return shutil.which("elevenlabs") or shutil.which("elevenlabs.cmd")


def find_npx() -> str | None:
    return shutil.which("npx") or shutil.which("npx.cmd")


def ensure_env_file() -> None:
    if not ENV_PATH.exists() and EXAMPLE_PATH.exists():
        ENV_PATH.write_text(EXAMPLE_PATH.read_text(encoding="utf-8"), encoding="utf-8")
        print("[setup] Created .env from .env.example")


def update_env_keys(updates: dict[str, str]) -> None:
    """Update non-secret config keys in .env while preserving existing entries (including ELEVENLABS_API_KEY)."""
    ensure_env_file()
    lines = ENV_PATH.read_text(encoding="utf-8").splitlines() if ENV_PATH.exists() else []
    seen = set()
    new_lines = []
    for line in lines:
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in line:
            new_lines.append(line)
            continue
        k, _v = line.split("=", 1)
        k_clean = k.strip()
        if k_clean in updates:
            new_lines.append(f"{k_clean}={updates[k_clean]}")
            seen.add(k_clean)
        else:
            new_lines.append(line)
    for k, v in updates.items():
        if k not in seen:
            new_lines.append(f"{k}={v}")
    ENV_PATH.write_text("\n".join(new_lines) + "\n", encoding="utf-8")


def get_api_key() -> str | None:
    load_dotenv(ENV_PATH, override=True)
    key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if key:
        return key
    if ENV_PATH.exists():
        vals = dotenv_values(ENV_PATH)
        key = (vals.get("ELEVENLABS_API_KEY") or "").strip()
        if key:
            return key
    return None


def check_cli_auth() -> dict | None:
    cli = find_cli()
    if not cli:
        return None
    res = subprocess.run([cli, "user", "get", "--format", "json"], capture_output=True, text=True, encoding="utf-8")
    if res.returncode != 0:
        return None
    try:
        return json.loads(res.stdout)
    except json.JSONDecodeError:
        return None


def resolve_nara_via_sdk(client: ElevenLabs, cli: str | None = None) -> str:
    try:
        v = client.voices.get(voice_id=NARA_VOICE_ID)
        print(f"[setup] Voice Nara ditemukan langsung: {v.name} ({v.voice_id})")
        return v.voice_id
    except Exception:
        pass

    # Check if already copied under another ID in My Voices
    all_v = client.voices.search(search="Nara")
    for v in getattr(all_v, "voices", []) or []:
        if "nara" in (v.name or "").lower():
            print(f"[setup] Voice Nara ditemukan di My Voices: {v.name} ({v.voice_id})")
            return v.voice_id

    # Add shared voice (free_users_allowed = true); fall back to OAuth CLI if .env key lacks voices_write
    print("[setup] Menambahkan Nara dari Shared Voice Library ke My Voices akun ini...")
    try:
        added = client.voices.share(
            public_user_id=NARA_PUBLIC_USER_ID,
            voice_id=NARA_VOICE_ID,
            new_name=NARA_NAME,
            bookmarked=True,
        )
        print(f"[setup] Nara berhasil ditambahkan: {added.voice_id}")
        return added.voice_id
    except Exception as exc:
        if cli and ("voices_write" in str(exc) or "missing_permissions" in str(exc) or "401" in str(exc)):
            print("[setup] Key .env tidak memiliki izin voices_write -> memakai OAuth CLI untuk menambahkan Nara...")
            return resolve_nara_via_cli(cli)
        raise


def resolve_nara_via_cli(cli: str) -> str:
    # Strip ELEVENLABS_API_KEY and run in temp dir so CLI does not auto-read project .env and uses OAuth credentials
    cli_env = {k: v for k, v in os.environ.items() if k != "ELEVENLABS_API_KEY"}
    tmp_cwd = tempfile.gettempdir()
    r = subprocess.run([cli, "voices", "get", "--voice-id", NARA_VOICE_ID, "--format", "json"],
                       capture_output=True, text=True, encoding="utf-8", env=cli_env, cwd=tmp_cwd)
    if r.returncode == 0:
        data = json.loads(r.stdout)
        print(f"[setup] Voice Nara ditemukan via CLI: {data.get('name')} ({data.get('voice_id')})")
        return data.get("voice_id", NARA_VOICE_ID)

    rs = subprocess.run([cli, "voices", "search", "--search", "Nara", "--format", "json"],
                        capture_output=True, text=True, encoding="utf-8", env=cli_env, cwd=tmp_cwd)
    if rs.returncode == 0:
        for v in json.loads(rs.stdout).get("voices", []):
            if "nara" in (v.get("name") or "").lower():
                print(f"[setup] Voice Nara ditemukan di My Voices via CLI: {v['name']} ({v['voice_id']})")
                return v["voice_id"]

    print("[setup] Menambahkan Nara dari Shared Voice Library via CLI...")
    ra = subprocess.run([
        cli, "voices", "share",
        "--public-user-id", NARA_PUBLIC_USER_ID,
        "--voice-id", NARA_VOICE_ID,
        "--new-name", NARA_NAME,
        "--bookmarked", "true",
        "--format", "json",
    ], capture_output=True, text=True, encoding="utf-8", env=cli_env, cwd=tmp_cwd)
    if ra.returncode != 0:
        raise RuntimeError(f"Gagal menambahkan Nara: {ra.stderr.strip() or ra.stdout.strip()}")
    added_id = json.loads(ra.stdout).get("voice_id", NARA_VOICE_ID)
    print(f"[setup] Nara berhasil ditambahkan: {added_id}")
    return added_id


def main() -> int:
    parser = argparse.ArgumentParser(description="Setup ElevenLabs & voice Nara after git pull.")
    parser.add_argument("--connect", action="store_true", help="Open browser OAuth to create .env key if unauthenticated.")
    args = parser.parse_args()

    ensure_env_file()
    key = get_api_key()
    cli = find_cli()
    cli_user = check_cli_auth() if not key else None

    if not key and not cli_user:
        if args.connect:
            npx = find_npx()
            if not npx:
                print("[ERROR] Node/npx tidak ditemukan dan belum ada ELEVENLABS_API_KEY di .env.")
                return 1
            print("[setup] Belum ada auth ElevenLabs. Membuka halaman otorisasi browser ke .env...")
            subprocess.run([npx, "-y", "@elevenlabs/cli@latest", "onboard", "connect", "--env-path", str(ENV_PATH)], check=True)
            key = get_api_key()
        else:
            print("[ACTION NEEDED] Belum ada ELEVENLABS_API_KEY di .env dan CLI global belum login.")
            print("Jalankan:  .venv\\Scripts\\python.exe scripts\\setup_elevenlabs.py --connect")
            return 2

    if key:
        client = ElevenLabs(api_key=key)
        u = client.user.get()
        sub = u.subscription
        rem = (sub.character_limit or 0) - (sub.character_count or 0)
        print(f"[auth] SDK (.env) OK | tier={sub.tier} | sisa kuota={rem}/{sub.character_limit} karakter")
        voice_id = resolve_nara_via_sdk(client, cli)
    else:
        assert cli and cli_user
        sub = cli_user.get("subscription", {})
        rem = sub.get("character_limit", 0) - sub.get("character_count", 0)
        print(f"[auth] Global CLI OK | tier={sub.get('tier')} | sisa kuota={rem}/{sub.get('character_limit')} karakter")
        voice_id = resolve_nara_via_cli(cli)

    update_env_keys({
        "ELEVENLABS_VOICE_ID": voice_id,
        "ELEVENLABS_PUBLIC_USER_ID": NARA_PUBLIC_USER_ID,
        "ELEVENLABS_MODEL_ID": DEFAULT_MODEL_ID,
        "ELEVENLABS_LANGUAGE_CODE": DEFAULT_LANG,
    })
    print(f"[done] .env dikonfigurasi -> ELEVENLABS_VOICE_ID={voice_id}, model={DEFAULT_MODEL_ID}, lang={DEFAULT_LANG}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
