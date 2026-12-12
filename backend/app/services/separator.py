
import subprocess
import sys
from pathlib import Path

from app.services.audio_utils import OUTPUT_DIR

SEPARATION_DIR = OUTPUT_DIR / "separated"
SEPARATION_DIR.mkdir(parents=True, exist_ok=True)


def separate_vocals(audio_id: str) -> dict:
    """Separate an uploaded song into vocals and instrumental."""

    input_file = OUTPUT_DIR / f"{audio_id}_normalized.wav"

    if not input_file.exists():
        raise FileNotFoundError("Normalized audio file not found.")

    command = [
        sys.executable,
        "-m", "demucs",
        "-n", "htdemucs",
        "--two-stems", "vocals",
        "-d", "cpu",
        "-j", "1",
        "-o", str(SEPARATION_DIR),
        str(input_file)
    ]

    subprocess.run(
        command,
        capture_output=True,
        text=True,
        check=True,
        timeout=3600
    )

    track_name = input_file.stem
    result_dir = SEPARATION_DIR / "htdemucs" / track_name

    vocals_file = result_dir / "vocals.wav"
    instrumental_file = result_dir / "no_vocals.wav"

    if not vocals_file.exists() or not instrumental_file.exists():
        raise RuntimeError("Demucs did not generate both audio tracks.")

    return {
        "success": True,
        "audio_id": audio_id,
        "vocals_file": str(vocals_file),
        "instrumental_file": str(instrumental_file),
        "message": "Vocal separation completed successfully."
    }
