import base64
from datetime import datetime, timezone
import logging
import os
import re
import uuid

from fastapi import HTTPException
from google import genai
from google.genai import types

from routers.inspector.services import _require_supabase
from .schemas import CivilianReportRequest, ReportMode

logger = logging.getLogger(__name__)


def _get_gemini_client() -> genai.Client:
    """Initializes Google GenAI client using GEMINI_API_KEY environment variable."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "your_actual_api_key_here":
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY is not configured in backend environment.",
        )
    return genai.Client(api_key=api_key)


def _parse_ai_output(raw_text: str) -> tuple[str, str]:
    """Extract HAZARD_TYPE and FORMAL_REPORT from model output."""
    hazard_type = "Identified Food Hazard"
    formal_report = raw_text.strip()

    hazard_match = re.search(
        r"HAZARD_TYPE:\s*(.+?)(?=\n|FORMAL_REPORT:|$)", raw_text, re.IGNORECASE
    )
    if hazard_match:
        hazard_type = hazard_match.group(1).strip()

    report_match = re.search(
        r"FORMAL_REPORT:\s*(.+)", raw_text, re.IGNORECASE | re.DOTALL
    )
    if report_match:
        formal_report = report_match.group(1).strip()

    return hazard_type, formal_report


def _decode_base64_media(base64_str: str, default_mime: str) -> tuple[bytes, str]:
    """
    Extracts MIME type and raw bytes from a base64 data URI or raw base64 string.
    Supports data URI prefixes like 'data:audio/webm;codecs=opus;base64,...' or 'data:image/jpeg;base64,...'.
    """
    mime_type = default_mime
    cleaned = base64_str.strip()

    if cleaned.startswith("data:") and ";base64," in cleaned:
        header, encoded = cleaned.split(";base64,", 1)
        raw_mime = header[5:].strip()  # Strip leading 'data:'
        # Extract primary MIME type even if parameters/codecs are appended
        extracted_mime = raw_mime.split(";")[0].strip()
        if extracted_mime:
            mime_type = extracted_mime
    else:
        encoded = cleaned

    try:
        data_bytes = base64.b64decode(encoded.strip())
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to decode base64 media payload: {exc}",
        )

    if not data_bytes:
        raise HTTPException(
            status_code=400,
            detail="Decoded media data is empty.",
        )

    return data_bytes, mime_type


def analyze_and_store_hazard(request: CivilianReportRequest) -> dict:
    """
    Analyzes civilian-submitted hazard report using Google Gemini 1.5 Flash multimodal capabilities:
    1. 'manual': Bypasses AI entirely, sets hazard_type='Manual Submission' and ai_analysis=manual_text.
    2. 'voice': Directly processes audio bytes in memory using Gemini 1.5 Flash native audio perception.
    3. 'image': Directly processes image bytes in memory using Gemini 1.5 Flash vision.
    Saves final payload to the 'civilian_reports' table in Supabase, unconditionally preserving original_image.
    """
    hazard_type = "Unspecified Hazard"
    ai_analysis = ""

    # 1. Manual Mode: Bypass AI completely
    if request.report_mode == ReportMode.MANUAL:
        if not request.manual_text or not request.manual_text.strip():
            raise HTTPException(
                status_code=400,
                detail="manual_text is required when report_mode is 'manual'.",
            )
        hazard_type = "Manual Submission"
        ai_analysis = request.manual_text.strip()

    # 2. Voice Mode: Native Audio Perception with Gemini 3.5 Flash
    elif request.report_mode == ReportMode.VOICE:
        if not request.audio_data or not request.audio_data.strip():
            raise HTTPException(
                status_code=400,
                detail="audio_data (base64) is required when report_mode is 'voice'.",
            )

        audio_bytes, mime_type = _decode_base64_media(
            request.audio_data, default_mime="audio/webm"
        )
        audio_part = types.Part.from_bytes(data=audio_bytes, mime_type=mime_type)

        prompt = (
            "You are an expert food safety inspector analyzing an audio recording of a citizen's complaint. "
            "Listen to the audio, ignore background noise or static, and extract the HAZARD_TYPE and a structured FORMAL_REPORT.\n\n"
            "Format your response strictly as:\n"
            "HAZARD_TYPE: <concise hazard category, e.g. Contamination, Temperature Abuse, Pest Infestation, Hygiene Violation, Spoiled Food>\n"
            "FORMAL_REPORT: <detailed official summary of what the citizen observed, potential regulatory breaches, and recommended inspection actions>"
        )

        client = _get_gemini_client()
        try:
            response = client.models.generate_content(
                model="gemini-3.5-flash",
                contents=[audio_part, prompt],
            )
            raw_output = response.text or ""
            hazard_type, ai_analysis = _parse_ai_output(raw_output)
        except HTTPException:
            raise
        except Exception as exc:
            logger.error("Gemini voice analysis failed: %s", exc)
            raise HTTPException(
                status_code=502,
                detail=f"Gemini voice analysis failed: {exc}",
            )

    # 3. Image Mode: Vision Analysis with Gemini 3.5 Flash
    elif request.report_mode == ReportMode.IMAGE:
        if not request.image_data or not request.image_data.strip():
            raise HTTPException(
                status_code=400,
                detail="image_data (base64) is required when report_mode is 'image'.",
            )

        image_bytes, mime_type = _decode_base64_media(
            request.image_data, default_mime="image/jpeg"
        )
        image_part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type)

        prompt = (
            "You are an expert food safety inspector analyzing a citizen complaint image. "
            "Examine the photograph for sanitary breaches, temperature abuse, adulteration, or hygiene risks.\n\n"
            "Respond in the exact format:\n"
            "HAZARD_TYPE: <concise category, e.g. Cross-Contamination, Unsanitary Facility, Spoiled Food, Pest Evidence>\n"
            "FORMAL_REPORT: <structured professional inspection assessment detailing observed violations and potential hazards>"
        )

        client = _get_gemini_client()
        try:
            response = client.models.generate_content(
                model="gemini-3.5-flash",
                contents=[image_part, prompt],
            )
            raw_output = response.text or ""
            hazard_type, ai_analysis = _parse_ai_output(raw_output)
        except HTTPException:
            raise
        except Exception as exc:
            logger.error("Gemini image analysis failed: %s", exc)
            raise HTTPException(
                status_code=502,
                detail=f"Gemini image analysis failed: {exc}",
            )

    else:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported report_mode: '{request.report_mode}'. Allowed: 'manual', 'voice', 'image'.",
        )

    # Extract metadata for Supabase civilian_reports table
    restaurant_name = None
    location_name = None
    if request.restaurant_data:
        restaurant_name = request.restaurant_data.get("restaurant_name") or request.restaurant_data.get("Restaurant Name")
        location_name = (
            request.restaurant_data.get("address")
            or request.restaurant_data.get("Address")
            or request.restaurant_data.get("locality")
            or request.restaurant_data.get("Locality")
        )

    report_id = f"CIV-{uuid.uuid4().hex[:8].upper()}"

    # Supabase civilian_reports table columns:
    # complaint_id, hazard_type, ai_analysis, original_image, description, raised_by, restaurant, location, status
    # Note: original_image is saved unconditionally across all report modes
    db_payload = {
        "complaint_id": report_id,
        "hazard_type": hazard_type,
        "ai_analysis": ai_analysis,
        "original_image": request.image_data,
        "description": request.manual_text,
        "raised_by": request.username or request.user_id,
        "restaurant": restaurant_name or request.restaurant_id,
        "location": location_name,
        "status": "Under Review",
    }

    # Save to the civilian_reports table in Supabase
    try:
        supabase_client = _require_supabase()
        response = supabase_client.table("civilian_reports").insert(db_payload).execute()
        if response.data:
            inserted = response.data[0]
            return {
                "report_id": inserted.get("complaint_id", report_id),
                "complaint_id": inserted.get("complaint_id", report_id),
                "user_id": request.user_id,
                "username": request.username,
                "report_mode": request.report_mode.value,
                "hazard_type": inserted.get("hazard_type", hazard_type),
                "ai_analysis": inserted.get("ai_analysis", ai_analysis),
                "manual_text": inserted.get("description", request.manual_text),
                "restaurant": inserted.get("restaurant", restaurant_name),
                "location": inserted.get("location", location_name),
                "original_image": inserted.get("original_image", request.image_data),
                "status": inserted.get("status", "Under Review"),
                "created_at": inserted.get("created_at", datetime.now(timezone.utc).isoformat()),
            }
    except Exception as exc:
        logger.warning(
            "Could not persist record to Supabase 'civilian_reports' table: %s. Returning generated report.",
            exc,
        )

    return {
        "report_id": report_id,
        "complaint_id": report_id,
        "user_id": request.user_id,
        "username": request.username,
        "report_mode": request.report_mode.value,
        "hazard_type": hazard_type,
        "ai_analysis": ai_analysis,
        "manual_text": request.manual_text,
        "restaurant": restaurant_name,
        "location": location_name,
        "original_image": request.image_data,
        "status": "Under Review",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

