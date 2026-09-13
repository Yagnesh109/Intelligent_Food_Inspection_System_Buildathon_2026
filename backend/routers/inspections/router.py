from fastapi import APIRouter, HTTPException, Query, status

from .schemas import Inspection, InspectionCreate
from .services import create_inspection, get_inspection, list_inspections


router = APIRouter(prefix="/api/inspections", tags=["Inspections"])


@router.post("", response_model=Inspection, status_code=status.HTTP_201_CREATED)
def submit_inspection(payload: InspectionCreate):
    return create_inspection(payload)


@router.get("", response_model=list[Inspection])
def get_inspections(inspector_id: str | None = Query(None, min_length=3)):
    return list_inspections(inspector_id)


@router.get("/{inspection_id}", response_model=Inspection)
def get_inspection_detail(inspection_id: str):
    inspection = get_inspection(inspection_id)
    if inspection is None:
        raise HTTPException(status_code=404, detail="Inspection not found.")
    return inspection
