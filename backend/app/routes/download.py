
from pathlib import Path
from uuid import UUID

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.services.audio_utils import OUTPUT_DIR

router = APIRouter()


@router.get("/download/{audio_id}/{track}")
def download_track(audio_id: str, track: str):
    try:
        UUID(audio_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid audio ID")

    track_files = {
        "vocals": "vocals.wav",
        "instrumental": "no_vocals.wav",
    }

    if track not in track_files:
        raise HTTPException(status_code=400, detail="Invalid track")

    track_path = (
        Path(OUTPUT_DIR)
        / "separated"
        / "htdemucs"
        / f"{audio_id}_normalized"
        / track_files[track]
    )

    if not track_path.is_file():
        raise HTTPException(status_code=404, detail="Track not found")

    return FileResponse(
        path=track_path,
        media_type="audio/wav",
        filename=track_files[track],
    )
