# modules/auth/service.py

from fastapi import HTTPException
from datetime import datetime, timedelta, timezone
from core.security import *
from core.database import get_db_connection, release_db_connection
from core.security import (
    generate_otp,
    hash_otp,_to_list
)
from uuid import uuid4
from core.config import *
from core.config import settings
import secrets


async def invite_user_service(
    invite_data,
    background_tasks,current_user
    # current_user=Depends(require_permission("invite_user"))
):
    """
    Invite user with fixed role + optional allow/deny overrides.
    Only Super Admin and Admin can invite users.
    Admin cannot invite Super Admin.
    """
    conn = await get_db_connection()
    try:
        role_row = await conn.fetchrow(
            "SELECT role_id, role_name, permissions FROM role_name WHERE role_id = $1",
            invite_data.role_id,
        )
        if not role_row:
            raise HTTPException(status_code=404, detail="Invalid role ID")

        role_name = role_row["role_name"]

        if invite_data.role_id not in [ROLE_SUPER_ADMIN, ROLE_ADMIN, ROLE_VIEW_ACCESS, ROLE_EDITOR]:
            raise HTTPException(
                status_code=400,
                detail="Invalid role. Only Super Admin (1), Admin (2), View Access (3), or Editor (4) allowed",
            )

        if not await validate_role_assignment(current_user["role_name"], invite_data.role_id):
            raise HTTPException(
                status_code=403,
                detail="Admin users cannot invite Super Admin",
            )

        existing_user = await conn.fetchrow(
            "SELECT is_active FROM user_details WHERE email_id = $1",
            invite_data.email,
        )
        if existing_user and existing_user["is_active"]:
            raise HTTPException(status_code=400, detail="User already exists and is active")

        invitation_id = str(uuid4())
        invitation_token = secrets.token_urlsafe(32)
        expires_at = datetime.utcnow() + timedelta(days=7)

        otp_code = generate_otp()
        otp_expires_at = datetime.now(timezone.utc) + timedelta(days=1)

        # store allow + deny overrides (explicit)
        allow_overrides = invite_data.allow_permissions or []
        deny_overrides = invite_data.deny_permissions or []

        await conn.execute(
            """
            INSERT INTO invitations (
                id, email, invited_by_user_id, role_id, designation_id,
                first_name, last_name, invitation_token, expires_at,
                otp_code, otp_expires_at, allow_permissions, deny_permissions
            )
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
            """,
            invitation_id,
            invite_data.email,
            current_user["user_id"],
            invite_data.role_id,
            invite_data.designation_id,
            invite_data.first_name,
            invite_data.last_name,
            invitation_token,
            expires_at,
            hash_otp(otp_code),
            otp_expires_at,
            json.dumps(allow_overrides),
            json.dumps(deny_overrides),
        )

        invitation_link = f"{settings.FRONTEND_URL}/register?token={invitation_token}"

        html_body = f"""
        <div style="font-family: Arial; max-width:600px; margin:auto;">
            <h2>Hindalco Platform Invitation</h2>
            <p>Hello {invite_data.first_name or 'there'},</p>
            <p>You have been invited to join our platform as <strong>{role_name}</strong>.</p>
            <p><strong>Your OTP:</strong> <span style="font-size:20px; color:#4CAF50;">{otp_code}</span></p>
            <p>This OTP expires in 1 day.</p>
            <p><a href="{invitation_link}" style="background:#4CAF50;color:white;padding:10px 20px;text-decoration:none;border-radius:5px;">Complete Registration</a></p>
            <p>If the button doesn't work, copy this link: {invitation_link}</p>
        </div>
        """

        background_tasks.add_task(
            send_email,
            to_email=invite_data.email,
            subject="Your Hindalco Platform Invitation",
            html_body=html_body,
        )

        return {
            "success": True,
            "message": "Invitation sent successfully",
            "invitation_id": invitation_id,
            "role": role_name,
            "has_custom_permissions": len(allow_overrides) + len(deny_overrides) > 0,
        }
    finally:
        await release_db_connection(conn)



