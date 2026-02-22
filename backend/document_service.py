import pdfplumber
import pytesseract
from PIL import Image
import io

# Ensure Tesseract is in PATH or configure it here
# pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        text = ""
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page in pdf.pages:
                text += page.extract_text() or ""
        return text
    except Exception as e:
        print(f"Error extracting PDF: {e}")
        return ""

def extract_text_from_image(file_bytes: bytes) -> str:
    try:
        image = Image.open(io.BytesIO(file_bytes))
        # Ensure tesseract is installed or use fallback if missing
        text = pytesseract.image_to_string(image)
        return text
    except Exception as e:
        print(f"Error extracting Image: {e}")
        return ""

def extract_text_from_file(file_bytes: bytes, filename: str) -> str:
    filename_lower = filename.lower()
    if filename_lower.endswith(".pdf"):
        return extract_text_from_pdf(file_bytes)
    elif filename_lower.endswith((".png", ".jpg", ".jpeg")):
        return extract_text_from_image(file_bytes)
    elif filename_lower.endswith(".txt"):
        return file_bytes.decode("utf-8")
    else:
        return ""
