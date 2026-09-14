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

    hazard_type = "Food Safety Violation"
    ai_analysis = ""

    # 1. Primary path: manual_text is provided (transcribed voice, image description, or typed text)
    if request.manual_text and request.manual_text.strip():
        ai_analysis = request.manual_text.strip()
        hazard_type = "Civilian Complaint"

        # Categorize hazard type using Gemini based on the transcribed text description
        try:
            client = _get_gemini_client()
            prompt = (
                "Categorize the following food safety complaint text into ONE concise hazard category "
                "(e.g. Contamination, Temperature Abuse, Pest Infestation, Hygiene Violation, Spoiled Food, Unsanitary Facility).\n"
                f"Complaint Text: \"{ai_analysis[:500]}\"\n"
                "Return ONLY the hazard category name (2-4 words max)."
            )
            response = client.models.generate_content(
                model="gemini-3.5-flash",
                contents=prompt,
            )
            cat = (response.text or "").strip()
            if cat and len(cat) < 60:
                hazard_type = cat
        except Exception as exc:
            logger.warning("Could not categorize hazard type via Gemini: %s. Using default category.", exc)

    # 2. Secondary path: Audio base64 provided directly (API direct call fallback)
    elif request.report_mode == ReportMode.VOICE and request.audio_data and request.audio_data.strip():
        audio_bytes, mime_type = _decode_base64_media(
            request.audio_data, default_mime="audio/webm"
        )
        audio_part = types.Part.from_bytes(data=audio_bytes, mime_type=mime_type)

        prompt = (
            "You are an expert food safety inspector analyzing an audio recording of a citizen's complaint. "
            "Listen to the audio, ignore background noise or static, and extract the HAZARD_TYPE and a structured FORMAL_REPORT.\n\n"
            "Format your response strictly as:\n"
            "HAZARD_TYPE: <concise hazard category>\n"
            "FORMAL_REPORT: <detailed official summary>"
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

    # 3. Secondary path: Image base64 provided directly (API direct call fallback)
    elif request.report_mode == ReportMode.IMAGE and request.image_data and request.image_data.strip():
        image_bytes, mime_type = _decode_base64_media(
            request.image_data, default_mime="image/jpeg"
        )
        image_part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type)

        prompt = (
            "You are an expert food safety inspector analyzing a citizen complaint image. "
            "Examine the photograph for sanitary breaches, temperature abuse, adulteration, or hygiene risks.\n\n"
            "Respond in the exact format:\n"
            "HAZARD_TYPE: <concise category>\n"
            "FORMAL_REPORT: <structured professional inspection assessment>"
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
            detail="Complaint description text ('manual_text') is required to submit a complaint.",
        )

    # Extract metadata for Supabase complaints table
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

    complaint_id = f"CMP-{uuid.uuid4().hex[:8].upper()}"

    # Prepare evidence list if image attached
    evidence_list = []
    if request.image_data:
        evidence_list.append({
            "filename": "hazard_photo.jpg",
            "content_type": "image/jpeg",
            "data": request.image_data,
        })

    # Prepare payload for Supabase 'complaints' table (read by My Complaints, Admin Dashboard, Inspectors)
    complaint_payload = {
        "complaint_id": complaint_id,
        "user_id": request.user_id or "CIV-ANON",
        "username": (request.username or "anonymous").strip().lower(),
        "user_role": "civilian",
        "restaurant_data": request.restaurant_data or {},
        "context": request.manual_text or ai_analysis or "Food Safety Hazard Complaint",
        "evidence": evidence_list,
        "status": "review",
    }

    # Legacy payload for 'civilian_reports' table
    civilian_report_payload = {
        "complaint_id": complaint_id,
        "hazard_type": hazard_type,
        "ai_analysis": ai_analysis,
        "original_image": request.image_data,
        "description": request.manual_text,
        "raised_by": request.username or request.user_id,
        "restaurant": restaurant_name or request.restaurant_id,
        "location": location_name,
        "status": "Under Review",
    }

    saved_complaint = None

    try:
        supabase_client = _require_supabase()
        
        # 1. Primary Save: Insert into 'complaints' table
        complaint_res = supabase_client.table("complaints").insert(complaint_payload).execute()
        if complaint_res.data:
            saved_complaint = complaint_res.data[0]
            logger.info("Successfully persisted civilian complaint %s to Supabase 'complaints' table.", complaint_id)

        # 2. Increment complaint count in restaurant_directory table if restaurant_id is known
        restaurant_id = request.restaurant_id or request.restaurant_data.get("restaurant_id") or request.restaurant_data.get("Restaurant ID")
        if restaurant_id:
            try:
                rest_res = supabase_client.table("restaurant_directory").select("complaints").eq("Restaurant ID", str(restaurant_id)).limit(1).execute()
                current_cnt = rest_res.data[0].get("complaints", 0) if rest_res.data else 0
                supabase_client.table("restaurant_directory").update({"complaints": (current_cnt or 0) + 1}).eq("Restaurant ID", str(restaurant_id)).execute()
            except Exception as count_err:
                logger.warning("Could not update restaurant_directory complaint count: %s", count_err)

        # 3. Secondary Save: Insert into 'civilian_reports' table if available
        try:
            supabase_client.table("civilian_reports").insert(civilian_report_payload).execute()
        except Exception as civ_err:
            logger.info("Optional 'civilian_reports' table notice: %s", civ_err)

        if saved_complaint:
            return {
                "report_id": saved_complaint.get("complaint_id", complaint_id),
                "complaint_id": saved_complaint.get("complaint_id", complaint_id),
                "user_id": saved_complaint.get("user_id", request.user_id),
                "username": saved_complaint.get("username", request.username),
                "report_mode": request.report_mode.value,
                "hazard_type": hazard_type,
                "ai_analysis": ai_analysis,
                "manual_text": request.manual_text,
                "restaurant": restaurant_name,
                "location": location_name,
                "original_image": request.image_data,
                "status": "Under Review",
                "created_at": saved_complaint.get("created_at", datetime.now(timezone.utc).isoformat()),
            }

    except Exception as exc:
        logger.error("Error persisting record to Supabase 'complaints' table: %s", exc)

    return {
        "report_id": complaint_id,
        "complaint_id": complaint_id,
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


def transcribe_audio_to_text(audio_base64: str) -> str:
    """Converts base64 audio recording into text description using Gemini 1.5 Flash."""
    audio_bytes, mime_type = _decode_base64_media(audio_base64, default_mime="audio/webm")
    audio_part = types.Part.from_bytes(data=audio_bytes, mime_type=mime_type)

    prompt = (
        "You are an expert audio transcription assistant transcribing a citizen's spoken food safety complaint. "
        "Listen to the ENTIRE audio recording carefully from start to finish. "
        "Transcribe ALL spoken words, sentences, and observations completely and accurately without omitting or truncating any part of the recording. "
        "Return ONLY the complete, full transcribed text string without any markdown quotes, commentary, or prefixes."
    )

    client = _get_gemini_client()
    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash",
            contents=[audio_part, prompt],
        )
        return (response.text or "").strip()
    except Exception as exc:
        logger.error("Audio transcription failed: %s", exc)
        raise HTTPException(status_code=500, detail=f"Audio transcription failed: {exc}")


