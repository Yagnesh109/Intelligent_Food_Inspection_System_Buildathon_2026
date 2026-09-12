# -- Assigned Tasks Service ---
from fastapi import APIRouter, Query
from .schemas import TaskListResponse, TaskStatus, InspectionReport
from .services import fetch_assigned_tasks

from .schemas import TaskListResponse, TaskStatus, InspectionReport, PastInspectionListResponse
from .services import fetch_assigned_tasks, fetch_past_inspections

# -- Inspector Profile Service ---
from .schemas import TaskListResponse, TaskStatus, InspectionReport, PastInspectionListResponse, InspectorProfile
from .services import fetch_assigned_tasks, fetch_past_inspections, fetch_inspector_profile

# --- Submit Report Service ---
from .schemas import (
    TaskListResponse, TaskStatus, PastInspectionListResponse, 
    InspectorProfile, SubmitReportRequest, SubmitReportResponse, 
    RefineTextRequest, RefineTextResponse
)
from .services import (
    fetch_assigned_tasks, fetch_past_inspections, 
    fetch_inspector_profile, process_report_submission, ai_refine_text
)

router = APIRouter(
    prefix="/api/inspector",
    tags=["Inspector Module"]
)

# ---Assigned Tasks Endpoint
@router.get("/assigned-tasks", response_model=TaskListResponse)
def get_assigned_tasks(
    inspector_id: str = Query(..., description="The ID of the logged-in inspector"),
    status: TaskStatus | None = Query(None, description="Optional: Filter by Pending, In Progress, or Completed")
):
    # Fetch data from the service layer
    tasks = fetch_assigned_tasks(inspector_id=inspector_id, status_filter=status)
    
    return {
        "status": "success",
        "count": len(tasks),
        "tasks": tasks
    }


@router.post("/submit-report", response_model=SubmitReportResponse)
def submit_report(
    report: SubmitReportRequest,
    inspector_id: str = Query(..., description="The ID of the logged-in inspector")
):
    # Process the submission through the service layer
    refined_text = process_report_submission(report, inspector_id)
    
    return {
        "status": "success",
        "message": f"Report for {report.task_id} successfully refined by AI and saved to history.",
        "refined_observations": refined_text
    }

# ---Past Inspections Endpoint
@router.get("/past-inspections", response_model=PastInspectionListResponse)
def get_past_inspections(
    inspector_id: str = Query(..., description="The ID of the logged-in inspector")
):
    # Fetch historical data from the service layer
    inspections = fetch_past_inspections(inspector_id=inspector_id)
    
    return {
        "status": "success",
        "count": len(inspections),
        "inspections": inspections
    }


# --- Profile Endpoint ---

@router.get("/profile", response_model=InspectorProfile)
def get_profile(
    inspector_id: str = Query(..., description="The ID of the logged-in inspector")
):
    profile = fetch_inspector_profile(inspector_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Inspector profile not found")
    return profile


# --- Submit Report ---

@router.post("/refine-text", response_model=RefineTextResponse)
def refine_text_endpoint(request: RefineTextRequest):
    """
    Called by the frontend when the user clicks 'Refine with AI'.
    Returns the cleaned text for the user to review and edit manually.
    """
    refined = ai_refine_text(request.raw_text)
    return {
        "status": "success",
        "refined_text": refined
    }

@router.post("/submit-report", response_model=SubmitReportResponse)
def submit_report(
    report: SubmitReportRequest,
    inspector_id: str = Query(..., description="The ID of the logged-in inspector")
):
    """
    Saves the final, user-approved report to the database.
    """
    process_report_submission(report, inspector_id)
    
    return {
        "status": "success",
        "message": f"Report for {report.task_id} successfully saved to history."
    }