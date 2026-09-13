from fastapi import APIRouter, Query

from routers.inspector.services import _require_supabase


router = APIRouter(prefix="/api/restaurants", tags=["Restaurants"])


@router.get("")
def search_restaurants(
    search: str = Query("", max_length=100),
    limit: int = Query(50, ge=1, le=100),
    category: str | None = Query(None, max_length=60),
    page: int = Query(1, ge=1),
):
    client = _require_supabase()
    query = client.table("restaurant_directory").select("*", count="exact")
    if search.strip():
        query = query.ilike("Restaurant Name", f"%{search.strip()}%")
    if category:
        query = query.eq("category", category)
    start = (page - 1) * limit
    response = query.order("Restaurant Name").range(start, start + limit - 1).execute()
    return {"records": response.data, "page": page, "page_size": limit, "total": response.count or 0}


@router.get("/{restaurant_id}")
def get_restaurant(restaurant_id: str):
    client = _require_supabase()
    response = client.table("restaurant_directory").select("*").eq("Restaurant ID", restaurant_id).limit(1).execute()
    return response.data[0] if response.data else {}
