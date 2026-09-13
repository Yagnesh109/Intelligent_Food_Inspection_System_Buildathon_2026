import uuid

from routers.inspector.services import _require_supabase

from .schemas import ComplaintCreate, ComplaintStatusUpdate


def create_complaint(payload: ComplaintCreate) -> dict:
    client = _require_supabase()
    complaint = {
        "complaint_id": f"CMP-{uuid.uuid4().hex[:8].upper()}",
        "user_id": payload.user_id,
        "username": payload.username.strip().lower(),
        "user_role": payload.user_role,
        "restaurant_data": payload.restaurant_data,
        "context": payload.context.strip(),
        "evidence": [item.model_dump() for item in payload.evidence],
        "status": "review",
    }
    response = client.table("complaints").insert(complaint).execute()
    restaurant_id = payload.restaurant_data.get("restaurant_id")
    if restaurant_id:
        restaurant = client.table("restaurant_directory").select("complaints").eq("Restaurant ID", restaurant_id).limit(1).execute()
        current_count = restaurant.data[0].get("complaints", 0) if restaurant.data else 0
        client.table("restaurant_directory").update({"complaints": (current_count or 0) + 1}).eq("Restaurant ID", restaurant_id).execute()
    return response.data[0]


def fetch_user_complaints(user_id: str | None = None) -> list[dict]:
    client = _require_supabase()
    query = client.table("complaints").select("*")
    if user_id:
        query = query.eq("user_id", user_id)
    response = query.order("created_at", desc=True).execute()
    return response.data


def fetch_complaint(complaint_id: str) -> dict | None:
    client = _require_supabase()
    response = client.table("complaints").select("*").eq("complaint_id", complaint_id).limit(1).execute()
    return response.data[0] if response.data else None


def update_complaint_status(complaint_id: str, payload: ComplaintStatusUpdate) -> dict | None:
    client = _require_supabase()
    response = client.table("complaints").update({"status": payload.status}).eq("complaint_id", complaint_id).execute()
    return response.data[0] if response.data else None
