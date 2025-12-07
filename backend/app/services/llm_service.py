import google.generativeai as genai
import os
from dotenv import load_dotenv
import json

load_dotenv()

# Parse API keys (comma-separated)
api_keys_str = os.getenv("GEMINI_API_KEY", "")
API_KEYS = [k.strip() for k in api_keys_str.split(",") if k.strip()]
current_key_index = 0

if API_KEYS:
    print(f"Loaded {len(API_KEYS)} API keys.")
    genai.configure(api_key=API_KEYS[0])
else:
    print("Warning: No GEMINI_API_KEY found.")

# Using Gemini Flash Lite Latest (stable, lightweight)
MODEL_NAME = "gemini-flash-lite-latest"

import asyncio
import functools
import random
import re

def rotate_api_key():
    global current_key_index
    if len(API_KEYS) > 1:
        current_key_index = (current_key_index + 1) % len(API_KEYS)
        new_key = API_KEYS[current_key_index]
        print(f"Switching to API Key #{current_key_index + 1}")
        genai.configure(api_key=new_key)
        return True
    return False

def retry_with_backoff(retries=5, initial_delay=5.0, backoff_factor=2.0):
    def decorator(func):
        @functools.wraps(func)
        async def wrapper(*args, **kwargs):
            delay = initial_delay
            for i in range(retries):
                try:
                    return await func(*args, **kwargs)
                except Exception as e:
                    # Check if error is 429 (Resource Exhausted)
                    error_str = str(e)
                    if "429" in error_str or "ResourceExhausted" in error_str:
                        print(f"Rate limit hit (Attempt {i+1}/{retries}).")
                        
                        # Try to rotate key first
                        if rotate_api_key():
                            print("Key rotated. Retrying immediately...")
                            await asyncio.sleep(1) # Short buffer
                            continue
                        
                        # If no rotation possible or rotation exhausted (logic could be more complex here), fall back to wait
                        if i == retries - 1:
                            print(f"Gemini API Rate Limit Exceeded after {retries} retries.")
                            raise e
                        
                        # Try to parse retry delay from error message
                        # Example: "Please retry in 20.283159626s"
                        match = re.search(r"retry in (\d+(\.\d+)?)s", error_str)
                        if match:
                            sleep_time = float(match.group(1)) + 1.0 # Add 1s buffer
                            print(f"API requested wait of {sleep_time:.2f}s.")
                            
                            # If wait time is too long (e.g. > 10s), propagate error to UI
                            if sleep_time > 10:
                                print("Wait time too long, propagating 429 to UI.")
                                raise e
                        else:
                            sleep_time = delay + random.uniform(0, 0.5) # Add jitter
                            print(f"Retrying in {sleep_time:.2f}s...")
                            delay *= backoff_factor
                            
                        await asyncio.sleep(sleep_time)
                    else:
                        raise e
            return await func(*args, **kwargs)
        return wrapper
    return decorator