async def verify_otp_service(data):
    conn = await get_db_connection()
    try:
        invitation = await conn.fetchrow(
            """
            SELECT email, role_id, designation_id, first_name, last_name,
                   otp_code, otp_expires_at, expires_at, accepted_at
            FROM invitations 
            WHERE invitation_token = $1
            """,
            data.token,
        )
        if not invitation:
            raise HTTPException(status_code=404, detail="Invalid invitation token")

        if invitation["accepted_at"]:
            raise HTTPException(status_code=400, detail="Invitation already used")

        if invitation["expires_at"] < datetime.utcnow():
            raise HTTPException(status_code=400, detail="Invitation expired")

        if invitation["otp_expires_at"] < datetime.now(timezone.utc):
            raise HTTPException(status_code=400, detail="OTP expired")

        if not verify_password(data.otp, invitation["otp_code"]):
            raise HTTPException(status_code=400, detail="Invalid OTP")

        return {
            "valid": True,
            "email": invitation["email"],
            "first_name": invitation["first_name"],
            "last_name": invitation["last_name"],
            "role_id": invitation["role_id"],
            "designation_id": invitation["designation_id"],
        }
    finally:
        await release_db_connection(conn)


async def validate_invitation_service(token: str):
    conn = await get_db_connection()
    try:
        result = await conn.fetchrow(
            "SELECT * FROM invitations WHERE invitation_token = $1",
            token,
        )

        if not result:
            raise HTTPException(status_code=404, detail="Invitation not found.")

        if result["accepted_at"] is not None:
            raise HTTPException(status_code=400, detail="Invitation already accepted.")

        if result["expires_at"] and result["expires_at"] < datetime.utcnow():
            raise HTTPException(status_code=400, detail="Invitation token has expired.")

        user_data = {
            "email": result["email"],
            "first_name": result["first_name"],
            "last_name": result["last_name"],
            "role_id": result["role_id"],
            "designation_id": result["designation_id"],
            "invitation_token": result["invitation_token"],
            "accepted_at": datetime.utcnow(),
        }

        return {
            "success": True,
            "data": user_data,
        }
    finally:
        await release_db_connection(conn)

async def register_user_service(registration_data):
    conn = await get_db_connection()
    try:
        invitation = await conn.fetchrow(
            """
            SELECT id, email, role_id, designation_id, otp_code, otp_expires_at,
                   expires_at, accepted_at, allow_permissions, deny_permissions
            FROM invitations
            WHERE invitation_token = $1
            """,
            registration_data.token,
        )

        if not invitation:
            raise HTTPException(status_code=404, detail="Invalid invitation")

        if invitation["accepted_at"]:
            raise HTTPException(status_code=400, detail="Invitation already used")

        if invitation["expires_at"] < datetime.utcnow():
            raise HTTPException(status_code=400, detail="Invitation expired")

        if invitation["otp_expires_at"] < datetime.now(timezone.utc):
            raise HTTPException(status_code=400, detail="OTP expired")

        if not verify_password(registration_data.otp, invitation["otp_code"]):
            raise HTTPException(status_code=400, detail="Invalid OTP")

        existing_user = await conn.fetchrow(
            """
            SELECT user_id, is_active FROM user_details
            WHERE email_id = $1
            """,
            invitation["email"],
        )

        password_hash = hash_password(registration_data.password)
        phone_number = (
            str(registration_data.phone_number) if registration_data.phone_number else None
        )

        # Overrides only (from invitation)
        inv_allow = _to_list(invitation.get("allow_permissions"))
        inv_deny = _to_list(invitation.get("deny_permissions"))

        if existing_user:
            await conn.execute(
                """
                UPDATE user_details
                SET
                    username = $1,
                    first_name = $2,
                    last_name = $3,
                    password_hash = $4,
                    role_id = $5,
                    designation_id = $6,
                    profile_image_url = $7,
                    phone_number = $8,
                    allow_permissions = $9,
                    deny_permissions = $10,
                    is_active = TRUE,
                    is_password_set = TRUE,
                    updated_at = NOW()
                WHERE user_id = $11
                """,
                registration_data.username,
                registration_data.first_name,
                registration_data.last_name,
                password_hash,
                invitation["role_id"],
                invitation["designation_id"],
                registration_data.profile_image_url,
                phone_number,
                json.dumps(inv_allow),
                json.dumps(inv_deny),
                existing_user["user_id"],
            )
            user_id = existing_user["user_id"]
        else:
            user_id = str(uuid4())
            await conn.execute(
                """
                INSERT INTO user_details (
                    user_id, username, email_id, password_hash, role_id,
                    designation_id, first_name, last_name, profile_image_url,
                    phone_number, allow_permissions, deny_permissions,
                    is_active, is_email_verified, is_password_set,
                    invitation_token, created_at
                )
                VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,
                        TRUE,FALSE,TRUE,$13,NOW())
                """,
                user_id,
                registration_data.username,
                invitation["email"],
                password_hash,
                invitation["role_id"],
                invitation["designation_id"],
                registration_data.first_name,
                registration_data.last_name,
                registration_data.profile_image_url,
                phone_number,
                json.dumps(inv_allow),
                json.dumps(inv_deny),
                registration_data.token,
            )

        await conn.execute(
            "UPDATE invitations SET accepted_at = NOW() WHERE id=$1",
            invitation["id"],
        )

        return {
            "success": True,
            "message": "Registration successful",
            "user_id": user_id,
        }
    finally:
        await release_db_connection(conn)


