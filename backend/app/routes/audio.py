import subprocess
import json
import uuid

from fastapi import APIRouter, HTTPException

from app.services.audio_utils import (
    get_audio_file,
    inspect_audio,
    normalize_audio
)

router = APIRouter()


@router.post("/normalize/{audio_id}")
def normalize_uploaded_audio(audio_id: str):

    # Validate audio ID
    try:
        uuid.UUID(audio_id)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid audio ID."
        )

    try:
        # Find uploaded audio
        file_path = get_audio_file(audio_id)

        # Inspect audio
        metadata = inspect_audio(file_path)

        # Convert to WAV
        output_path = normalize_audio(file_path, audio_id)

        return {
            "success": True,
            "audio_id": audio_id,
            "original_audio": metadata,
            "normalized_audio": {
                "format": "WAV",
                "codec": "PCM 16-bit",
                "sample_rate": 44100,
                "channels": 2
            },
            "output_file": output_path.name,
            "message": "Audio validated and normalized successfully."
        }

    except FileNotFoundError:
        raise HTTPException(
            status_code=500,
            detail="FFmpeg or FFprobe is not installed or unavailable."
        )

    except subprocess.TimeoutExpired:
        raise HTTPException(
            status_code=408,
            detail="Audio processing timed out."
        )

    except subprocess.CalledProcessError:
        raise HTTPException(
            status_code=422,
            detail="Unable to decode or process this audio file."
        )

    except (ValueError, KeyError, TypeError, json.JSONDecodeError) as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )
