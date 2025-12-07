from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import upload, transform, status
from dotenv import load_dotenv
import os

load_dotenv()

app = FastAPI(
    title="Neuro-learn API",
    description="Backend for Neuro-learn: Transforming educational content for neurodiverse learners.",
    version="1.0.0"
)

# CORS Configuration
origins = [
    "http://localhost:3000",
    "http://localhost:5173", # Vite default
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(upload.router, prefix="/api/upload", tags=["Upload"])
app.include_router(transform.router, prefix="/api/transform", tags=["Transform"])
app.include_router(status.router, prefix="/api/status", tags=["Status"])

@app.get("/")
async def root():
    return {"message": "Welcome to Neuro-learn API"}
