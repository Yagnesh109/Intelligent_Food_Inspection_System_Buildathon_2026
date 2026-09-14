import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from routers.inspector import router as inspector_router
from routers.inspector.services import SupabaseConfigurationError
from routers.auth import router as auth_router
from routers.complaints import router as complaints_router
from routers.restaurants import router as restaurants_router
from routers.inspections import router as inspections_router
from routers.civilian import router as civilian_router
from routers.ai import router as ai_router

load_dotenv()

app = FastAPI(title="Intelligent Food Inspection API")

default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
configured_origins = os.getenv("CORS_ORIGINS") or os.getenv("FRONTEND_URL", "")
allowed_origins = [
    origin.strip().rstrip("/")
    for origin in configured_origins.split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins or default_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(SupabaseConfigurationError)
async def handle_supabase_configuration_error(
    request: Request, exc: SupabaseConfigurationError
):
    return JSONResponse(status_code=503, content={"detail": str(exc)})

# Mount your inspector module to the main application
app.include_router(inspector_router)
app.include_router(auth_router)
app.include_router(complaints_router)
app.include_router(restaurants_router)
app.include_router(inspections_router)
app.include_router(civilian_router)
app.include_router(ai_router)

@app.get("/")
def home():
    return {"message": "Food Inspection Backend is Running!"}
