# API Design

## Models

### JobStatus
- **pending**: Queued
- **processing**: Currently generating
- **completed**: Finished successfully
- **failed**: Error occurred

### JobRequest
- `prompt`: str
- `variation_count`: int (default 1)
- `width`: int (optional)
- `height`: int (optional)

### JobResponse
- `id`: str (UUID)
- `status`: JobStatus
- `created_at`: timestamp
- `result_urls`: List[str] (empty if not completed)

## Endpoints

### POST /jobs
Creates a new generation job.
- **Input**: `JobRequest`
- **Output**: `JobResponse` (with status=pending)

### GET /jobs
List all jobs.
- **Output**: `List[JobResponse]`

### GET /jobs/{job_id}
Get specific job details.
- **Output**: `JobResponse`
