import os
import shutil
import json
import subprocess
from pathlib import Path

FFMPEG_DIR = (
    r"C:\Users\ahsan_rdwa40b\AppData\Local\Microsoft\WinGet\Packages"
    r"\Gyan.FFmpeg.Essentials_Microsoft.Winget.Source_8wekyb3d8bbwe"
    r"\ffmpeg-9.0.2-essentials_build\bin"
)

FFMPEG = os.path.join(FFMPEG_DIR, "ffmpeg.exe")
FFPROBE = os.path.join(FFMPEG_DIR, "ffprobe.exe")

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
OUTPUT_DIR = Path(__file__).resolve().parents[2] / "outputs"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

MAX_DURATION = 15 * 60  # 15 minutes


def get_audio_file(audio_id: str) -> Path:
    """Find an uploaded audio file using its unique ID."""

    matches = [
        path for path in UPLOAD_DIR.glob(f"{audio_id}.*")
        if path.suffix.lower() in {
            ".mp3", ".wav", ".m4a", ".flac",
            ".aac", ".ogg", ".wma"
        }
    ]

    if len(matches) != 1:
        raise ValueError("Audio file not found.")

    return matches[0]


def inspect_audio(file_path: Path) -> dict:
    """Validate audio and retrieve its metadata."""

    result = subprocess.run(
        [
            FFPROBE,
            "-v", "error",
            "-select_streams", "a:0",
            "-show_entries",
            "stream=codec_name,sample_rate,channels",
            "-show_entries",
            "format=duration,format_name",
            "-of", "json",
            str(file_path)
        ],
        capture_output=True,
        text=True,
        check=True,
        timeout=30
    )

    data = json.loads(result.stdout)

    streams = data.get("streams", [])
    if not streams:
        raise ValueError("No valid audio stream found.")

    audio_stream = streams[0]
    duration = float(data["format"]["duration"])

    if duration <= 0:
        raise ValueError("Invalid audio duration.")

    if duration > MAX_DURATION:
        raise ValueError("Audio cannot exceed 15 minutes.")

    return {
        "duration": round(duration, 2),
        "codec": audio_stream.get("codec_name"),
        "sample_rate": int(audio_stream.get("sample_rate", 0)),
        "channels": audio_stream.get("channels"),
        "format": data["format"].get("format_name")
    }


def normalize_audio(file_path: Path, audio_id: str) -> Path:
    """Convert audio to standardized WAV format."""

    output_path = OUTPUT_DIR / f"{audio_id}_normalized.wav"

    subprocess.run(
        [
            FFMPEG,
            "-v", "error",
            "-i", str(file_path),
            "-map", "0:a:0",
            "-vn",
            "-ac", "2",
            "-ar", "44100",
            "-c:a", "pcm_s16le",
            "-y",
            str(output_path)
        ],
        capture_output=True,
        text=True,
        check=True,
        timeout=300
    )

    return output_path
