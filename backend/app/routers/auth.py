from fastapi import APIRouter, Depends, HTTPException, Request, Response, status

from app.core.config import settings
from app.core.deps import get_current_user
from app.core.security import (
    cookie_kwargs,
    create_access_token,
    hash_password,
    needs_rehash,
    verify_password,
)
from app.db.users import (
    create_password_reset,
    create_user,
    get_user_by_email,
    get_user_by_id,
    get_valid_password_reset,
    mark_password_reset_used,
    row_to_user_public,
    update_password,
)
from app.schemas.auth import (
    AuthResponse,
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    LoginRequest,
    MessageResponse,
    ResetPasswordRequest,
    SignUpRequest,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _set_auth_cookie(response: Response, user_id: str, email: str) -> None:
    # JWT is stored in an HttpOnly cookie (not readable by JS). Claims are kept minimal.
    token = create_access_token(subject=user_id, extra_claims={"email": email})
    response.set_cookie(value=token, **cookie_kwargs())


def _clear_auth_cookie(response: Response) -> None:
    response.delete_cookie(
        key=settings.cookie_name,
        path="/",
        domain=settings.cookie_domain,
        samesite=settings.cookie_samesite,
        secure=settings.cookie_secure,
        httponly=True,
    )


def _validate_password_strength(password: str) -> None:
    if len(password) < 8 or not any(c.isalpha() for c in password) or not any(c.isdigit() for c in password):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Password must be at least 8 characters and include a letter and a number.",
        )


def _enforce_origin(request: Request) -> None:
    # Basic CSRF mitigation for cookie-auth: require same-origin on mutating requests.
    origin = request.headers.get("origin")
    if not origin:
        return  # allow non-browser/ same-origin tools; cookie is still HttpOnly
    allowed = set(settings.allowed_origins())
    if origin.rstrip("/") not in allowed:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid request origin")


@router.post("/signup", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def signup(payload: SignUpRequest, request: Request, response: Response) -> AuthResponse:
    _enforce_origin(request)
    _validate_password_strength(payload.password)

    existing = get_user_by_email(payload.email)
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="An account with this email already exists.")

    password_hash = hash_password(payload.password)
    user = create_user(payload.model_dump(), password_hash)
    _set_auth_cookie(response, user["id"], user["email"])
    return AuthResponse(user=user)


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, request: Request, response: Response) -> AuthResponse:
    _enforce_origin(request)
    row = get_user_by_email(payload.email)
    invalid = HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password.")
    if not row:
        raise invalid
    if not verify_password(row["password_hash"], payload.password):
        raise invalid

    # transparent rehash if params changed
    if needs_rehash(row["password_hash"]):
        try:
            update_password(row["id"], hash_password(payload.password))
        except Exception:
            pass

    user = row_to_user_public(row)
    _set_auth_cookie(response, user["id"], user["email"])
    return AuthResponse(user=user)


@router.post("/logout", response_model=MessageResponse)
def logout(request: Request, response: Response) -> MessageResponse:
    _enforce_origin(request)
    _clear_auth_cookie(response)
    return MessageResponse(message="Logged out")


@router.get("/me", response_model=AuthResponse)
def me(current_user: dict = Depends(get_current_user)) -> AuthResponse:
    return AuthResponse(user=current_user)


@router.post("/forgot-password", response_model=ForgotPasswordResponse)
def forgot_password(payload: ForgotPasswordRequest, request: Request) -> ForgotPasswordResponse:
    _enforce_origin(request)
    row = get_user_by_email(payload.email)
    # Do not reveal whether email exists in a real system; for this app keep UX clear.
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="We couldn't find an account with that email.")

    token = create_password_reset(row["id"], ttl_minutes=15)
    # In production this token would be emailed as a link. Returning it supports the existing demo UI.
    return ForgotPasswordResponse(
        message="If an account exists, a reset link was created.",
        token=token,
        email=row["email"],
    )


@router.post("/reset-password", response_model=MessageResponse)
def reset_password(payload: ResetPasswordRequest, request: Request, response: Response) -> MessageResponse:
    _enforce_origin(request)
    _validate_password_strength(payload.password)

    reset_row = get_valid_password_reset(payload.token)
    if not reset_row:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This reset link is invalid or has expired. Request a new one.",
        )

    user_row = get_user_by_id(reset_row["user_id"])
    if not user_row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Account not found.")

    update_password(user_row["id"], hash_password(payload.password))
    mark_password_reset_used(reset_row["id"])
    # clear any existing session cookie
    _clear_auth_cookie(response)
    return MessageResponse(message="Password updated successfully.")
