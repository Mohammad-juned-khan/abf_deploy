# modules/auth/service.py

from fastapi import HTTPException
from datetime import datetime, timedelta, timezone
from core.security import *
from core.database import get_db_connection, release_db_connection
from core.security import (
    verify_password,
    hash_password,
    create_access_token,
    generate_otp,
    hash_otp
)
from core.config import *
from core.config import settings


# ---------------------------------------------------
# LOGIN SERVICE
# ---------------------------------------------------

async def login_user(login_data):

    conn = await get_db_connection()

    try:
        user = await conn.fetchrow(
            """
            SELECT 
                u.user_id,
                u.first_name,
                u.last_name,
                u.email_id,
                u.password_hash,
                r.role_name,
                d.designation_name
            FROM user_details u
            JOIN role_name r ON u.role_id = r.role_id
            JOIN designations d ON u.designation_id = d.designation_id
            WHERE u.email_id = $1 AND u.is_active = TRUE
            """,
            login_data.email,
        )

        if not user or not verify_password(login_data.password, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")

        token_expiry = (
            timedelta(days=30)
            if login_data.remember_me
            else timedelta(hours=24)
        )

        access_token = create_access_token(
            data={"sub": user["email_id"]},
            expires_delta=token_expiry
        )

        await conn.execute(
            "UPDATE user_details SET last_login = CURRENT_TIMESTAMP WHERE user_id = $1",
            user["user_id"]
        )
        perms = await get_user_permissions(str(user["user_id"]))

        return {
            "access_token": access_token,
            "token_type": "bearer",
            "expires_in_seconds": int(token_expiry.total_seconds()),
            "user": {
                "user_id": str(user["user_id"]),
                "first_name": user["first_name"],
                "last_name": user["last_name"],
                "email": user["email_id"],
                "role": user["role_name"],
                "designation": user["designation_name"],
                "permissions": perms,
            },
        }

    finally:
        await release_db_connection(conn)


# ---------------------------------------------------
# CHANGE PASSWORD
# ---------------------------------------------------

async def change_password_service(current_user, data):

    conn = await get_db_connection()

   
    try:
        user = await conn.fetchrow(
            "SELECT user_id, password_hash FROM user_details WHERE user_id = $1 AND is_active = TRUE",
            current_user["user_id"],
        )

        if not user or not verify_password(data.old_password, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Old password is incorrect")

        if len(data.new_password) < 8:
            raise HTTPException(status_code=400, detail="Password must be at least 8 characters")

        new_password_hash = hash_password(data.new_password)
        await conn.execute(
            "UPDATE user_details SET password_hash = $1, updated_at = $2 WHERE user_id = $3",
            new_password_hash,
            datetime.utcnow(),
            current_user["user_id"],
        )

        return {"message": "Password changed successfully"}
    finally:
        await release_db_connection(conn)



async def forgot_password_with_otp( data):
    conn = await get_db_connection()
    try:
        user = await conn.fetchrow(
            "SELECT user_id, email_id FROM user_details WHERE email_id = $1 AND is_active = TRUE",
            data.email,
        )
        if not user:
            raise HTTPException(status_code=404, detail="User not found or inactive")

        otp_code = generate_otp()
        otp_hash = hash_otp(otp_code)
        otp_expiry = datetime.now(timezone.utc) + timedelta(days=1)

        await conn.execute(
            """
            UPDATE user_details 
            SET reset_otp_hash = $1, reset_otp_expiry = $2
            WHERE user_id = $3
            """,
            otp_hash,
            otp_expiry,
            user["user_id"],
        )

        reset_link = f"{settings.FRONTEND_URL}/verify-reset-otp?email={user['email_id']}"

        html_body = f"""
        <div style="font-family: Arial; max-width: 600px; margin: auto;">
          <h2>Password Reset Request</h2>
          <p>Hello,</p>
          <p>Your One-Time Password (OTP) for resetting your password is:</p>
          <h2 style="color:#4CAF50;">{otp_code}</h2>
          <p>This OTP will expire in 1 day.</p>
          <p>Or click below to reset your password:</p>
          <a href="{reset_link}" style="background:#4CAF50;color:white;padding:10px 20px;border-radius:5px;text-decoration:none;">
            Reset Password
          </a>
          <p>If you did not request this, please ignore this email.</p>
        </div>
        """

        await send_email(user["email_id"], "Password Reset OTP", html_body)
        return {"message": "OTP sent successfully to your registered email"}
    finally:
        await release_db_connection(conn)


async def verify_reset_otp_service(payload):
    conn = await get_db_connection()
    try:
        user = await conn.fetchrow(
            """
            SELECT user_id, reset_otp_hash, reset_otp_expiry 
            FROM user_details 
            WHERE email_id = $1 AND is_active = TRUE
            """,
            payload.email,
        )

        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        if not user["reset_otp_hash"]:
            raise HTTPException(status_code=400, detail="No OTP found. Please request a new one.")

        if user["reset_otp_expiry"] < datetime.now(timezone.utc):
            raise HTTPException(status_code=400, detail="OTP expired")

        if not verify_password(payload.otp, user["reset_otp_hash"]):
            raise HTTPException(status_code=400, detail="Invalid OTP")

        reset_token = create_access_token(
            data={"sub": payload.email},
            expires_delta=timedelta(minutes=15),
        )

        return {"message": "OTP verified successfully", "reset_token": reset_token}
    finally:
        await release_db_connection(conn)

async def reset_password_otp_service(data):
    try:
        payload = jwt.decode(data.token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        email = payload.get("sub")
        if not email:
            raise HTTPException(status_code=400, detail="Invalid token data")
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Reset token expired")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid reset token")

    if data.new_password != data.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")

    if len(data.new_password) < 8:
        raise HTTPException(status_code=400, detail="Password too short (min 8 chars)")

    conn = await get_db_connection()
    try:
        user = await conn.fetchrow(
            """
            SELECT user_id FROM user_details WHERE email_id = $1 AND is_active = TRUE
            """,
            email,
        )

        if not user:
            raise HTTPException(status_code=404, detail="User not found or inactive")

        new_hash = hash_password(data.new_password)

        await conn.execute(
            """
            UPDATE user_details 
            SET password_hash = $1, reset_otp_hash = NULL, reset_otp_expiry = NULL, updated_at = NOW()
            WHERE user_id = $2
            """,
            new_hash,
            user["user_id"],
        )

        return {"message": "Password reset successfully"}
    finally:
        await release_db_connection(conn)