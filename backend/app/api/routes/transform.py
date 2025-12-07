from fastapi import APIRouter, HTTPException
from app.models.schemas import TransformationRequest
from app.services.llm_service import generate_mermaid, generate_quiz, micro_chunk_text

router = APIRouter()

@router.post("/visualizer")
async def transform_visualizer(request: TransformationRequest):
    try:
        mermaid_code = await generate_mermaid(request.text)
        return {"mermaid": mermaid_code}
    except Exception as e:
        error_str = str(e)
        if "429" in error_str or "ResourceExhausted" in error_str:
            raise HTTPException(status_code=429, detail=error_str)
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/quiz")
async def transform_quiz(request: TransformationRequest):
    try:
        quiz = await generate_quiz(request.text)
        return quiz
    except Exception as e:
        error_str = str(e)
        if "429" in error_str or "ResourceExhausted" in error_str:
            raise HTTPException(status_code=429, detail=error_str)
            
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/micro-chunk")
async def transform_micro_chunk(request: TransformationRequest):
    try:
        chunks = await micro_chunk_text(request.text)
        return {"chunks": chunks}
    except Exception as e:
        error_str = str(e)
        if "429" in error_str or "ResourceExhausted" in error_str:
            raise HTTPException(status_code=429, detail=error_str)
        raise HTTPException(status_code=500, detail=str(e))
