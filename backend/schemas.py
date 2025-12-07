from pydantic import BaseModel
from typing import List, Optional
from enum import Enum
from datetime import datetime

class JobStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"

class JobRequest(BaseModel):
    prompt: str
    variation_count: int = 1
    width: Optional[int] = 512
    height: Optional[int] = 512

class JobResponse(BaseModel):
    id: str
    status: JobStatus
    created_at: datetime
    prompt: str
    result_urls: List[str] = []
    error: Optional[str] = None
