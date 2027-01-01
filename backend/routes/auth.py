import hashlib
import secrets
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from ..config import get_settings
from ..database import get_db
from ..models import User, SubscriptionTier, PasswordResetToken
from ..schemas import (
    UserRegister, UserLogin, Token, UserResponse, PasswordChange, AdminResetRequest, AdminResetResponse,
    ForgotPasswordRequest, ResetPasswordRequest,
)
from ..auth import (
    verify_password, get_password_hash, create_access_token, password_version,
    set_auth_cookie, clear_auth_cookie, get_current_user, require_admin
)
from ..services.rate_limit import login_limiter
from ..services.email_service import send_password_reset_email

router = APIRouter(prefix="/api/auth", tags=["auth"])
settings = get_settings()

RESET_TOKEN_MINUTES = 30
RESET_COOLDOWN_SECONDS = 120
RESET_SENT_MESSAGE = "Si existe una cuenta con ese correo, te enviamos un enlace para restablecer la contraseña."


def _hash_reset_token(raw: str) -> str:
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(user_data: UserRegister, response: Response, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = get_password_hash(user_data.password)
    user = User(
        email=user_data.email,
        hashed_password=hashed,
        full_name=user_data.full_name,
        subscription_tier=SubscriptionTier.FREE,
    )
    db.add(user)
    try:
        db.commit()
        db.refresh(user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Registration failed")

    token = create_access_token({"sub": user.id, "email": user.email, "pv": password_version(user)})
    set_auth_cookie(response, token)

    return Token(access_token=token, user=UserResponse.model_validate(user))


@router.post("/login", response_model=Token)
def login(credentials: UserLogin, response: Response, db: Session = Depends(get_db)):
    key = credentials.email.strip().lower()
    if login_limiter.is_blocked(key):
        raise HTTPException(status_code=429, detail="Too many failed attempts. Try again in 15 minutes.")

    user = db.query(User).filter(User.email == credentials.email).first()
    if not user or not verify_password(credentials.password, user.hashed_password):
        login_limiter.record_failure(key)
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account deactivated")

    login_limiter.reset(key)
    token = create_access_token({"sub": user.id, "email": user.email, "pv": password_version(user)})
    set_auth_cookie(response, token)

    return Token(access_token=token, user=UserResponse.model_validate(user))


@router.post("/logout")
def logout(response: Response):
    clear_auth_cookie(response)
    return {"message": "Logged out"}


@router.get("/me", response_model=UserResponse)
def me(user: User = Depends(get_current_user)):
    return UserResponse.model_validate(user)


@router.post("/change-password")
def change_password(
    data: PasswordChange,
    response: Response,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Logged-in user changes their own password (knows the current one).
    Other sessions are invalidated; this one gets a fresh cookie."""
    if not verify_password(data.current_password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Current password is incorrect")
    user.hashed_password = get_password_hash(data.new_password)
    db.commit()
    token = create_access_token({"sub": user.id, "email": user.email, "pv": password_version(user)})
    set_auth_cookie(response, token)
    return {"message": "Password updated"}


@router.post("/forgot-password")
def forgot_password(data: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """Email a one-time reset link. The answer is the same whether or not the
    account exists, so it cannot be used to discover registered emails."""
    user = db.query(User).filter(User.email == data.email.strip()).first()
    if user and user.is_active:
        now = datetime.utcnow()
        recent = (
            db.query(PasswordResetToken)
            .filter(PasswordResetToken.user_id == user.id,
                    PasswordResetToken.created_at > now - timedelta(seconds=RESET_COOLDOWN_SECONDS))
            .first()
        )
        if not recent:
            db.query(PasswordResetToken).filter(
                PasswordResetToken.user_id == user.id,
                PasswordResetToken.used_at.is_(None),
            ).update({"used_at": now}, synchronize_session=False)
            raw = secrets.token_urlsafe(32)
            db.add(PasswordResetToken(
                user_id=user.id,
                token_hash=_hash_reset_token(raw),
                created_at=now,
                expires_at=now + timedelta(minutes=RESET_TOKEN_MINUTES),
            ))
            db.commit()
            link = f"{settings.frontend_url.rstrip('/')}/#/reset-password?token={raw}"
            send_password_reset_email(user.email, link)
    return {"message": RESET_SENT_MESSAGE}


@router.post("/reset-password")
def reset_password(data: ResetPasswordRequest, db: Session = Depends(get_db)):
    now = datetime.utcnow()
    record = (
        db.query(PasswordResetToken)
        .filter(PasswordResetToken.token_hash == _hash_reset_token(data.token))
        .first()
    )
    if not record or record.used_at is not None or record.expires_at < now:
        raise HTTPException(status_code=400, detail="Reset link is invalid or has expired")
    user = db.query(User).filter(User.id == record.user_id).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=400, detail="Reset link is invalid or has expired")
    user.hashed_password = get_password_hash(data.new_password)
    db.query(PasswordResetToken).filter(
        PasswordResetToken.user_id == user.id,
        PasswordResetToken.used_at.is_(None),
    ).update({"used_at": now}, synchronize_session=False)
    db.commit()
    return {"message": "Password updated"}


@router.post("/admin-reset-password", response_model=AdminResetResponse)
def admin_reset_password(
    data: AdminResetRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Owner generates a one-time temp password for a user (no email infra).
    Shown ONCE in the response — pass it via a secure channel; the user
    then sets their own via change-password."""
    import secrets
    import string
    target = db.query(User).filter(User.email == data.email).first()
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    alphabet = string.ascii_letters + string.digits
    temp = "".join(secrets.choice(alphabet) for _ in range(12))
    target.hashed_password = get_password_hash(temp)
    db.commit()
    return AdminResetResponse(email=target.email, temp_password=temp)


@router.delete("/account")
def delete_account(
    response: Response,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Permanently delete the account and ALL its data (irreversible)."""
    from ..models import (
        AthleteProfile, CompetitionGoal, MacrocyclePlan,
        TrainingSession, StrengthSession, DailyFeedback, ExerciseLog,
        SwimTest, PushSubscription,
    )
    uid = user.id
    db.query(PushSubscription).filter(PushSubscription.user_id == uid).delete(synchronize_session=False)
    db.query(SwimTest).filter(SwimTest.user_id == uid).delete(synchronize_session=False)
    db.query(ExerciseLog).filter(ExerciseLog.user_id == uid).delete(synchronize_session=False)
    db.query(DailyFeedback).filter(DailyFeedback.user_id == uid).delete(synchronize_session=False)
    db.query(TrainingSession).filter(TrainingSession.user_id == uid).delete(synchronize_session=False)
    db.query(StrengthSession).filter(StrengthSession.user_id == uid).delete(synchronize_session=False)
    db.query(MacrocyclePlan).filter(MacrocyclePlan.user_id == uid).delete(synchronize_session=False)
    db.query(CompetitionGoal).filter(CompetitionGoal.user_id == uid).delete(synchronize_session=False)
    db.query(AthleteProfile).filter(AthleteProfile.user_id == uid).delete(synchronize_session=False)
    db.query(User).filter(User.id == uid).delete(synchronize_session=False)
    db.commit()
    clear_auth_cookie(response)
    return {"message": "Account deleted"}