def extract_text_from_image(image_base64: str) -> str:
    """Extracts food safety hazard description from image using Gemini 1.5 Flash Vision formatted as a formal complaint."""
    image_bytes, mime_type = _decode_base64_media(image_base64, default_mime="image/jpeg")
    image_part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type)

    prompt = (
        "You are an expert food safety inspector analyzing a citizen's complaint photograph. "
        "Examine the photograph carefully and generate a formal, professional food safety complaint based on the observed visual evidence. "
        "Write directly from the perspective of a concerned citizen submitting an official hazard report to health authorities. "
        "Focus on specific safety violations shown (e.g. unhygienic food handling, cross-contamination, pest evidence, improper temperature storage, spoiled/expired food). "
        "Do NOT write passive descriptions like 'The image depicts...' or 'The photo shows...'. Instead, write a direct, formal complaint text such as: "
        "'I am filing a formal food safety complaint regarding severe hygiene violations observed at this establishment. Upon inspection of the food served, I observed...'. "
        "Return ONLY the formal complaint text without any markdown or extra commentary."
    )

    client = _get_gemini_client()
    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash",
            contents=[image_part, prompt],
        )
        return (response.text or "").strip()
    except Exception as exc:
        logger.error("Image text extraction failed: %s", exc)
        raise HTTPException(status_code=500, detail=f"Image text extraction failed: {exc}")


def refine_complaint_text(raw_text: str) -> str:
    """Refines raw civilian user input into a formal, professional food safety complaint using Gemini 1.5 Flash."""
    if not raw_text or not raw_text.strip():
        return ""

    prompt = (
        "You are an expert food safety communication assistant. "
        "Take the following informal citizen complaint notes/text and rewrite it into a clear, professional, formal food safety complaint suitable for regulatory inspection.\n\n"
        "Original Citizen Notes:\n"
        f"\"{raw_text.strip()}\"\n\n"
        "Instructions:\n"
        "- Maintain all original factual details provided by the citizen (place, observation, items, symptoms).\n"
        "- Convert casual, colloquial, or ungrammatical phrasing into formal, objective, professional complaint language.\n"
        "- Highlight health risk and sanitary concerns clearly.\n"
        "- Return ONLY the refined formal complaint text without any prefixes, quotes, markdown formatting, or preamble."
    )

    client = _get_gemini_client()
    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash",
            contents=prompt,
        )
        return (response.text or "").strip()
    except Exception as exc:
        logger.error("Text refinement failed: %s", exc)
        raise HTTPException(status_code=500, detail=f"Text refinement failed: {exc}")




