# Major Project/backend/app/deps.py
from fastapi import Request, HTTPException, status
import jwt
from app.security import SECRET_KEY, ALGORITHM

async def get_current_user(request: Request):
    # Get token from cookies automatically
    token = request.cookies.get("access_token")
    
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, 
            detail="Not authenticated - Missing Cookie"
        )
    
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise Exception("No user ID in token")
        return user_id
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, 
            detail="Invalid or expired token"
        )