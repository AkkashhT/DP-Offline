import uuid, os, shutil, math, json
from typing import List
from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse

from services.extractor import extract_document
from services.export_service import save_all_outputs

router = APIRouter()

UPLOAD_DIR = "uploads"
OUTPUT_DIR = "outputs"

ALLOWED_EXT = {".pdf", ".jpg", ".jpeg", ".png", ".tiff", ".tif", ".bmp"}


def _sanitize(obj):
    """Recursively clean NaN/Inf so JSON never crashes."""
    if isinstance(obj, dict):
        return {k: _sanitize(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_sanitize(v) for v in obj]
    if isinstance(obj, float) and (math.isnan(obj) or math.isinf(obj)):
        return ""
    if isinstance(obj, str) and obj.strip().lower() in ("nan", "none", "inf", "-inf"):
        return ""
    return obj


@router.post("/process")
async def process_document(files: List[UploadFile] = File(...)):
    job_id  = str(uuid.uuid4())
    job_dir = os.path.join(OUTPUT_DIR, job_id)
    os.makedirs(job_dir, exist_ok=True)

    uploaded_paths = []
    for f in files:
        ext = os.path.splitext(f.filename or "")[1].lower()
        if ext not in ALLOWED_EXT:
            raise HTTPException(400, f"Unsupported file: {f.filename}")
        dest = os.path.join(UPLOAD_DIR, f"{job_id}_{f.filename}")
        with open(dest, "wb") as out:
            shutil.copyfileobj(f.file, out)
        uploaded_paths.append({"path": dest, "name": f.filename})

    # Extract from all files
    all_results = []
    for file_info in uploaded_paths:
        try:
            result = extract_document(file_info["path"], file_info["name"], job_dir)
            all_results.append(result)
        except Exception as e:
            print(f"[process] extraction error for {file_info['name']}: {e}")
            import traceback; traceback.print_exc()
            all_results.append({
                "filename": file_info["name"],
                "text": f"[Error processing {file_info['name']}: {e}]",
                "structured_text": [],
                "tables": [],
                "key_values": {},
                "images": [],
                "pages": []
            })

    # Merge results from multiple files
    merged = _merge_results(all_results, job_dir)

    # Save all output files
    downloads = save_all_outputs(merged, job_dir, job_id)

    payload = _sanitize({
        "job_id":          job_id,
        "files_processed": len(uploaded_paths),
        "filenames":       [f["name"] for f in uploaded_paths],
        **merged,
        "downloads":       downloads,
    })

    return JSONResponse(payload)


def _merge_results(results: list, job_dir: str) -> dict:
    merged_text    = []
    merged_struct  = []
    merged_tables  = []
    merged_kv      = {}
    merged_images  = []
    merged_pages   = []

    for r in results:
        merged_text.append(r.get("text", ""))
        merged_struct.extend(r.get("structured_text", []))
        merged_tables.extend(r.get("tables", []))
        merged_kv.update(r.get("key_values", {}))
        merged_images.extend(r.get("images", []))
        merged_pages.extend(r.get("pages", []))

    return {
        "text":           "\n\n---\n\n".join(merged_text),
        "structured_text": merged_struct,
        "tables":         merged_tables,
        "key_values":     merged_kv,
        "images":         merged_images,
        "pages":          merged_pages,
    }
