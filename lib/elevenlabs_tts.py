import base64
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

from dotenv import load_dotenv
from elevenlabs import ElevenLabs, VoiceSettings

ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env", override=True)

NARA_VOICE_ID = "kpuGiOkiaFKT5KG9iFbD"
NARA_PUBLIC_USER_ID = "b801b985cdc08764ca945c5a91e596e87a48f5afb26ee615659ddbdc9cdbf8dd"
NARA_VOICE_NAME = "Nara - Clear, Professional"

DEFAULT_VOICE_ID = os.environ.get("ELEVENLABS_VOICE_ID") or NARA_VOICE_ID
DEFAULT_MODEL_ID = os.environ.get("ELEVENLABS_MODEL_ID") or "eleven_v4"
DEFAULT_LANGUAGE_CODE = os.environ.get("ELEVENLABS_LANGUAGE_CODE") or "id"


def _find_cli() -> str | None:
    return shutil.which("elevenlabs") or shutil.which("elevenlabs.cmd")


def get_api_key() -> str | None:
    load_dotenv(ROOT_DIR / ".env", override=True)
    key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    return key or None


def get_client() -> ElevenLabs:
    """Create an ElevenLabs client using ELEVENLABS_API_KEY loaded from .env."""
    key = get_api_key()
    if not key:
        raise RuntimeError(
            "ELEVENLABS_API_KEY belum diset di .env. Jalankan `python scripts/setup_elevenlabs.py` "
            "atau pastikan `elevenlabs` CLI sudah login."
        )
    return ElevenLabs(api_key=key)


def _cli_tts_with_timestamps(
    text: str,
    audio_path: Path,
    alignment_path: Path | None,
    *,
    voice_id: str,
    model_id: str,
    language_code: str | None,
    stability: float | None,
    similarity_boost: float | None,
) -> dict:
    cli = _find_cli()
    if not cli:
        raise RuntimeError("Tidak ada ELEVENLABS_API_KEY di .env dan `elevenlabs` CLI tidak ditemukan.")
    cmd = [
        cli, "text-to-speech", "convert_with_timestamps",
        "--voice-id", voice_id,
        "--model-id", model_id,
        "--text", text,
        "--format", "json",
    ]
    if language_code:
        cmd.extend(["--language-code", language_code])
    if stability is not None:
        cmd.extend(["--voice-settings.stability", str(stability)])
    if similarity_boost is not None:
        cmd.extend(["--voice-settings.similarity-boost", str(similarity_boost)])

    cli_env = {k: v for k, v in os.environ.items() if k != "ELEVENLABS_API_KEY"}
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", env=cli_env, cwd=tempfile.gettempdir())
    if res.returncode != 0:
        raise RuntimeError(f"ElevenLabs CLI error: {res.stderr.strip() or res.stdout.strip()}")

    payload = json.loads(res.stdout)
    audio_path.parent.mkdir(parents=True, exist_ok=True)
    audio_path.write_bytes(base64.b64decode(payload["audio_base64"]))
    alignment = payload.get("alignment") or {}
    if alignment_path is not None:
        alignment_path.parent.mkdir(parents=True, exist_ok=True)
        alignment_path.write_text(json.dumps(alignment, ensure_ascii=False, indent=2), encoding="utf-8")
    return alignment


def synthesize_to_file(
    text: str,
    output_path: str | Path,
    *,
    voice_id: str = DEFAULT_VOICE_ID,
    model_id: str = DEFAULT_MODEL_ID,
    language_code: str | None = DEFAULT_LANGUAGE_CODE,
    stability: float | None = 0.58,
    similarity_boost: float | None = 0.78,
) -> Path:
    """Generate speech audio with Nara (default) and save to disk. Falls back to global CLI if .env key is absent."""
    out = Path(output_path)
    if not get_api_key():
        _cli_tts_with_timestamps(
            text, out, None,
            voice_id=voice_id, model_id=model_id, language_code=language_code,
            stability=stability, similarity_boost=similarity_boost,
        )
        return out

    client = get_client()
    kwargs: dict = {
        "text": text,
        "voice_id": voice_id,
        "model_id": model_id,
    }
    if language_code is not None:
        kwargs["language_code"] = language_code
    if stability is not None or similarity_boost is not None:
        kwargs["voice_settings"] = VoiceSettings(
            stability=0.5 if stability is None else stability,
            similarity_boost=0.75 if similarity_boost is None else similarity_boost,
        )

    try:
        audio = client.text_to_speech.convert(**kwargs)
        out.parent.mkdir(parents=True, exist_ok=True)
        with out.open("wb") as f:
            for chunk in audio:
                f.write(chunk)
        return out
    except Exception as exc:
        if "paid_plan_required" in str(exc) or "402" in str(exc):
            _cli_tts_with_timestamps(
                text, out, None,
                voice_id=voice_id, model_id=model_id, language_code=language_code,
                stability=stability, similarity_boost=similarity_boost,
            )
            return out
        raise


def synthesize_with_timestamps(
    text: str,
    audio_path: str | Path,
    alignment_path: str | Path | None = None,
    *,
    voice_id: str = DEFAULT_VOICE_ID,
    model_id: str = DEFAULT_MODEL_ID,
    language_code: str | None = DEFAULT_LANGUAGE_CODE,
    stability: float | None = 0.58,
    similarity_boost: float | None = 0.78,
) -> dict:
    """Generate speech audio + character alignment timestamps. Uses .env SDK or falls back to global CLI."""
    out_audio = Path(audio_path)
    out_align = Path(alignment_path) if alignment_path is not None else None

    if not get_api_key():
        return _cli_tts_with_timestamps(
            text, out_audio, out_align,
            voice_id=voice_id, model_id=model_id, language_code=language_code,
            stability=stability, similarity_boost=similarity_boost,
        )

    client = get_client()
    kwargs: dict = {
        "text": text,
        "voice_id": voice_id,
        "model_id": model_id,
    }
    if language_code is not None:
        kwargs["language_code"] = language_code
    if stability is not None or similarity_boost is not None:
        kwargs["voice_settings"] = VoiceSettings(
            stability=0.5 if stability is None else stability,
            similarity_boost=0.75 if similarity_boost is None else similarity_boost,
        )

    try:
        res = client.text_to_speech.convert_with_timestamps(**kwargs)
    except Exception as exc:
        if "paid_plan_required" in str(exc) or "402" in str(exc):
            return _cli_tts_with_timestamps(
                text, out_audio, out_align,
                voice_id=voice_id, model_id=model_id, language_code=language_code,
                stability=stability, similarity_boost=similarity_boost,
            )
        raise
    out_audio.parent.mkdir(parents=True, exist_ok=True)
    out_audio.write_bytes(base64.b64decode(res.audio_base_64))

    alignment = res.alignment.model_dump() if getattr(res, "alignment", None) else {}
    if out_align is not None:
        out_align.parent.mkdir(parents=True, exist_ok=True)
        out_align.write_text(json.dumps(alignment, ensure_ascii=False, indent=2), encoding="utf-8")

    return alignment