async def get_users_management_service(
    page: int = 1,
    limit: int = 50,
    current_user=Depends(require_role(["Super Admin", "Admin"]))

):
    """
    Get users for management.
    Admin cannot view Super Admin users.
    No role filter applied.
    """
    offset = (page - 1) * limit
    conn = await get_db_connection()
    try:
        where_clause = "WHERE u.is_active = TRUE"

        # Admin cannot see Super Admin users
        if current_user["role_name"].lower() == "admin":
            where_clause += " AND r.role_name != 'Super Admin'"

        total_count = await conn.fetchval(
            f"""
            SELECT COUNT(*) 
            FROM user_details u 
            JOIN role_name r ON u.role_id = r.role_id
            {where_clause}
            """
        )

        rows = await conn.fetch(
            f"""
            SELECT 
                u.user_id, u.username, u.email_id, 
                u.first_name, u.last_name,
                u.role_id, r.role_name,
                u.designation_id, d.designation_name,
                u.is_active, u.is_email_verified, u.is_password_set,
                u.last_login, u.created_at, u.updated_at,
                u.allow_permissions, u.deny_permissions
            FROM user_details u
            LEFT JOIN role_name r ON u.role_id = r.role_id
            LEFT JOIN designations d ON u.designation_id = d.designation_id
            {where_clause}
            ORDER BY u.created_at DESC
            LIMIT $1 OFFSET $2
            """,
            limit,
            offset,
        )

        users = []
        for row in rows:
            data = dict(row)
            data["user_id"] = str(data["user_id"])
            allow_list = _to_list(data.get("allow_permissions"))
            deny_list = _to_list(data.get("deny_permissions"))
            data["has_custom_permissions"] = len(allow_list) + len(deny_list) > 0
            data["custom_permission_count"] = len(allow_list) + len(deny_list)
            data["allow_permissions"] = allow_list
            data["deny_permissions"] = deny_list
            if data.get("last_login"):
                data["last_login"] = data["last_login"].isoformat()
            if data.get("created_at"):
                data["created_at"] = data["created_at"].isoformat()
            users.append(data)

        return {
            "total_count": total_count,
            "users": users,
            "page": page,
            "limit": limit,
            "can_edit_roles": current_user["role_name"].lower() == "super admin",
            "can_edit_permissions": current_user["role_name"].lower() == "super admin",
        }
    finally:
        await release_db_connection(conn)


