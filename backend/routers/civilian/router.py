from fastapi import APIRouter, status

from .schemas import CivilianReportRequest, CivilianReportResponse
from .services import analyze_and_store_hazard

router = APIRouter(prefix="/api/civilian", tags=["Civilian Module"])


@router.post(
    "/report-hazard",
    response_model=CivilianReportResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Report a food hazard via manual text, voice recording, or image upload",
)
def report_hazard(payload: CivilianReportRequest):
    return analyze_and_store_hazard(payload)
