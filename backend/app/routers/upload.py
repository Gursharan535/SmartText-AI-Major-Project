# Major Project/backend/app/routers/upload.py
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status
from datetime import datetime
from bson import ObjectId
from app.deps import get_current_user
from app.database import chapters_collection
from app.services.document_processor import extract_text_from_file, clean_and_chunk_text
from app.services.vector_store import store_chapter_chunks

router = APIRouter(prefix="/upload", tags=["Upload"])

@router.post("/chapter") # Full path is now /api/upload/chapter
async def upload_chapter(
    file: UploadFile = File(...), 
    user_id: str = Depends(get_current_user)
):
    # 1. Validate file extension
    if not file.filename.lower().endswith(('.pdf', '.png', '.jpg', '.jpeg')):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Unsupported file format. Please upload PDF or Image."
        )

    # 2. Read file bytes
    try:
        file_bytes = await file.read()
    except Exception as e:
        raise HTTPException(status_code=500, detail="Error reading file")

    # 3. Extract Text using your OCR Service
    try:
        extracted_text = extract_text_from_file(file_bytes, file.filename)
        if not extracted_text or len(extracted_text) < 10:
            raise HTTPException(status_code=400, detail="Could not extract enough text from the file. Try a clearer image.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
        
    # 4. Save Chapter Metadata to MongoDB
    chapter_doc = {
        "userId": user_id,
        "title": file.filename.rsplit('.', 1)[0], # Safely get filename without extension
        "originalFileName": file.filename,
        "extractedText": extracted_text,
        "uploadDate": datetime.utcnow()
    }
    
    try:
        result = await chapters_collection.insert_one(chapter_doc)
        chapter_id = str(result.inserted_id)
        
        # 5. Chunk text and Store in ChromaDB
        chunks = clean_and_chunk_text(extracted_text)
        if chunks:
            store_chapter_chunks(chapter_id, chunks)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

    # 6. Return response for React
    return {
        "id": chapter_id,
        "title": chapter_doc["title"],
        "extractedText": extracted_text,
        "uploadDate": chapter_doc["uploadDate"].isoformat()
    }