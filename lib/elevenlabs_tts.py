import base64
import json
import os
from pathlib import Path

from dotenv import load_dotenv
from elevenlabs import ElevenLabs, VoiceSettings

ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env", override=True)

DEFAULT_VOICE_ID = os.environ.get("ELEVENLABS_VOICE_ID", "ktuV36QFA8RfcsGzO0Ss")
DEFAULT_MODEL_ID = "eleven_v4"


def get_client() -> ElevenLabs:
    """Create an ElevenLabs client using ELEVENLABS_API_KEY loaded from .env."""
    load_dotenv(ROOT_DIR / ".env", override=True)
    return ElevenLabs(api_key=os.environ.get("ELEVENLABS_API_KEY"))


def synthesize_to_file(
    text: str,
    output_path: str | Path,
    *,
    voice_id: str = DEFAULT_VOICE_ID,
    model_id: str = DEFAULT_MODEL_ID,
    language_code: str | None = None,
    stability: float | None = None,
    similarity_boost: float | None = None,
) -> Path:
    """Generate speech audio with the project's default voice and save to disk."""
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

    audio = client.text_to_speech.convert(**kwargs)
    out = Path(output_path)
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("wb") as f:
        for chunk in audio:
            f.write(chunk)
    return out


def synthesize_with_timestamps(
    text: str,
    audio_path: str | Path,
    alignment_path: str | Path | None = None,
    *,
    voice_id: str = DEFAULT_VOICE_ID,
    model_id: str = DEFAULT_MODEL_ID,
    language_code: str | None = None,
    stability: float | None = None,
    similarity_boost: float | None = None,
) -> dict:
    """Generate speech audio plus character/word alignment timestamps."""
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

    res = client.text_to_speech.convert_with_timestamps(**kwargs)
    out_audio = Path(audio_path)
    out_audio.parent.mkdir(parents=True, exist_ok=True)
    out_audio.write_bytes(base64.b64decode(res.audio_base_64))

    alignment = res.alignment.model_dump() if getattr(res, "alignment", None) else {}
    if alignment_path is not None:
        out_align = Path(alignment_path)
        out_align.parent.mkdir(parents=True, exist_ok=True)
        out_align.write_text(json.dumps(alignment, ensure_ascii=False, indent=2), encoding="utf-8")

    return alignment
