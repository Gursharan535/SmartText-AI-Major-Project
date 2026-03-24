# Major Projoect/backend/app/routers/dashboard.py
from fastapi import APIRouter, Depends
from app.deps import get_current_user
from app.database import chapters_collection, test_results_collection
# We will import summaries_collection later in Step 4, using a placeholder for now

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/")
async def get_dashboard_data(user_id: str = Depends(get_current_user)):
    # 1. Get Real Stats from MongoDB for this specific user
    chapters_count = await chapters_collection.count_documents({"userId": user_id})
    
    # (We will make these real in Steps 4 & 5, for now we set them to 0)
    summaries_count = 0 
    questions_practiced = 0
    average_score = 0
    
    # 2. Get Recent Activity (Last 3 chapters uploaded)
    cursor = chapters_collection.find({"userId": user_id}).sort("uploadDate", -1).limit(3)
    recent_chapters = await cursor.to_list(length=3)
    
    # Format the recent activity for the frontend
    recent_activity = []
    for chap in recent_chapters:
        recent_activity.append({
            "title": f"Uploaded: {chap['title']}",
            "type": "Chapter Upload",
            "time": chap["uploadDate"].strftime("%b %d, %Y"), # Formats date nicely
            "icon": "BookOpen"
        })

    return {
        "stats": {
            "chaptersUploaded": chapters_count,
            "summariesGenerated": summaries_count,
            "questionsPracticed": questions_practiced,
            "averageScore": f"{average_score}%"
        },
        "recentActivity": recent_activity
    }