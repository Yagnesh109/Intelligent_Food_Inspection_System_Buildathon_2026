import os
import uuid
import logging
from google import genai
from dotenv import load_dotenv
from datetime import datetime
from supabase import create_client, Client
from .schemas import AssignedTask, TaskStatus
from .schemas import PastInspection, EvidenceImage
from .schemas import InspectorProfile
from .schemas import SubmitReportRequest

logger = logging.getLogger(__name__)


class SupabaseConfigurationError(RuntimeError):
    """Raised when a database-backed service cannot access Supabase."""

# Load environment variables from the .env file
load_dotenv()

# --- BULLETPROOF SUPABASE INITIALIZATION ---
# This automatically strips any accidental spaces, quotes, or /rest/v1 paths 
# from your .env file that cause the PGRST125 error.
raw_url = os.getenv("SUPABASE_URL", "")
supabase_url = raw_url.strip().strip('"').strip("'").replace("/rest/v1/", "").replace("/rest/v1", "").rstrip("/")

raw_key = os.getenv("SUPABASE_KEY", "")
supabase_key = raw_key.strip().strip('"').strip("'")

def _create_supabase_client() -> Client | None:
    if (
        not supabase_url
        or not supabase_key
        or "your-project-id" in supabase_url
        or supabase_key == "your_supabase_secret_key_here"
    ):
        logger.warning(
            "Supabase is not configured. Add valid SUPABASE_URL and SUPABASE_KEY "
            "to backend/.env before using database-backed inspector endpoints."
        )
        return None

    try:
        return create_client(supabase_url, supabase_key)
    except Exception as exc:
        logger.warning("Supabase configuration is invalid: %s", exc)
        return None


supabase: Client | None = _create_supabase_client()


def _require_supabase() -> Client:
    if supabase is None:
        raise SupabaseConfigurationError(
            "Supabase is not configured. Set valid SUPABASE_URL and SUPABASE_KEY "
            "in backend/.env."
        )
    return supabase
# -------------------------------------------


def fetch_assigned_tasks(inspector_id: str, status_filter: TaskStatus | None = None):
    client = _require_supabase()
    # 1. Query the 'tasks' table for this inspector
    query = client.table("tasks").select("*").eq("inspector_id", inspector_id)
    
    # 2. Apply status filter if provided
    if status_filter:
        query = query.eq("status", status_filter.value)
         
    response = query.execute()
    
    # 3. Convert the returned dictionary rows into Pydantic models
    return [AssignedTask(**task) for task in response.data]


# --- Past Inspections ---

def fetch_past_inspections(inspector_id: str):
    client = _require_supabase()
    # Fetching all reports to populate the history view from the DB
    response = client.table("past_reports").select("*").execute()
    
    # Supabase automatically parses the JSONB evidence array into a Python list of dicts,
    # which Pydantic flawlessly maps to the EvidenceImage schema.
    return [PastInspection(**report) for report in response.data]


# --- Profile ---

def fetch_inspector_profile(inspector_id: str):
    client = _require_supabase()
    # Fetch profile from the 'inspectors' table
    response = client.table("inspectors").select("*").eq("inspector_id", inspector_id).execute()
    
    if response.data:
        return InspectorProfile(**response.data[0])
    
    # Return a default if a different ID is tested and not found in DB
    return InspectorProfile(
        inspector_id=inspector_id,
        name="Unknown Inspector",
        email="unknown@foodsafety.gov.in",
        phone="N/A",
        assigned_region="Unassigned",
        total_inspections_completed=0,
        current_status="Offline"
    )


# --- Report Processing ---

def ai_refine_text(raw_text: str) -> str:
    """
    Function Name: ai_refine_text
    Purpose: Refines the raw observations provided by the inspector using the Gemini SDK.
    Args:
        raw_text (str): The unprocessed observations from the inspector.
    Returns:
        str: A professionally refined version of the observations.
    """
    """
    Calls the new Gemini SDK to professionally format the inspector's raw field notes.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    
    # Safety fallback if the API key is missing
    if not api_key or api_key == "your_actual_api_key_here":
        return (
            f"**[Local Fallback] Standardized Observation:**\n"
            f"Upon inspection, the following was noted: {raw_text.capitalize()}."
        )

    try:
        # Using the new google.genai syntax
        client = genai.Client(api_key=api_key)
        
        prompt = (
            "You are a professional AI assistant for a government food safety inspector. "
            "Your job is to take the inspector's raw, messy field notes and rewrite them into a clean, "
            "grammatically perfect, and highly professional observation report. "
            "Do not add any fabricated facts or extra information. Just refine what is provided in simple and easy language.\n\n"
            f"Raw Notes: {raw_text}"
        )
        
        response = client.models.generate_content(
            model='gemini-3.5-flash',
            contents=prompt
        )
        return response.text.strip()
        
    except Exception as e:
        print(f"🚨 Gemini API Error: {e}")
        # Fallback to prevent app crash during a live demo
        return f"**Standardized Observation:**\n{raw_text.capitalize()}"

def process_report_submission(report: SubmitReportRequest, inspector_id: str):
    client = _require_supabase()
    # 1. Update the task status to COMPLETED strictly via update (not insert)
    try:
        client.table("tasks").update({"status": "Completed"}).eq("task_id", report.task_id).execute()
    except Exception as exc:
        logger.warning("Could not update task status in tasks table: %s", exc)
            
    # 2. Update status in the inspections table strictly via update (not insert)
    complaint_id = None
    try:
        insp_resp = client.table("inspections").update({"status": "Completed"}).eq("inspection_id", report.task_id).execute()
        if insp_resp.data:
            complaint_id = insp_resp.data[0].get("complaint_id")
    except Exception as exc:
        logger.warning("Could not update inspection status in inspections table: %s", exc)

    # 3. If there is a linked complaint_id, update complaint status to resolved
    if complaint_id:
        try:
            client.table("complaints").update({"status": "resolved"}).eq("complaint_id", complaint_id).execute()
        except Exception as exc:
            logger.warning("Could not update complaint status to resolved: %s", exc)

    # 4. Fetch the restaurant and location details from task or inspection to attach to the report
    task_resp = client.table("tasks").select("restaurant, location").eq("task_id", report.task_id).execute()
    restaurant_name = "Unknown Restaurant"
    location_name = "Unknown Location"
    if task_resp.data:
        restaurant_name = task_resp.data[0].get("restaurant") or restaurant_name
        location_name = task_resp.data[0].get("location") or location_name
    else:
        insp_resp = client.table("inspections").select("restaurant, location").eq("inspection_id", report.task_id).execute()
        if insp_resp.data:
            restaurant_name = insp_resp.data[0].get("restaurant") or restaurant_name
            location_name = insp_resp.data[0].get("location") or location_name
            
    # 5. Generate a dynamic ID and prep the evidence list for JSONB insertion
    new_report_id = f"REP-{str(uuid.uuid4())[:8].upper()}"
    evidence_data = [image.model_dump() for image in report.evidence]
    
    # 6. Insert the new historical record into the past_reports table
    new_history = {
        "report_id": new_report_id,
        "task_id": report.task_id,
        "restaurant": restaurant_name,
        "location": location_name,
        "date_completed": datetime.now().strftime("%Y-%m-%d"),
        "observations": report.final_observations, 
        "ai_flagged_issues": report.ai_flagged_issues,
        "evidence": evidence_data 
    }
    
    client.table("past_reports").insert(new_history).execute()