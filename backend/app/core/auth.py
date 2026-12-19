"""Server-side HS256 JWT authentication and ownership helpers (zero client-trusted user IDs)."""

import base64
from dataclasses import dataclass
import hashlib
import hmac
import json
import time
from fastapi import Depends, Request

from app.core.config import Settings, get_settings
from app.core.exceptions import AppError


class AuthenticationError(AppError):
    def __init__(self, message: str = "Authentication required.") -> None:
        super().__init__(message, status_code=401, code="authentication_required")


class AuthorizationError(AppError):
    def __init__(self, message: str = "Administrator role required.") -> None:
        super().__init__(message, status_code=403, code="admin_role_required")


@dataclass(frozen=True)
class AuthenticatedUser:
    user_id: str
    role: str = "student"


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * ((4 - len(data) % 4) % 4)
    return base64.urlsafe_b64decode((data + padding).encode("ascii"))


def create_access_token(
    user_id: str,
    *,
    secret: str,
    role: str = "student",
    expires_in_seconds: int = 3600,
) -> str:
    """Sign a compact RFC 7519 HS256 JWT strictly for server-side verification / tests."""
    if not secret or secret.startswith("your-"):
        raise ValueError("AUTH_JWT_SECRET must be set to a non-placeholder value.")
    now = int(time.time())
    header = {"alg": "HS256", "typ": "JWT"}
    payload = {
        "sub": str(user_id),
        "role": role,
        "iat": now,
        "exp": now + int(expires_in_seconds),
    }
    signing_input = (
        f"{_b64url_encode(json.dumps(header, separators=(',', ':')).encode('utf-8'))}."
        f"{_b64url_encode(json.dumps(payload, separators=(',', ':')).encode('utf-8'))}"
    )
    signature = hmac.new(secret.encode("utf-8"), signing_input.encode("ascii"), hashlib.sha256).digest()
    return f"{signing_input}.{_b64url_encode(signature)}"


def verify_access_token(token: str, *, secret: str) -> AuthenticatedUser:
    """Verify HS256 JWT signature and expiry using constant-time comparison."""
    if not secret or secret.startswith("your-"):
        raise AuthenticationError("Server authentication is not configured.")
    parts = token.split(".")
    if len(parts) != 3:
        raise AuthenticationError("Malformed authentication token.")

    signing_input = f"{parts[0]}.{parts[1]}"
    try:
        header = json.loads(_b64url_decode(parts[0]).decode("utf-8"))
        payload = json.loads(_b64url_decode(parts[1]).decode("utf-8"))
        provided_sig = _b64url_decode(parts[2])
    except Exception as exc:
        raise AuthenticationError("Invalid authentication token encoding.") from exc

    if header.get("alg") != "HS256":
        raise AuthenticationError("Unsupported signing algorithm.")

    expected_sig = hmac.new(secret.encode("utf-8"), signing_input.encode("ascii"), hashlib.sha256).digest()
    if not hmac.compare_digest(provided_sig, expected_sig):
        raise AuthenticationError("Invalid authentication token signature.")

    exp = payload.get("exp")
    if not isinstance(exp, (int, float)) or exp < time.time():
        raise AuthenticationError("Authentication token has expired.")

    sub = str(payload.get("sub") or "").strip()
    if not sub:
        raise AuthenticationError("Authentication token missing subject.")

    return AuthenticatedUser(user_id=sub, role=str(payload.get("role") or "student"))


def _extract_bearer_token(request: Request) -> str | None:
    auth_header = request.headers.get("authorization", "")
    if not auth_header:
        return None
    parts = auth_header.strip().split(" ", 1)
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise AuthenticationError("Authorization header must use Bearer scheme.")
    return parts[1].strip() or None


def get_optional_user(
    request: Request,
    settings: Settings = Depends(get_settings),
) -> AuthenticatedUser | None:
    """Return verified user if Authorization Bearer header is present, otherwise None (guest)."""
    token = _extract_bearer_token(request)
    if not token:
        return None
    return verify_access_token(token, secret=settings.auth_jwt_secret)


def require_authenticated_user(
    user: AuthenticatedUser | None = Depends(get_optional_user),
) -> AuthenticatedUser:
    """Require a valid server-verified user for persistent conversation history & preferences."""
    if user is None:
        raise AuthenticationError("Sign in required to access saved conversation history or preferences.")
    return user


def require_admin_user(
    user: AuthenticatedUser = Depends(require_authenticated_user),
) -> AuthenticatedUser:
    """Strictly require server-verified role == 'admin' for all knowledge-management endpoints."""
    if user.role.lower() != "admin":
        raise AuthorizationError("Administrator authorization is required for this operation.")
    return user
