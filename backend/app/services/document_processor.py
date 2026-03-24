import pytesseract
from pdf2image import convert_from_bytes
from PIL import Image
import io
import spacy
import os

# --- PATH CONFIGURATION ---
# Ensure these match where your files are actually located
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'

# This path matches the one you confirmed in your screenshot
POPPLER_PATH = r'C:\Users\AVITA\Downloads\Release-25.11.0-0\poppler-25.11.0\Library\bin'

# Load NLP model
try:
    nlp = spacy.load("en_core_web_sm")
except:
    os.system("python -m spacy download en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")

def extract_text_from_file(file_bytes: bytes, filename: str) -> str:
    extracted_text = ""
    
    try:
        if filename.lower().endswith('.pdf'):
            # Convert PDF pages to images using the correct Poppler path
            images = convert_from_bytes(file_bytes, poppler_path=POPPLER_PATH)
            for img in images:
                text = pytesseract.image_to_string(img)
                extracted_text += text + "\n"
        
        elif filename.lower().endswith(('.png', '.jpg', '.jpeg', '.bmp', '.tiff')):
            # Read Image directly
            image = Image.open(io.BytesIO(file_bytes))
            extracted_text = pytesseract.image_to_string(image)
        else:
            raise Exception("Unsupported file format. Please upload PDF or Image.")
            
    except Exception as e:
        print(f"OCR Error: {e}")
        raise Exception(f"Failed to process file: {str(e)}")

    return extracted_text.strip()

def clean_and_chunk_text(text: str, chunk_size: int = 500) -> list[str]:
    """Splits text into meaningful chunks using NLP sentences."""
    if not text:
        return []
        
    doc = nlp(text)
    # Filter out sentences that are too short to be meaningful
    sentences = [sent.text.strip() for sent in doc.sents if len(sent.text.strip()) > 10]
    
    chunks = []
    current_chunk = ""
    
    for sentence in sentences:
        if len(current_chunk) + len(sentence) <= chunk_size:
            current_chunk += " " + sentence
        else:
            if current_chunk:
                chunks.append(current_chunk.strip())
            current_chunk = sentence
            
    if current_chunk:
        chunks.append(current_chunk.strip())
        
    return chunks