from typing import Any, Literal

from pydantic import BaseModel, Field

ComplaintStatus = Literal["review", "action taken", "under inspection"]


class EvidenceFile(BaseModel):
    filename: str = Field(max_length=255)
    content_type: str = Field(max_length=100)
    data: str = Field(max_length=15_000_000)


class ComplaintCreate(BaseModel):
    user_id: str = Field(min_length=3, max_length=40)
    username: str = Field(min_length=3, max_length=50)
    user_role: Literal["civilian"]
    restaurant_data: dict[str, Any]
    context: str = Field(min_length=10, max_length=5000)
    evidence: list[EvidenceFile] = Field(default_factory=list, max_length=5)


class Complaint(BaseModel):
    complaint_id: str
    user_id: str
    username: str
    user_role: str
    restaurant_data: dict[str, Any]
    context: str
    evidence: list[EvidenceFile] = []
    status: str
    created_at: str


class ComplaintStatusUpdate(BaseModel):
    status: ComplaintStatus
