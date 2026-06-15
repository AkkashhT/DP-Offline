import os
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

router = APIRouter()

@router.get("/download/{job_id}/{path:path}")
def download_file(job_id: str, path: str):
    fpath = os.path.join("outputs", job_id, path)
    if not os.path.exists(fpath):
        raise HTTPException(404, "File not found")
    return FileResponse(fpath, filename=os.path.basename(fpath))
