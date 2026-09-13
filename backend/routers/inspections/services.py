import uuid
import re
import logging

logger = logging.getLogger(__name__)

from postgrest.exceptions import APIError

from routers.inspector.services import _require_supabase

from .schemas import InspectionCreate


def create_inspection(payload: InspectionCreate) -> dict:
    client = _require_supabase()
    restaurant = payload.restaurant_data
    restaurant_name = restaurant.get("Restaurant Name") or restaurant.get("restaurant_name") or "Unknown establishment"
    location = restaurant.get("Address") or restaurant.get("address") or restaurant.get("City") or restaurant.get("city") or "Unknown location"
    category = restaurant.get("category") or "General"
    inspector_id = payload.inspector_ids[0]
    inspection = {
        "inspection_id": f"INSP-{uuid.uuid4().hex[:8].upper()}",
        "restaurant": restaurant_name,
        "location": location,
        "zone": category,
        "objective": ", ".join(payload.checklist),
        "type": "Complaint-based" if payload.complaint_id else "Routine",
        "priority": "High" if payload.complaint_id else "Medium",
        "assigned_date": payload.scheduled_date,
        "inspector_id": inspector_id,
        **payload.model_dump(),
        "status": "Scheduled",
    }
    for _ in range(8):
        try:
            response = client.table("inspections").insert(inspection).execute()
            break
        except APIError as exc:
            missing_column = re.search(r"Could not find the '([^']+)' column", str(exc))
            if missing_column and missing_column.group(1) in inspection:
                inspection.pop(missing_column.group(1))
                continue
            if "not-null constraint" in str(exc):
                raise RuntimeError(
                    "The Supabase inspections table has a required column without a value. "
                    "Make that column nullable or add a default, then retry."
                ) from exc
            raise
    else:
        raise RuntimeError("The Supabase inspections table schema could not accept the inspection record.")
    
    # 1. Also create a record in 'tasks' table for the primary inspector so it shows in assigned tasks
    task_id = inspection.get("inspection_id")
    try:
        task_data = {
            "task_id": task_id,
            "inspector_id": inspector_id,
            "restaurant": restaurant_name,
            "location": location,
            "zone": category,
            "objective": ", ".join(payload.checklist),
            "status": "Pending",
            "assigned_date": payload.scheduled_date
        }
        client.table("tasks").insert(task_data).execute()
    except Exception as exc:
        logger.warning("Could not insert into tasks table: %s", exc)

    # 2. If this inspection was initiated from a civilian complaint, update complaint status
    if payload.complaint_id:
        try:
            client.table("complaints").update({"status": "under inspection"}).eq("complaint_id", payload.complaint_id).execute()
        except Exception as exc:
            logger.warning("Could not update complaint status: %s", exc)

    return response.data[0]


def list_inspections(inspector_id: str | None = None) -> list[dict]:
    client = _require_supabase()
    query = client.table("inspections").select("*")
    if inspector_id:
        query = query.filter("inspector_ids", "cs", f'["{inspector_id}"]')
    return query.order("scheduled_date").order("scheduled_time").execute().data


def get_inspection(inspection_id: str) -> dict | None:
    client = _require_supabase()
    response = client.table("inspections").select("*").eq("inspection_id", inspection_id).limit(1).execute()
    return response.data[0] if response.data else None
