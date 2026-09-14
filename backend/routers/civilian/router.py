from fastapi import APIRouter, status

from .schemas import CivilianReportRequest, CivilianReportResponse
from .services import (
    analyze_and_store_hazard,
    transcribe_audio_to_text,
    extract_text_from_image,
    refine_complaint_text,
)

router = APIRouter(prefix="/api/civilian", tags=["Civilian Module"])


@router.post(
    "/report-hazard",
    response_model=CivilianReportResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Report a food hazard via manual text, voice recording, or image upload",
)
def report_hazard(payload: CivilianReportRequest):
    return analyze_and_store_hazard(payload)


@router.post("/transcribe-voice")
def transcribe_voice(payload: dict):
    audio_data = payload.get("audio_data")
    if not audio_data:
        return {"transcript": ""}
    transcript = transcribe_audio_to_text(audio_data)
    return {"transcript": transcript}


@router.post("/extract-image-text")
def extract_image_text(payload: dict):
    image_data = payload.get("image_data")
    if not image_data:
        return {"extracted_text": ""}
    extracted_text = extract_text_from_image(image_data)
    return {"extracted_text": extracted_text}


@router.post("/refine-text")
def refine_text(payload: dict):
    text = payload.get("text")
    if not text:
        return {"refined_text": ""}
    refined_text = refine_complaint_text(text)
    return {"refined_text": refined_text}


