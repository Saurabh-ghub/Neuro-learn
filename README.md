# Neuro-learn

Neuro-learn is a production-ready web application that transforms educational content into multimodal, accessible learning experiences for neurodiverse learners.

## Features

- **Content Ingestion**: Upload PDF, YouTube URL, or raw text.
- **Visualizer Engine**: Converts text into interactive Mermaid.js diagrams.
- **Bionic Reader**: Enhances reading focus with bionic reading mode.
- **Socratic Quiz**: Generates adaptive quizzes to test understanding.
- **Micro-Chunking**: Breaks down complex text into simple assertions.

## Tech Stack

- **Frontend**: React, Vite, TailwindCSS, Mermaid.js
- **Backend**: FastAPI, Celery, Redis, PyMuPDF, YouTube Transcript API
- **AI**: Google Gemini API

## Prerequisites

- Docker and Docker Compose
- Google Gemini API Key

## Setup & Running

1. **Clone the repository** (if applicable)

2. **Environment Setup**
   Copy `.env.example` to `.env` and add your Gemini API Key:
   ```bash
   cp .env.example .env
   # Edit .env and set GEMINI_API_KEY
   ```

3. **Run with Docker Compose**
   ```bash
   docker-compose up --build
   ```

   The application will be available at:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000/docs

## Manual Development Setup

### Backend
```bash
cd backend
python -m venv venv
# Activate venv (Windows: venv\Scripts\activate, Unix: source venv/bin/activate)
pip install -r requirements.txt
# Ensure Redis is running locally
uvicorn app.main:app --reload
# Run Celery worker in separate terminal
celery -A app.celery_app worker --loglevel=info
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Usage

1. Go to http://localhost:3000
2. Upload a PDF or paste a YouTube URL.
3. Wait for processing to complete.
4. Use the dashboard to read, visualize, and quiz yourself.
