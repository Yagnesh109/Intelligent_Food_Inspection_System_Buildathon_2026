from typing import Any, Literal

from pydantic import BaseModel, Field


InspectionStatus = Literal["scheduled", "in progress", "completed", "cancelled"]


class InspectionCreate(BaseModel):
    restaurant_data: dict[str, Any]
    complaint_id: str | None = None
    checklist: list[str] = Field(min_length=1, max_length=30)
    inspector_ids: list[str] = Field(min_length=1, max_length=20)
    scheduled_date: str
    scheduled_time: str


class Inspection(BaseModel):
    inspection_id: str
    restaurant_data: dict[str, Any]
    complaint_id: str | None = None
    checklist: list[str]
    inspector_ids: list[str]
    scheduled_date: str
    scheduled_time: str
    status: str
    created_at: str