async def update_user_service(update_data,current_user=Depends(require_role(["Super Admin", "Admin"]))
):
    """
    Update user details with permission checks:
    - Only Super Admin can change role_id.
    - Only Super Admin can modify allow_permissions/deny_permissions.
    - Admin can update details for non-Super Admin users.
    """
    conn = await get_db_connection()
    try:
        user = await conn.fetchrow(
            """
            SELECT u.*, r.role_name 
            FROM user_details u
            JOIN role_name r ON u.role_id = r.role_id
            WHERE u.user_id = $1
            """,
            update_data.user_id,
        )
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        if current_user["role_name"].lower() == "admin" and user["role_name"].lower() == "super admin":
            raise HTTPException(
                status_code=403,
                detail="Admin cannot modify Super Admin users",
            )

        update_fields = []
        update_values = []
        updated_columns = []

        # Role change (only Super Admin)
        if update_data.role_id is not None:
            if current_user["role_name"].lower() != "super admin":
                raise HTTPException(
                    status_code=403,
                    detail="Only Super Admin can change user role",
                )
            if update_data.role_id not in [ROLE_SUPER_ADMIN, ROLE_ADMIN, ROLE_VIEW_ACCESS]:
                raise HTTPException(
                    status_code=400,
                    detail="Invalid role. Must be Super Admin (1), Admin (2), or View Access (3)",
                )

            update_fields.append(f"role_id = ${len(update_values) + 1}")
            update_values.append(update_data.role_id)
            updated_columns.append("role_id")

        # Designation change (Admin + Super Admin)
        if update_data.designation_id is not None:
            if current_user["role_name"].lower() not in ["super admin", "admin"]:
                raise HTTPException(status_code=403, detail="Insufficient permissions")

            update_fields.append(f"designation_id = ${len(update_values) + 1}")
            update_values.append(update_data.designation_id)
            updated_columns.append("designation_id")

        if update_data.first_name is not None:
            update_fields.append(f"first_name = ${len(update_values) + 1}")
            update_values.append(update_data.first_name)
            updated_columns.append("first_name")

        if update_data.last_name is not None:
            update_fields.append(f"last_name = ${len(update_values) + 1}")
            update_values.append(update_data.last_name)
            updated_columns.append("last_name")

        # allow_permissions (Only Super Admin)
        if update_data.allow_permissions is not None:
            if current_user["role_name"].lower() != "super admin":
                raise HTTPException(
                    status_code=403,
                    detail="Only Super Admin can modify allow_permissions",
                )
            update_fields.append(f"allow_permissions = ${len(update_values) + 1}")
            update_values.append(json.dumps(update_data.allow_permissions))
            updated_columns.append("allow_permissions")

        # deny_permissions (Only Super Admin)
        if update_data.deny_permissions is not None:
            if current_user["role_name"].lower() != "super admin":
                raise HTTPException(
                    status_code=403,
                    detail="Only Super Admin can modify deny_permissions",
                )
            update_fields.append(f"deny_permissions = ${len(update_values) + 1}")
            update_values.append(json.dumps(update_data.deny_permissions))
            updated_columns.append("deny_permissions")

        if not update_fields:
            raise HTTPException(status_code=400, detail="No fields provided to update")

        query = f"""
            UPDATE user_details
            SET {", ".join(update_fields)},
                updated_at = NOW()
            WHERE user_id = ${len(update_values) + 1}
            RETURNING user_id, first_name, last_name, role_id, designation_id, allow_permissions, deny_permissions
        """

        updated_user = await conn.fetchrow(query, *update_values, update_data.user_id)

        # normalize returned fields
        ret = dict(updated_user)
        ret["user_id"] = str(ret["user_id"])
        ret["allow_permissions"] = _to_list(ret.get("allow_permissions"))
        ret["deny_permissions"] = _to_list(ret.get("deny_permissions"))

        return {
            "success": True,
            "message": "User updated successfully",
            "updated_fields": updated_columns,
            "data": ret,
        }
    finally:
        await release_db_connection(conn)

