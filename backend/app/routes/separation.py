
import uuid
import subprocess

from fastapi import APIRouter, HTTPException

from app.services.separator import separate_vocals

router = APIRouter()


@router.post("/separate/{audio_id}")
def separate_uploaded_audio(audio_id: str):

    # Validate the audio ID
    try:
        uuid.UUID(audio_id)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid audio ID."
        )

    try:
        result = separate_vocals(audio_id)
        return result

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except subprocess.TimeoutExpired:
        raise HTTPException(
            status_code=408,
            detail="Vocal separation timed out."
        )

    except subprocess.CalledProcessError as error:
        raise HTTPException(
            status_code=422,
            detail=error.stderr[-2000:] if error.stderr else "Demucs failed."
        )

    except RuntimeError as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
