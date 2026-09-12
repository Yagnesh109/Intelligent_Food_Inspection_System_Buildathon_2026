from fastapi import FastAPI
from routers.inspector import router as inspector_router

app = FastAPI(title="Intelligent Food Inspection API")

# Mount your inspector module to the main application
app.include_router(inspector_router)

@app.get("/")
def home():
    return {"message": "Food Inspection Backend is Running!"}