from fastapi import APIRouter, UploadFile, File, Form, HTTPException, BackgroundTasks
from app.models.schemas import UploadResponse, ContentType
from app.tasks.tasks import process_content
import uuid
import shutil
import os

router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/pdf", response_model=UploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    # Relaxed content type check
    # if file.content_type != "application/pdf":
    #     raise HTTPException(status_code=400, detail="File must be a PDF")
    
    file_id = str(uuid.uuid4())
    file_path = os.path.join(UPLOAD_DIR, f"{file_id}.pdf")
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    job_id = str(uuid.uuid4())
    # Trigger Celery task with specific task_id
    process_content.apply_async(args=[job_id, file_path, ContentType.PDF], task_id=job_id)
    
    return UploadResponse(job_id=job_id, message="PDF uploaded and processing started")

@router.post("/youtube", response_model=UploadResponse)
async def upload_youtube(url: str = Form(...)):
    job_id = str(uuid.uuid4())
    # Trigger Celery task with specific task_id
    process_content.apply_async(args=[job_id, url, ContentType.YOUTUBE], task_id=job_id)
    return UploadResponse(job_id=job_id, message="YouTube URL received and processing started")

@router.post("/text", response_model=UploadResponse)
async def upload_text(text: str = Form(...)):
    job_id = str(uuid.uuid4())
    # Trigger Celery task with specific task_id
    process_content.apply_async(args=[job_id, text, ContentType.TEXT], task_id=job_id)
    return UploadResponse(job_id=job_id, message="Text received and processing started")
