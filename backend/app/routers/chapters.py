from fastapi import APIRouter, Depends
from app.deps import get_current_user
from app.database import chapters_collection

router = APIRouter(prefix="/chapters", tags=["Chapters"])

@router.get("/") # Full path is now /api/chapters/
async def get_user_chapters(user_id: str = Depends(get_current_user)):
    # Fetch all chapters uploaded by this specific user
    cursor = chapters_collection.find({"userId": user_id}).sort("uploadDate", -1)
    chapters = await cursor.to_list(length=100)
    
    # Format the data for React
    result = []
    for chap in chapters:
        result.append({
            "id": str(chap["_id"]),
            "title": chap["title"],
            "uploadDate": chap["uploadDate"].isoformat()
        })
        
    return result