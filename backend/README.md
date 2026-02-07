# Backend - FastAPI Task Management API

Follows the [official FastAPI documentation](https://fastapi.tiangolo.com).

**Requirements:** Python **3.9+** (3.10+ recommended).

## Setup

1. Create and activate a virtual environment:
```bash
python3 -m venv venv
source venv/bin/activate   # On Windows: venv\Scripts\activate
```

2. Install FastAPI (with standard dependencies: Uvicorn, Pydantic, etc.):
```bash
pip install "fastapi[standard]"
```

**Note:** Use quotes around `"fastapi[standard]"` so it works in all terminals ([see docs](https://fastapi.tiangolo.com/#installation)).

Or install from requirements:
```bash
pip install -r requirements.txt
```

3. **AI features (optional)** – add your Gemini API key so the backend can call Gemini:
   - In the **backend** folder, create a file named **`.env`**.
   - Add one line (replace with your key):  
     `GEMINI_API_KEY=your_gemini_api_key_here`
   - Get a free key: [Google AI Studio](https://aistudio.google.com/apikey).

## Run the server

### Development (with auto-reload)

Using the **FastAPI CLI** (as in the [official docs](https://fastapi.tiangolo.com/#run-it)):

```bash
fastapi dev main.py
```

This serves at `http://127.0.0.1:8000` with auto-reload.

### Alternative: Uvicorn

```bash
uvicorn app.main:app --reload --port 8000
```

### Production

```bash
fastapi run main.py
# or
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

## API Documentation

Once the server is running:

- **Interactive API docs (Swagger UI):** http://localhost:8000/docs  
- **Alternative API docs (ReDoc):** http://localhost:8000/redoc  

## Endpoints

**Tasks**
- `GET /tasks` - List all tasks  
- `POST /tasks` - Create a task (body: `{"title": "string"}`)  
- `PUT /tasks/{id}` - Update a task (body: `{"title": "string"}` and/or `{"completed": boolean}`)  
- `DELETE /tasks/{id}` - Delete a task  

**AI** (require `GEMINI_API_KEY` in backend `.env`)
- `POST /ai/summarize` - Summarize tasks (body: `{"tasks": [{"id", "title", "completed"}, ...]}`)  
- `POST /ai/chat` - Chat about tasks (body: `{"tasks": [...], "message": "user message"}`)  

## Testing

```bash
# Create a task
curl -X POST "http://localhost:8000/tasks" \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn FastAPI"}'

# List all tasks
curl "http://localhost:8000/tasks"

# Update a task
curl -X PUT "http://localhost:8000/tasks/1" \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'

# Delete a task
curl -X DELETE "http://localhost:8000/tasks/1"
```

Or use the interactive docs at http://localhost:8000/docs .
