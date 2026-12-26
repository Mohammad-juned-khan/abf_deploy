"""
Security & RBAC Utilities
Handles:
- Password hashing
- JWT token creation & validation
- OTP utilities
- Email sending
- RBAC permission helpers
"""

import bcrypt
import os
import jwt
import smtplib
import json
import random
import string
import logging
from datetime import datetime, timedelta, timezone
from typing import List
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from core.config import settings
from core.database import get_db_connection, release_db_connection

logger = logging.getLogger(__name__)

security = HTTPBearer()

# ---------------------------------------------------
# ROLE CONSTANTS
# ---------------------------------------------------

ROLE_SUPER_ADMIN = 1
ROLE_ADMIN = 2
ROLE_VIEW_ACCESS = 3
ROLE_EDITOR = 4


# ---------------------------------------------------
# PASSWORD HELPERS
# ---------------------------------------------------

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))


# ---------------------------------------------------
# OTP HELPERS
# ---------------------------------------------------

def generate_otp(length: int = 4) -> str:
    return "".join(random.choices(string.digits, k=length))


def hash_otp(otp: str) -> str:
    return hash_password(otp)


# ---------------------------------------------------
# JWT TOKEN
# ---------------------------------------------------

def create_access_token(data: dict, expires_delta: timedelta):
    to_encode = data.copy()

    expire = datetime.utcnow() + expires_delta
    to_encode.update({"exp": expire})

    return jwt.encode(
        to_encode,
        settings.JWT_SECRET,
        algorithm=settings.JWT_ALGORITHM
    )


# ---------------------------------------------------
# EMAIL SERVICE
# ---------------------------------------------------

async def send_email(to_email: str, subject: str, html_body: str):

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = settings.SMTP_FROM
        msg["To"] = to_email

        msg.attach(MIMEText(html_body, "html"))

        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)

        logger.info(f"Email sent successfully → {to_email}")

    except Exception as e:
        logger.error(f"Email sending failed → {str(e)}")
        raise HTTPException(status_code=500, detail="Email sending failed")


# ---------------------------------------------------
# RBAC PERMISSIONS
# ---------------------------------------------------

def _to_list(val):
    if val is None:
        return []

    if isinstance(val, list):
        return val

    if isinstance(val, str):
        try:
            parsed = json.loads(val)
            if isinstance(parsed, list):
                return parsed
        except Exception:
            return [v.strip() for v in val.split(",") if v.strip()]

    return []


async def get_user_permissions(user_id: str) -> List[str]:

    conn = await get_db_connection()

    try:
        row = await conn.fetchrow(
            """
            SELECT 
                r.permissions AS role_permissions,
                u.allow_permissions,
                u.deny_permissions
            FROM user_details u
            JOIN role_name r ON u.role_id = r.role_id
            WHERE u.user_id = $1
              AND u.is_active = TRUE
            """,
            user_id,
        )

        if not row:
            return []

        role_perms = set(_to_list(row["role_permissions"]))
        allow = set(_to_list(row["allow_permissions"]))
        deny = set(_to_list(row["deny_permissions"]))

        return sorted((role_perms | allow) - deny)

    finally:
        await release_db_connection(conn)


# ---------------------------------------------------
# ROLE VALIDATION
# ---------------------------------------------------

async def validate_role_assignment(current_user_role: str, target_role_id: int) -> bool:

    role = current_user_role.lower()

    if role == "super admin":
        return True

    if role == "admin":
        return target_role_id in [ROLE_ADMIN, ROLE_VIEW_ACCESS, ROLE_EDITOR]

    return False


async def user_has_permission(user_id: str, permission: str) -> bool:
    perms = await get_user_permissions(user_id)
    return permission in perms


# ---------------------------------------------------
# FASTAPI DEPENDENCIES
# ---------------------------------------------------

def require_permission(required_permission: str):

    async def permission_checker(current_user=Depends(get_current_user)):

        permissions = await get_user_permissions(str(current_user["user_id"]))

        if required_permission not in permissions:
            raise HTTPException(
                status_code=403,
                detail=f"Permission denied → {required_permission}"
            )

        return current_user

    return permission_checker


def require_role(required_roles: List[str]):

    def role_checker(current_user=Depends(get_current_user)):

        if current_user["role_name"] not in required_roles:
            raise HTTPException(
                status_code=403,
                detail="Insufficient role permission"
            )

        return current_user

    return role_checker


# ---------------------------------------------------
# CURRENT USER FROM TOKEN
# ---------------------------------------------------

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
):

    try:
        payload = jwt.decode(
            credentials.credentials,
            settings.JWT_SECRET,
            algorithms=[settings.JWT_ALGORITHM]
        )

        email = payload.get("sub")

        if not email:
            raise HTTPException(status_code=401, detail="Invalid token")

    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")

    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

    conn = await get_db_connection()

    try:
        user = await conn.fetchrow(
            """
            SELECT 
                u.user_id,
                u.username,
                u.email_id,
                u.role_id,
                r.role_name
            FROM user_details u
            JOIN role_name r ON u.role_id = r.role_id
            WHERE u.email_id = $1
              AND u.is_active = TRUE
            """,
            email,
        )

        if not user:
            raise HTTPException(status_code=401, detail="User not found")

        return user

    finally:
        await release_db_connection(conn)


async def notify_maintenance_completed(conn, defect_id: str, source: str):
    subject = "✅ Maintenance Completed"

    html_body = f"""
    <html>
      <body style="font-family: Arial, sans-serif;">
        <h3>✅ Maintenance Completed</h3>
        <p><strong>Source:</strong> {source}</p>
        <p><strong>Defect ID:</strong> {defect_id}</p>
        <p>The maintenance activity has been completed successfully.</p>
      </body>
    </html>
    """

    to_email = os.getenv("SMTP_FROM", "mahan.hindalco2025@gmail.com")

    await send_email(
        to_email=to_email,
        subject=subject,
        html_body=html_body
    )

    await conn.execute(
        """
        INSERT INTO email_notifications
            (defect_id, source, event_type, to_email, subject, status)
        VALUES ($1, $2, 'MAINTENANCE_COMPLETED', $3, $4, 'SENT')
        """,
        defect_id,
        source,
        to_email,
        subject
    )