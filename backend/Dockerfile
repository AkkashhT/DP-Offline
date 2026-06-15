FROM python:3.10-slim
RUN apt-get update && apt-get install -y \
    tesseract-ocr tesseract-ocr-eng ghostscript \
    libglib2.0-0 libsm6 libxext6 libxrender-dev libgomp1 \
    libgl1-mesa-glx wget curl \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN mkdir -p uploads outputs
RUN sed -i 's|C:\\\\Program Files\\\\Tesseract-OCR\\\\tesseract.exe|tesseract|g' main.py
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
