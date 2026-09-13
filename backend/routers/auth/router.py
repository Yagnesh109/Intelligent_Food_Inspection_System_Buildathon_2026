from fastapi import APIRouter, HTTPException, status

from .schemas import AuthResponse, SignInRequest, SignUpRequest
from .services import authenticate_user, create_user


router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.get("/inspectors")
def get_inspectors():
    from routers.inspector.services import _require_supabase
    return _require_supabase().table("app_users").select("user_id, username").eq("role", "inspector").order("username").execute().data


@router.post("/signup", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def signup(request: SignUpRequest):
    try:
        user = create_user(request.username, request.password, request.role)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from exc
    return {"status": "success", "user": user}


@router.post("/signin", response_model=AuthResponse)
def signin(request: SignInRequest):
    try:
        user = authenticate_user(request.username, request.password)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)) from exc
    return {"status": "success", "user": user}
