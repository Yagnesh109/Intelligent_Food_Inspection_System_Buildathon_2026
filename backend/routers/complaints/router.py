from fastapi import APIRouter, HTTPException, Query, status

from .schemas import Complaint, ComplaintCreate, ComplaintStatusUpdate
from .services import create_complaint, fetch_complaint, fetch_user_complaints, update_complaint_status


router = APIRouter(prefix="/api/complaints", tags=["Complaints"])


@router.post("", response_model=Complaint, status_code=status.HTTP_201_CREATED)
def submit_complaint(payload: ComplaintCreate):
    if payload.user_role != "civilian":
        raise HTTPException(status_code=403, detail="Only civilian accounts can submit complaints.")
    return create_complaint(payload)


@router.get("", response_model=list[Complaint])
def get_complaints(user_id: str | None = Query(None, min_length=3)):
    return fetch_user_complaints(user_id)


@router.get("/{complaint_id}", response_model=Complaint)
def get_complaint(complaint_id: str):
    complaint = fetch_complaint(complaint_id)
    if complaint is None:
        raise HTTPException(status_code=404, detail="Complaint not found.")
    return complaint


@router.patch("/{complaint_id}/status", response_model=Complaint)
def change_complaint_status(complaint_id: str, payload: ComplaintStatusUpdate):
    complaint = update_complaint_status(complaint_id, payload)
    if complaint is None:
        raise HTTPException(status_code=404, detail="Complaint not found.")
    return complaint
