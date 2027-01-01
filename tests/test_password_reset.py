"""Password reset: one-time link, 30 min expiry, cooldown, hashed storage,
generic response for unknown emails. Isolated sqlite file, removed afterwards.

Run from repo root:
    .\\venv\\Scripts\\python.exe -m tests.test_password_reset
"""
import os
import sys
from datetime import datetime, timedelta

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

TEST_DB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "_password_reset_test.db")
if os.path.exists(TEST_DB):
    os.remove(TEST_DB)

from backend.database import Base, get_db  # noqa: E402
from backend.main import app  # noqa: E402
from backend.models import User, PasswordResetToken  # noqa: E402
import backend.routes.auth as auth_routes  # noqa: E402
from backend.auth import verify_password  # noqa: E402

engine = create_engine(f"sqlite:///{TEST_DB}", connect_args={"check_same_thread": False})
TestingSession = sessionmaker(bind=engine)
Base.metadata.create_all(engine)


def override_get_db():
    db = TestingSession()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app, raise_server_exceptions=False)

sent = []
auth_routes.send_password_reset_email = lambda to, link: sent.append((to, link)) or True

failures = []


def check(name, cond):
    print(("PASS " if cond else "FAIL ") + name)
    if not cond:
        failures.append(name)


def token_from_last_link():
    link = sent[-1][1]
    return link.split("token=", 1)[1]


def main():
    email = "reset.tester@example.com"
    client.post("/api/auth/register", json={
        "email": email, "password": "oldpassword1", "full_name": "Reset Tester",
    })

    r = client.post("/api/auth/forgot-password", json={"email": "nobody@example.com"})
    check("unknown email: 200", r.status_code == 200)
    check("unknown email: no email sent", len(sent) == 0)

    r = client.post("/api/auth/forgot-password", json={"email": email})
    check("known email: 200", r.status_code == 200)
    check("known email: one email sent", len(sent) == 1 and sent[0][0] == email)
    raw = token_from_last_link()
    check("link points to reset page", "#/reset-password?token=" in sent[0][1])

    db = TestingSession()
    rows = db.query(PasswordResetToken).all()
    check("only hash stored, not raw token", len(rows) == 1 and rows[0].token_hash != raw and len(rows[0].token_hash) == 64)
    db.close()

    r = client.post("/api/auth/forgot-password", json={"email": email})
    check("cooldown: second request sends nothing", len(sent) == 1)

    r = client.post("/api/auth/reset-password", json={"token": "x" * 30, "new_password": "newpassword1"})
    check("bogus token rejected", r.status_code == 400)

    r = client.post("/api/auth/reset-password", json={"token": raw, "new_password": "newpassword1"})
    check("valid token resets password", r.status_code == 200)

    r = client.post("/api/auth/reset-password", json={"token": raw, "new_password": "anotherpass1"})
    check("token is single use", r.status_code == 400)

    db = TestingSession()
    user = db.query(User).filter(User.email == email).first()
    check("new password works", verify_password("newpassword1", user.hashed_password))
    check("old password no longer works", not verify_password("oldpassword1", user.hashed_password))
    db.close()

    def backdate_tokens(minutes):
        db = TestingSession()
        db.query(PasswordResetToken).update(
            {"created_at": datetime.utcnow() - timedelta(minutes=minutes)}, synchronize_session=False)
        db.commit()
        db.close()

    backdate_tokens(5)
    client.post("/api/auth/forgot-password", json={"email": email})
    check("new request after cooldown sends again", len(sent) == 2)
    raw2 = token_from_last_link()
    db = TestingSession()
    db.query(PasswordResetToken).filter(PasswordResetToken.used_at.is_(None)).update(
        {"expires_at": datetime.utcnow() - timedelta(minutes=1)}, synchronize_session=False)
    db.commit()
    db.close()
    r = client.post("/api/auth/reset-password", json={"token": raw2, "new_password": "thirdpass123"})
    check("expired token rejected", r.status_code == 400)

    backdate_tokens(5)
    client.post("/api/auth/forgot-password", json={"email": email})
    raw3 = token_from_last_link()
    r = client.post("/api/auth/reset-password", json={"token": raw3, "new_password": "short"})
    check("short new password rejected by validation", r.status_code == 422)

    engine.dispose()
    os.remove(TEST_DB)
    if failures:
        print(f"\n{len(failures)} failure(s)")
        sys.exit(1)
    print("\nall password reset checks passed")


if __name__ == "__main__":
    main()
