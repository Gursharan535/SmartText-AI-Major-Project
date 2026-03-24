# Major Project/backend/app/schemas.py
from pydantic import BaseModel, EmailStr
from typing import Optional

# ---- Auth Requests ----
class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class PasswordResetRequest(BaseModel):
    email: EmailStr

class PasswordResetConfirm(BaseModel):
    token: str
    password: str

# ---- Auth Responses ----
class UserResponse(BaseModel):
    id: str
    name: str
    email: str

class TokenResponse(BaseModel):
    user: UserResponse
    token: str