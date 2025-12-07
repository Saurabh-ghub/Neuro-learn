from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from enum import Enum

class ContentType(str, Enum):
    PDF = "pdf"
    YOUTUBE = "youtube"
    TEXT = "text"

class JobStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"

class UploadResponse(BaseModel):
    job_id: str
    message: str

class JobStatusResponse(BaseModel):
    job_id: str
    status: JobStatus
    progress: int
    result: Optional[Dict[str, Any]] = None
    error: Optional[str] = None

class TextChunk(BaseModel):
    chunk_index: int
    text: str
    source: str
    topic: Optional[str] = None

class QuizQuestion(BaseModel):
    question: str
    options: List[str]
    correct_answer: str
    explanation: str

class TransformationRequest(BaseModel):
    text: str
    type: str # "visual", "bionic", "quiz"
