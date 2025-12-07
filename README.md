# Video Parallel Studio

A parallel video generation dashboard with React Frontend and FastAPI Backend. Designed to manage multiple AI video generation jobs concurrently.

![Screenshot](https://via.placeholder.com/800x400?text=App+Screenshot+Placeholder)

## Features
- **Parallel Execution**: Queue multiple video generation jobs.
- **Microservice Ready**: Architecture designed to plug in various AI models (Runway, Stability, Local GPU).
- **Responsive UI**: Modern React + Tailwind interface.

## Quick Start

### Backend
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Architecture
- **Frontend**: Vite, React, TailwindCSS, Lucide Icons.
- **Backend**: FastAPI, Asyncio Background Tasks.
- **Storage**: Local filesystem (default).

## License
MIT