async def delete_user_service(
    user_id: str,
  current_user=Depends(require_role(["Super Admin", "Admin"]))
 # ✅ allow Admin + SA
):
    """
    Soft delete / deactivate a user.
    - Super Admin: can deactivate anyone.
    - Admin: can deactivate only non-Super-Admin users.
    """
    conn = await get_db_connection()
    try:
        user = await conn.fetchrow(
            """
            SELECT u.user_id, u.email_id, u.is_active, r.role_name
            FROM user_details u
            JOIN role_name r ON u.role_id = r.role_id
            WHERE u.user_id = $1
            """,
            user_id,
        )
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        if not user["is_active"]:
            raise HTTPException(status_code=400, detail="User is already inactive")

        # Admin cannot deactivate Super Admin
        if current_user["role_name"].lower() == "admin" and user["role_name"].lower() == "super admin":
            raise HTTPException(
                status_code=403,
                detail="Admin cannot deactivate Super Admin users",
            )

        await conn.execute(
            "UPDATE user_details SET is_active = FALSE, updated_at = $2 WHERE user_id = $1",
            user_id,
            datetime.utcnow(),
        )
        return {
            "success": True,
            "message": f"User {user['email_id']} marked as inactive",
        }
    finally:
        await release_db_connection(conn)

async def get_pending_invitations_service(
    current_user=Depends(require_role(["Super Admin", "Admin"])),
):
    """
    Get pending invitations with role_name and designation_name.
    """
    conn = await get_db_connection()
    try:
        result = await conn.fetch(
            """
            SELECT i.id,
                   i.email,
                   i.first_name,
                   i.last_name,
                   i.role_id,
                   r.role_name,
                   i.designation_id,
                   d.designation_name,
                   i.invited_by_user_id,
                   i.created_at,
                   i.expires_at,
                   i.accepted_at,
                   i.allow_permissions,
                   i.deny_permissions,
                   'pending' AS status
            FROM invitations i
            LEFT JOIN role_name r ON i.role_id = r.role_id
            LEFT JOIN designations d ON i.designation_id = d.designation_id
            WHERE i.accepted_at IS NULL
            ORDER BY i.created_at DESC
            """
        )
        invitations = []
        for row in result:
            r = dict(row)
            r["allow_permissions"] = _to_list(r.get("allow_permissions"))
            r["deny_permissions"] = _to_list(r.get("deny_permissions"))
            invitations.append(r)
        return {"invitations": invitations}
    finally:
        await release_db_connection(conn)

async def cancel_invitation_service(
    invitation_id,
    current_user=Depends(require_permission("cancel_invitation")),
):
    """
    Cancel/delete an invitation.
    """
    conn = await get_db_connection()
    try:
        result = await conn.execute(
            "DELETE FROM invitations WHERE id = $1",
            invitation_id,
        )
        if result == "DELETE 0":
            raise HTTPException(status_code=404, detail="Invitation not found")

        return {
            "success": True,
            "message": f"Invitation {invitation_id} cancelled successfully",
        }
    finally:
        await release_db_connection(conn)

async def get_total_users_service(current_user=Depends(get_current_user)):
    conn = await get_db_connection()
    try:
        total_users = await conn.fetchval("SELECT COUNT(*) FROM user_details")
        return {"total_users": total_users}
    finally:
        await release_db_connection(conn)


async def get_active_users_service(current_user=Depends(get_current_user)):
    conn = await get_db_connection()
    try:
        active_users = await conn.fetchval(
            "SELECT COUNT(*) FROM user_details WHERE is_active = TRUE"
        )
        return {"active_users": active_users}
    finally:
        await release_db_connection(conn)

async def get_pending_invitations_kpi_service(current_user=Depends(get_current_user)):
    conn = await get_db_connection()
    try:
        pending_count = await conn.fetchval(
            """
            SELECT COUNT(*)
            FROM invitations
            WHERE accepted_at IS NULL
            """
        )
        return {"pending_invitations": pending_count}
    finally:
        await release_db_connection(conn)