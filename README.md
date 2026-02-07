# NotesApp - Fullstack Task Management with AI

A fullstack application for managing tasks with AI-powered features for summarization and chat.

## Project Structure

```
NotesApp/
├── backend/          # FastAPI backend
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py          # FastAPI application
│   │   ├── models.py       # Pydantic models
│   │   ├── database.py     # In-memory storage
│   │   ├── routes.py       # API routes
│   │   ├── ai.py           # AI (Gemini) routes
│   │   └── ai_models.py    # AI request/response models
│   ├── main.py             # CLI entry (fastapi dev)
│   ├── requirements.txt
│   └── README.md
│
├── frontend/         # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── README.md
│
├── .gitignore
└── README.md
```

## Setup Instructions

### Backend Setup

Uses [FastAPI](https://fastapi.tiangolo.com) with the official install and run commands:

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install "fastapi[standard]"
fastapi dev main.py       # development with auto-reload
```

Or run with uvicorn: `uvicorn app.main:app --reload --port 8000`

Backend runs at `http://localhost:8000` · API docs: http://localhost:8000/docs

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will run on `http://localhost:5173` (or similar)

## API Endpoints

- `GET /tasks` - List all tasks
- `POST /tasks` - Create a task
- `PUT /tasks/{id}` - Update a task
- `DELETE /tasks/{id}` - Delete a task

## Features

- ✅ Task CRUD operations
- ✅ Filter completed/active tasks
- ✅ AI chat interface (Gemini)
- ✅ Task summarization
- ✅ Chat over notes/tasks
