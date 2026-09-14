from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from routers.inspector import router as inspector_router
from routers.inspector.services import SupabaseConfigurationError
from routers.auth import router as auth_router
from routers.complaints import router as complaints_router
from routers.restaurants import router as restaurants_router
from routers.inspections import router as inspections_router
from routers.civilian import router as civilian_router
from routers.ai import router as ai_router

app = FastAPI(title="Intelligent Food Inspection API")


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