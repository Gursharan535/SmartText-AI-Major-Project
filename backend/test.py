import os
import pytesseract
from pdf2image import convert_from_path
from PIL import Image

# 1. Configuration (Use the exact paths from your PC)
TESSERACT_PATH = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
POPPLER_PATH = r'C:\Users\AVITA\Downloads\Release-25.11.0-0\poppler-25.11.0\Library\bin'
TEST_PDF = r"C:\Users\AVITA\Downloads\Ch-1 !0th.pdf" # Make sure this file actually exists!

# Configure Tesseract
pytesseract.pytesseract.tesseract_cmd = TESSERACT_PATH

def run_test():
    print("--- Starting OCR/NLP Test ---")
    
    # Check 1: Do the paths exist?
    print(f"Checking Tesseract path: {os.path.exists(TESSERACT_PATH)}")
    print(f"Checking Poppler path: {os.path.exists(POPPLER_PATH)}")
    print(f"Checking Test PDF path: {os.path.exists(TEST_PDF)}")

    if not os.path.exists(TEST_PDF):
        print("\nERROR: Please put a real PDF file at C:\\Users\\AVITA\\Downloads\\test.pdf")
        return

    try:
        # Check 2: Poppler Conversion
        print("\nAttempting PDF to Image conversion (Poppler)...")
        images = convert_from_path(TEST_PDF, poppler_path=POPPLER_PATH)
        print(f"SUCCESS! Poppler converted PDF into {len(images)} images.")

        # Check 3: Tesseract OCR
        print("Attempting OCR (Tesseract)...")
        text = pytesseract.image_to_string(images[0])
        
        print("\n--- TEST RESULT ---")
        print(f"OCR Success! Extracted {len(text)} characters.")
        print("Preview of text:")
        print(text[:200] + "...")
        
    except Exception as e:
        print(f"\nFATAL ERROR during test: {e}")

if __name__ == "__main__":
    run_test()