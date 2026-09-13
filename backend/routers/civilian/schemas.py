from enum import Enum
from typing import Any, Optional
from pydantic import BaseModel, Field


class ReportMode(str, Enum):
    IMAGE = "image"
    VOICE = "voice"
    MANUAL = "manual"


class CivilianReportRequest(BaseModel):
    user_id: Optional[str] = Field(default="CIV-ANON", description="ID of the reporting civilian")
    username: Optional[str] = Field(default="anonymous", description="Username of the reporting civilian")
    restaurant_id: Optional[str] = Field(default=None, description="Optional ID of the reported restaurant")
    restaurant_data: Optional[dict[str, Any]] = Field(default_factory=dict, description="Metadata dictionary for the reported restaurant")
    report_mode: ReportMode = Field(..., description="Report submission mode: 'image', 'voice', or 'manual'")
    image_data: Optional[str] = Field(default=None, description="Base64-encoded image string for image mode")
    audio_data: Optional[str] = Field(default=None, description="Base64-encoded audio string for voice mode")
    manual_text: Optional[str] = Field(default=None, description="Direct text input for manual mode")


class CivilianReportResponse(BaseModel):
    report_id: str
    complaint_id: Optional[str] = None
    user_id: Optional[str] = None
    username: Optional[str] = None
    report_mode: str
    hazard_type: str
    ai_analysis: str
    manual_text: Optional[str] = None
    restaurant: Optional[str] = None
    location: Optional[str] = None
    original_image: Optional[str] = None
    status: str = "Under Review"
    created_at: str

