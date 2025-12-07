import re
from typing import List, Dict

def clean_text(text: str) -> str:
    """Cleans extracted text by removing headers, footers, and excessive whitespace."""
    # Remove multiple newlines
    text = re.sub(r'\n\s*\n', '\n\n', text)
    # Remove page numbers (simple heuristic)
    text = re.sub(r'\n\d+\n', '\n', text)
    return text.strip()

def segment_text(text: str, chunk_size: int = 1000) -> List[Dict[str, str]]:
    """Segments text into semantic chunks."""
    # Simple chunking by words for now, can be improved to be semantic
    words = text.split()
    chunks = []
    
    for i in range(0, len(words), chunk_size):
        chunk_words = words[i:i + chunk_size]
        chunk_text = " ".join(chunk_words)
        chunks.append({
            "chunk_index": i // chunk_size,
            "text": chunk_text,
            # "topic": "General" # Placeholder, could use LLM to extract topic
        })
        
    return chunks
