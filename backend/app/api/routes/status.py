from fastapi import APIRouter, HTTPException
from app.models.schemas import JobStatusResponse, JobStatus
from celery.result import AsyncResult
from app.celery_app import celery_app

router = APIRouter()

@router.get("/{job_id}", response_model=JobStatusResponse)
async def get_status(job_id: str):
    task_result = AsyncResult(job_id, app=celery_app)
    
    if task_result.state == 'PENDING':
        return JobStatusResponse(job_id=job_id, status=JobStatus.PENDING, progress=0)
    elif task_result.state == 'STARTED':
        return JobStatusResponse(job_id=job_id, status=JobStatus.PROCESSING, progress=task_result.info.get('progress', 0) if isinstance(task_result.info, dict) else 0)
    elif task_result.state == 'SUCCESS':
        return JobStatusResponse(job_id=job_id, status=JobStatus.COMPLETED, progress=100, result=task_result.result)
    elif task_result.state == 'FAILURE':
        return JobStatusResponse(job_id=job_id, status=JobStatus.FAILED, progress=0, error=str(task_result.result))
    else:
        return JobStatusResponse(job_id=job_id, status=JobStatus.PROCESSING, progress=0)
