# ── Python 3.14 compatibility ────────────────────────────────────────────────
import pkgutil, importlib.util
if not hasattr(pkgutil, "find_loader"):
    def _find_loader(name):
        spec = importlib.util.find_spec(name)
        return spec.loader if spec else None
    pkgutil.find_loader = _find_loader

import os, pytesseract
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from routers import process, download

# Windows Tesseract path
pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

app = FastAPI(title="DocParser Pro API", version="3.0.0", docs_url="/docs")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("outputs", exist_ok=True)
os.makedirs("uploads", exist_ok=True)

app.mount("/outputs", StaticFiles(directory="outputs"), name="outputs")
app.include_router(process.router,  prefix="/api", tags=["process"])
app.include_router(download.router, prefix="/api", tags=["download"])

@app.get("/")
def root():
    return {"status": "DocParser Pro API v3 running", "docs": "/docs"}
