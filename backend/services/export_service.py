import os, zipfile, json
import pandas as pd
from docx import Document
from docx.shared import Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH


def save_all_outputs(data: dict, job_dir: str, job_id: str) -> dict:
    """Save all output formats and return download URLs."""
    base = f"/outputs/{job_id}"
    downloads = {}

    # ── Text outputs ──────────────────────────────────────────────────────────
    text = data.get("text", "")
    txt_path  = os.path.join(job_dir, "extracted_text.txt")
    docx_path = os.path.join(job_dir, "extracted_text.docx")

    with open(txt_path, "w", encoding="utf-8") as f:
        f.write(text)

    _save_structured_docx(data.get("structured_text", []), data.get("tables", []), docx_path)

    downloads["txt"]  = f"{base}/extracted_text.txt"
    downloads["docx"] = f"{base}/extracted_text.docx"

    # ── KV outputs ────────────────────────────────────────────────────────────
    kv = data.get("key_values", {})
    if kv:
        kv_json = os.path.join(job_dir, "key_values.json")
        kv_xlsx = os.path.join(job_dir, "key_values.xlsx")
        with open(kv_json, "w", encoding="utf-8") as f:
            json.dump(kv, f, indent=2, ensure_ascii=False)
        pd.DataFrame(list(kv.items()), columns=["Key", "Value"]).to_excel(kv_xlsx, index=False)
        downloads["kv_json"] = f"{base}/key_values.json"
        downloads["kv_xlsx"] = f"{base}/key_values.xlsx"

    # ── Table downloads ───────────────────────────────────────────────────────
    if data.get("tables"):
        tables_zip = os.path.join(job_dir, "tables.zip")
        if os.path.exists(tables_zip):
            downloads["tables_zip"] = f"{base}/tables.zip"

    # ── Image downloads ───────────────────────────────────────────────────────
    if data.get("images"):
        images_zip = os.path.join(job_dir, "images.zip")
        if os.path.exists(images_zip):
            downloads["images_zip"] = f"{base}/images.zip"

    # ── Everything ZIP ────────────────────────────────────────────────────────
    everything_zip = os.path.join(job_dir, "document_results.zip")
    with zipfile.ZipFile(everything_zip, "w", zipfile.ZIP_DEFLATED) as zf:
        for root, _, files in os.walk(job_dir):
            for fname in files:
                if fname == "document_results.zip":
                    continue
                fp = os.path.join(root, fname)
                zf.write(fp, os.path.relpath(fp, job_dir))
    downloads["everything"] = f"{base}/document_results.zip"

    return downloads


def _save_structured_docx(structured: list, tables: list, path: str):
    """Save a richly structured DOCX with proper headings, paragraphs, tables."""
    doc = Document()

    for item in structured:
        t = item.get("type", "paragraph")

        if t == "heading":
            level = item.get("level", 1)
            doc.add_heading(item.get("content", ""), level=min(level, 9))

        elif t == "label_value":
            p = doc.add_paragraph()
            run_label = p.add_run(item.get("label", "") + ": ")
            run_label.bold = True
            p.add_run(item.get("value", ""))

        elif t == "paragraph":
            content = item.get("content", "").strip()
            if content:
                doc.add_paragraph(content)

        elif t == "table_caption":
            p = doc.add_paragraph(item.get("content", ""))
            p.style = "Caption" if "Caption" in [s.name for s in doc.styles] else p.style

    # Add extracted tables
    for table_info in tables:
        headers = table_info.get("headers", [])
        preview = table_info.get("preview", [])
        if not headers or not preview:
            continue

        title = table_info.get("title", "")
        if title:
            doc.add_heading(title, level=2)

        tbl = doc.add_table(rows=1, cols=len(headers))
        tbl.style = "Table Grid"

        # Header row
        hdr_row = tbl.rows[0]
        for i, h in enumerate(headers):
            cell = hdr_row.cells[i]
            cell.text = str(h)
            cell.paragraphs[0].runs[0].bold = True

        # Data rows
        for row_dict in preview:
            row_cells = tbl.add_row().cells
            for i, h in enumerate(headers):
                row_cells[i].text = str(row_dict.get(h, ""))

        doc.add_paragraph("")

    doc.save(path)
