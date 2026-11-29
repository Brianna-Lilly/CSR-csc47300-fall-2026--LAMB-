import re

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, EmailStr, Field
from supabase import AuthError

from db import auth_client, supabase

router = APIRouter(prefix="/api")

AVATARS = [
    "sheep1.png",
    "sheep2.jpg",
    "SleepingSheep1.jpg",
    "SleepingSheep2.png",
    "SleepingSheep3.jpg",
]
USERNAME_PATTERN = re.compile(r"^[a-z0-9_]{3,20}$")


class SignupIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)
    username: str


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class RefreshIn(BaseModel):
    refresh_token: str


class ProfileUpdate(BaseModel):
    avatar: str


class SaveIn(BaseModel):
    key: str = Field(min_length=1, max_length=100)


def find_profile(column: str, value: str) -> dict | None:
    rows = supabase.table("profiles").select("*").eq(column, value).execute().data
    return rows[0] if rows else None


def public_profile(profile: dict) -> dict:
    reports = (
        supabase.table("reports")
        .select("id")
        .eq("user_id", profile["id"])
        .execute()
        .data
    )
    return {
        "username": profile["username"],
        "avatar": profile["avatar"],
        "joined": profile["created_at"],
        "report_count": len(reports),
    }


def tokens(session) -> dict:
    return {
        "access_token": session.access_token,
        "refresh_token": session.refresh_token,
    }


def current_user(authorization: str | None = Header(None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Please log in first.")

    try:
        user = auth_client().auth.get_user(authorization.removeprefix("Bearer ")).user
    except AuthError:
        user = None

    profile = find_profile("id", user.id) if user else None
    if not profile:
        raise HTTPException(401, "Your session expired. Please log in again.")
    return profile


@router.post("/auth/signup")
def signup(body: SignupIn):
    username = body.username.strip().lower()
    if not USERNAME_PATTERN.match(username):
        raise HTTPException(400, "Usernames need 3-20 letters, numbers or underscores.")
    if find_profile("username", username):
        raise HTTPException(400, "That username is taken.")

    try:
        user = supabase.auth.admin.create_user({
            "email": body.email,
            "password": body.password,
            "email_confirm": True,
        }).user
    except AuthError as e:
        raise HTTPException(400, e.message)

    try:
        supabase.table("profiles").insert({"id": user.id, "username": username}).execute()
    except Exception:
        supabase.auth.admin.delete_user(user.id)
        raise HTTPException(400, "Couldn't create your profile, try another username.")

    return login(LoginIn(email=body.email, password=body.password))


@router.post("/auth/login")
def login(body: LoginIn):
    try:
        session = auth_client().auth.sign_in_with_password({
            "email": body.email,
            "password": body.password,
        }).session
    except AuthError:
        raise HTTPException(401, "Wrong email or password.")
    return tokens(session)


@router.post("/auth/refresh")
def refresh(body: RefreshIn):
    try:
        session = auth_client().auth.refresh_session(body.refresh_token).session
    except AuthError:
        raise HTTPException(401, "Your session expired. Please log in again.")
    return tokens(session)


@router.get("/me")
def get_me(user: dict = Depends(current_user)):
    saved = (
        supabase.table("saved_equipment")
        .select("equipment_key")
        .eq("user_id", user["id"])
        .order("created_at")
        .execute()
        .data
    )
    return {**public_profile(user), "saved": [row["equipment_key"] for row in saved]}


@router.patch("/me")
def update_me(body: ProfileUpdate, user: dict = Depends(current_user)):
    if body.avatar not in AVATARS:
        raise HTTPException(400, "Pick one of the sheep.")
    supabase.table("profiles").update({"avatar": body.avatar}).eq("id", user["id"]).execute()
    return {"avatar": body.avatar}


@router.get("/me/reports")
def my_reports(user: dict = Depends(current_user)):
    return (
        supabase.table("reports")
        .select("equipment_key, working, crowding, created_at")
        .eq("user_id", user["id"])
        .order("created_at", desc=True)
        .limit(20)
        .execute()
        .data
    )


@router.post("/me/saved")
def save_equipment(body: SaveIn, user: dict = Depends(current_user)):
    supabase.table("saved_equipment").upsert({
        "user_id": user["id"],
        "equipment_key": body.key,
    }).execute()
    return {"saved": body.key}


@router.delete("/me/saved/{key:path}")
def unsave_equipment(key: str, user: dict = Depends(current_user)):
    (
        supabase.table("saved_equipment")
        .delete()
        .eq("user_id", user["id"])
        .eq("equipment_key", key)
        .execute()
    )
    return {"removed": key}


@router.get("/users/{username}")
def get_user(username: str):
    profile = find_profile("username", username.lower())
    if not profile:
        raise HTTPException(404, "No sheep by that name.")
    return public_profile(profile)
