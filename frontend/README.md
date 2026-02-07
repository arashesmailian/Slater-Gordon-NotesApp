# Frontend - React Task Management UI

## Setup

1. Install dependencies:
```bash
npm install
```

2. AI features are powered by the **backend**. Add your Gemini API key in the **backend** `.env` (see backend README), not in the frontend. The frontend calls your API; the key never leaves the server.

3. Run the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173` (or similar port)

## Features

- ✅ View all tasks
- ✅ Add new tasks
- ✅ Mark tasks as complete/incomplete
- ✅ Delete tasks
- ✅ Filter tasks (All/Active/Completed)
- ✅ AI chat interface for task summarization
- ✅ Chat with AI about your tasks

## AI Features (Gemini)

The frontend calls the backend; the backend calls Gemini. The API key is only on the server.

- Configure **backend**: in the `backend` folder, create **`.env`** with:  
  `GEMINI_API_KEY=your_actual_api_key_here`  
  Get a free key: [Google AI Studio](https://aistudio.google.com/apikey).
- No API key is needed in the frontend.

## Project Structure

```
frontend/
├── src/
│   ├── components/      # React components
│   │   ├── TaskList.tsx
│   │   ├── AddTask.tsx
│   │   ├── FilterButtons.tsx
│   │   └── AIChat.tsx
│   ├── services/        # API services
│   │   ├── api.ts       # Task API client
│   │   └── aiService.ts # AI (summarize, chat stream)
│   ├── App.tsx          # Main app component
│   ├── main.tsx         # Entry point
│   └── index.css       # Global styles
├── package.json
└── vite.config.ts
```

## Backend Connection

Make sure the backend is running on `http://localhost:8000` before starting the frontend.

The frontend is configured to connect to the backend API automatically.
