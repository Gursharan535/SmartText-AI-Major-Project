# Major Project/backend/app/routers/auth.py
from fastapi import APIRouter, HTTPException, Response
from app.schemas import UserSignup, UserLogin
from app.security import get_password_hash, verify_password, create_access_token
from app.database import users_collection

# THIS PREFIX + MAIN.PY PREFIX = /api/auth
router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/signup") # Full path: /api/auth/signup
async def signup(user_data: UserSignup):
    existing_user = await users_collection.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")
    
    user_dict = user_data.dict()
    user_dict["password"] = get_password_hash(user_dict["password"])
    
    await users_collection.insert_one(user_dict)
    return {"message": "User created successfully"}

@router.post("/login") # Full path: /api/auth/login
async def login(user_data: UserLogin, response: Response):
    user = await users_collection.find_one({"email": user_data.email})
    if not user or not verify_password(user_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user_id = str(user["_id"])
    token = create_access_token(data={"sub": user_id})
    
    response.set_cookie(key="access_token", value=token, httponly=True)
    return {"user": {"id": user_id, "name": user["name"], "email": user["email"]}}