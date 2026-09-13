from typing import Literal

from pydantic import BaseModel, Field


Role = Literal["admin", "manager", "inspector", "civilian"]
SignupRole = Literal["manager", "inspector", "civilian"]


class SignUpRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=8, max_length=128)
    role: SignupRole


class SignInRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=1, max_length=128)


class AuthUser(BaseModel):
    user_id: str
    username: str
    role: Role


class AuthResponse(BaseModel):
    status: str
    user: AuthUser
