from app.celery_app import celery_app
from app.services.content_extractor import extract_text_from_pdf, extract_transcript_from_youtube
from app.services.text_processor import clean_text, segment_text
from app.models.schemas import ContentType
import os

@celery_app.task(bind=True)
def process_content(self, job_id: str, input_data: str, content_type: str):
    self.update_state(state='STARTED', meta={'progress': 0})
    
    try:
        text = ""
        if content_type == ContentType.PDF:
            text = extract_text_from_pdf(input_data)
        elif content_type == ContentType.YOUTUBE:
            text = extract_transcript_from_youtube(input_data)
        elif content_type == ContentType.TEXT:
            text = input_data
            
        self.update_state(state='STARTED', meta={'progress': 30})
        
        cleaned_text = clean_text(text)
        self.update_state(state='STARTED', meta={'progress': 50})
        
        chunks = segment_text(cleaned_text)
        self.update_state(state='STARTED', meta={'progress': 80})
        
        # In a real app, we might save these chunks to a database here.
        # For this MVP, we return them as the result.
        
        return {
            "job_id": job_id,
            "chunks": chunks,
            "total_chunks": len(chunks)
        }
        
    except Exception as e:
        self.update_state(state='FAILURE', meta={'error': str(e)})
        raise e

# Additional tasks for async transformations if needed
@celery_app.task
def transform_chunk_visual(text_chunk: str):
    # This would call the LLM service synchronously or handle it
    # Since llm_service is async, we'd need to run it in a loop or use sync version
    pass 