@retry_with_backoff()
async def generate_mermaid(text: str) -> str:
    prompt = f"""You are an Expert Educational visualizer and Mermaid.js Syntax Compiler. Your goal is to convert complex educational text into a clear, logical flowchart using Mermaid.js syntax.

### RULES FOR CONTENT:
1.  **Simplify Nodes:** Do not put full sentences inside nodes. Use keywords or short phrases (Max 6 words per node).
2.  **Logical Flow:** Identify the hierarchy. Use `graph TD` (Top-Down) for processes or hierarchies, and `graph LR` (Left-Right) for timelines or sequences.
3.  **Use Shapes:**
    - Use `[Text]` (Rectangles) for standard steps or concepts.
    - Use `{{Text}}` (Rhombus) for decision points or questions.
    - Use `((Text))` (Circles) for start/end points or central core concepts.
4.  **Relationships:** Label the arrows (`-->|label|`) only when the relationship needs explanation (e.g., "leads to", "caused by").

### RULES FOR SYNTAX:
1.  **Strict Syntax:** Output ONLY valid Mermaid code inside a markdown code block. Do not provide conversational filler before or after.
2.  **Sanitization:** Remove any special characters (like quotes " or parentheses ()) from inside the node text, as these break Mermaid rendering.
3.  **Subgraphs:** If the text describes distinct distinct sections (e.g., "Plant Cell" vs "Animal Cell"), use `subgraph` to group them visually.

### EXAMPLE INPUT:
"Photosynthesis occurs in two stages. First, the light-dependent reactions capture sunlight in the thylakoid membranes to produce ATP. Second, the Calvin cycle uses that ATP in the stroma to produce sugar."

### EXAMPLE OUTPUT:
```mermaid
graph TD
    A((Photosynthesis)) --> B[Stage 1: Light-Dependent Reactions]
    A --> C[Stage 2: Calvin Cycle]
    
    subgraph Capture
    B -->|Location| D[Thylakoid Membranes]
    D -->|Input| E[Sunlight]
    D -->|Output| F[ATP]
    end

    subgraph Synthesis
    C -->|Location| G[Stroma]
    C -->|Input| F
    C -->|Output| H[Sugar]
    end
```

Convert the following educational content into Mermaid.js diagram syntax:
Content: {text}"""

    try:
        model = genai.GenerativeModel(MODEL_NAME)
        response = await model.generate_content_async(prompt)
        text = response.text.strip()
        
        # 1. Remove markdown code blocks
        if text.startswith("```mermaid"):
            text = text[10:]
        elif text.startswith("```"):
            text = text[3:]
        if text.endswith("```"):
            text = text[:-3]
            
        text = text.strip()
        
        # 2. Replace semicolons with newlines
        text = text.replace(";", "\n")
        
        # 3. Post-process to fix syntax errors inside quoted labels
        # Regex to find double-quoted strings (including multiline)
        def fix_quoted_content(match):
            content = match.group(0)
            # Replace actual newlines with <br/> to support multiline labels
            content = content.replace('\n', '<br/>')
            # Escape < and > to avoid HTML tag parsing issues (e.g. List<String>)
            # We only do this inside quotes where it's meant to be text
            content = content.replace('<', '&lt;').replace('>', '&gt;')
            return content

        text = re.sub(r'"[^"]*"', fix_quoted_content, text, flags=re.DOTALL)
            
        return text
    except Exception as e:
        print(f"Gemini API Error: {e}")
        raise e

@retry_with_backoff()
async def generate_quiz(text: str) -> dict:
    prompt = f"""Based ONLY on this content, generate ONE multiple-choice question
that tests understanding (not memorization).
Return JSON format:
{{
    "question": "string",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct_answer": "Option A",
    "explanation": "why this is correct"
}}
IMPORTANT: The "correct_answer" field MUST be one of the exact strings from the "options" array.
Content: {text}"""

    try:
        model = genai.GenerativeModel(MODEL_NAME)
        response = await model.generate_content_async(prompt)
        response_text = response.text.strip()
        
        # Robust JSON extraction
        try:
            # Find the first '{' and last '}'
            start_idx = response_text.find('{')
            end_idx = response_text.rfind('}')
            
            if start_idx != -1 and end_idx != -1:
                json_str = response_text[start_idx:end_idx+1]
                return json.loads(json_str)
            else:
                print(f"Gemini Quiz Error: No JSON object found in response: {response_text}")
                return {"error": "Failed to generate valid JSON quiz"}
                
        except json.JSONDecodeError as e:
            print(f"Gemini Quiz JSON Decode Error: {e}")
            print(f"Raw Response: {response_text}")
            return {"error": "Failed to generate valid JSON quiz"}
            
    except Exception as e:
        print(f"Gemini API Error: {e}")
        raise e

@retry_with_backoff()
async def micro_chunk_text(text: str) -> list:
    prompt = f"""Break the following paragraph into simple, single-assertion statements.
Each statement should be one clear fact or concept.
Format as a bulleted list.
Content: {text}"""

    try:
        model = genai.GenerativeModel(MODEL_NAME)
        response = await model.generate_content_async(prompt)
        content = response.text.strip()
        # Parse bullet points
        lines = [line.strip().lstrip('- ').strip() for line in content.split('\n') if line.strip()]
        return lines
    except Exception as e:
        print(f"Gemini API Error: {e}")
        raise e
