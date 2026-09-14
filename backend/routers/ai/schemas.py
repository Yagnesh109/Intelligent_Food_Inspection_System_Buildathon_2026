from typing import Any, Optional
from pydantic import BaseModel, Field


class RAGQueryRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=1000, description="Question asked by safety manager")


class RAGQueryResponse(BaseModel):
    question: str
    answer: str
    referenced_establishments: list[str] = []
    referenced_complaints: list[str] = []


class PriorityItem(BaseModel):
    id: str
    restaurant_id: str
    restaurant_name: str
    city: str
    address: str
    critical_score: int
    priority_level: str  # "Emergency", "High", "Medium"
    active_complaints_count: int
    last_audit_date: Optional[str] = None
    explainability_points: list[str]
    suggested_checklist: list[str]


class PriorityQueueResponse(BaseModel):
    records: list[PriorityItem]
    total_priority_count: int
    emergency_count: int
    high_count: int
