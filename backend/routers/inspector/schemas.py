from pydantic import BaseModel
from enum import Enum
from typing import List, Optional

# --- NEW SCHEMA ---
class EvidenceImage(BaseModel):
    image_data: str
    caption: str

class InspectionReport(BaseModel):
    task_id: str
    observations: str
    ai_flagged_issues: list[str] = []

# Define allowed statuses
class TaskStatus(str, Enum):
    PENDING = "Pending"
    IN_PROGRESS = "In Progress"
    COMPLETED = "Completed"

# Schema for a single assigned task
class AssignedTask(BaseModel):
    task_id: str
    restaurant: str
    location: str  # The location field is added here
    zone: str
    objective: str
    status: TaskStatus
    assigned_date: str
    inspector_id: str

# Schema for the API response
class TaskListResponse(BaseModel):
    status: str
    count: int
    tasks: List[AssignedTask]

class PastInspection(BaseModel):
    report_id: str
    task_id: str
    restaurant: str
    location: str
    date_completed: str
    observations: str
    ai_flagged_issues: List[str]
    evidence: List[EvidenceImage] = []  # --- UPDATED FIELD ---

class PastInspectionListResponse(BaseModel):
    status: str
    count: int
    inspections: List[PastInspection]

# --- Profile Schema ---
class InspectorProfile(BaseModel):
    inspector_id: str
    name: str
    email: str
    phone: str
    assigned_region: str
    total_inspections_completed: int
    current_status: str

# --- SUBMIT REPORT SCHEMAS ---

# New schemas for the AI Refinement feature
class RefineTextRequest(BaseModel):
    raw_text: str

class RefineTextResponse(BaseModel):
    status: str
    refined_text: str

# Updated schemas for the final submission
class SubmitReportRequest(BaseModel):
    task_id: str
    final_observations: str
    evidence: List[EvidenceImage] = []  # --- UPDATED FIELD ---
    ai_flagged_issues: List[str] = []

class SubmitReportResponse(BaseModel):
    status: str
    message: str