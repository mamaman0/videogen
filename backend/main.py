import asyncio
import uuid
from datetime import datetime
from typing import Dict, List
from fastapi import FastAPI, BackgroundTasks, HTTPException
from contextlib import asynccontextmanager

from schemas import JobRequest, JobResponse, JobStatus

# In-memory database
jobs_db: Dict[str, JobResponse] = {}

class JobManager:
    def __init__(self):
        self.active_tasks = set()

    async def process_job(self, job_id: str, request: JobRequest):
        # Update status to processing
        if job_id in jobs_db:
            jobs_db[job_id].status = JobStatus.PROCESSING
        
        print(f"Starting job {job_id} with {request.variation_count} variations")
        
        # Simulate Parallel Processing (Stub)
        # In a real scenario, this would spawn multiple GPU tasks or API calls
        try:
            results = []
            
            async def generate_variation(index):
                # Simulate generation time
                await asyncio.sleep(2)  # Reduced for testing
                
                # Create dummy file
                filename = f"video_{job_id}_{index}.mp4"
                filepath = os.path.join("static", filename)
                with open(filepath, "wb") as f:
                    # Write some dummy bytes or copy a sample if available
                    # For now just valid text, browser will show error but 200 OK
                    f.write(b"DUMMY VIDEO CONTENT")
                
                return f"http://localhost:8000/static/{filename}"

            # Run variations in parallel
            tasks = [generate_variation(i) for i in range(request.variation_count)]
            results = await asyncio.gather(*tasks)
            
            if job_id in jobs_db:
                jobs_db[job_id].status = JobStatus.COMPLETED
                jobs_db[job_id].result_urls = results
                print(f"Job {job_id} completed")
                
        except Exception as e:
            if job_id in jobs_db:
                jobs_db[job_id].status = JobStatus.FAILED
                jobs_db[job_id].error = str(e)
            print(f"Job {job_id} failed: {e}")

job_manager = JobManager()

app = FastAPI(title="Video Parallel Gen API")

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development convenience
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from fastapi.staticfiles import StaticFiles
import os

os.makedirs("static", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.post("/jobs", response_model=JobResponse)
async def create_job(request: JobRequest, background_tasks: BackgroundTasks):
    job_id = str(uuid.uuid4())
    job = JobResponse(
        id=job_id,
        status=JobStatus.PENDING,
        created_at=datetime.utcnow(),
        prompt=request.prompt
    )
    jobs_db[job_id] = job
    
    # Offload processing to background task
    background_tasks.add_task(job_manager.process_job, job_id, request)
    
    return job

@app.get("/jobs", response_model=List[JobResponse])
async def list_jobs():
    return list(jobs_db.values())

@app.get("/jobs/{job_id}", response_model=JobResponse)
async def get_job(job_id: str):
    if job_id not in jobs_db:
        raise HTTPException(status_code=404, detail="Job not found")
    return jobs_db[job_id]
