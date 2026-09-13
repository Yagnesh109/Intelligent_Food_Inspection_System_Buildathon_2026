import base64
import hashlib
import hmac
import os
import uuid

from routers.inspector.services import _require_supabase


_ITERATIONS = 310_000


def _normalize_username(username: str) -> str:
    return username.strip().lower()


def _public_user_id(role: str) -> str:
    prefix = {"admin": "ADM", "manager": "MGR", "inspector": "INS", "civilian": "CIV"}[role]
    return f"{prefix}-{uuid.uuid4().hex[:8].upper()}"


def _hash_password(password: str) -> str:
    salt = os.urandom(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, _ITERATIONS)
    return f"pbkdf2_sha256${_ITERATIONS}${base64.b64encode(salt).decode()}${base64.b64encode(digest).decode()}"


def _verify_password(password: str, encoded: str) -> bool:
    try:
        algorithm, iterations, encoded_salt, encoded_digest = encoded.split("$", 3)
        if algorithm != "pbkdf2_sha256":
            return False
        salt = base64.b64decode(encoded_salt)
        expected = base64.b64decode(encoded_digest)
        actual = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, int(iterations))
        return hmac.compare_digest(actual, expected)
    except (ValueError, TypeError):
        return False


def create_user(username: str, password: str, role: str) -> dict:
    client = _require_supabase()
    normalized_username = _normalize_username(username)
    existing = client.table("app_users").select("id").eq("username", normalized_username).limit(1).execute()
    if existing.data:
        raise ValueError("Username is already registered.")

    user_id = _public_user_id(role)
    client.table("app_users").insert({
        "user_id": user_id,
        "username": normalized_username,
        "password_hash": _hash_password(password),
        "role": role,
    }).execute()
    return {"user_id": user_id, "username": normalized_username, "role": role}


def authenticate_user(username: str, password: str) -> dict:
    client = _require_supabase()
    normalized_username = _normalize_username(username)
    response = client.table("app_users").select("user_id, username, password_hash, role").eq("username", normalized_username).limit(1).execute()
    user = response.data[0] if response.data else None

    if not user or not _verify_password(password, user["password_hash"]):
        raise ValueError("Invalid username, password, or role.")

    return {"user_id": user["user_id"], "username": user["username"], "role": user["role"]}
