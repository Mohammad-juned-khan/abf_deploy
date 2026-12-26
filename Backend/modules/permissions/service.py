from fastapi import  Depends
from core.database import get_db_connection, release_db_connection
from fastapi import HTTPException
from core.security import (get_current_user,require_permission, _to_list,require_role, get_user_permissions, user_has_permission)


async def get_user_profile_service(current_user=Depends(get_current_user)):
    """
    Get current user profile, including:
      - base role_permissions
      - allow_permissions
      - deny_permissions
      - effective_permissions = (role ∪ allow) − deny
    """
    conn = await get_db_connection()
    try:
        profile = await conn.fetchrow(
            """
            SELECT 
                u.*,
                r.role_name,
                r.permissions AS role_permissions,
                d.designation_name
            FROM user_details u
            LEFT JOIN role_name r ON u.role_id = r.role_id
            LEFT JOIN designations d ON u.designation_id = d.designation_id
            WHERE u.user_id = $1
            """,
            current_user["user_id"],
        )
        if not profile:
            raise HTTPException(status_code=404, detail="User profile not found")

        profile_dict = dict(profile)

        if "user_id" in profile_dict:
            profile_dict["user_id"] = str(profile_dict["user_id"])
        if profile_dict.get("last_login"):
            profile_dict["last_login"] = profile_dict["last_login"].isoformat()
        if profile_dict.get("created_at"):
            profile_dict["created_at"] = profile_dict["created_at"].isoformat()
        if profile_dict.get("updated_at"):
            profile_dict["updated_at"] = profile_dict["updated_at"].isoformat()

        effective = await get_user_permissions(str(current_user["user_id"]))
        role_permissions = _to_list(profile_dict.get("role_permissions"))
        allow_permissions = _to_list(profile_dict.get("allow_permissions"))
        deny_permissions = _to_list(profile_dict.get("deny_permissions"))

        profile_dict["role_permissions"] = role_permissions
        profile_dict["allow_permissions"] = allow_permissions
        profile_dict["deny_permissions"] = deny_permissions
        profile_dict["effective_permissions"] = effective
        profile_dict["has_custom_permissions"] = len(allow_permissions) + len(deny_permissions) > 0

        # remove DB internal fields if you don't want to expose them raw
        # del profile_dict["password_hash"]  # already not fetched
        return profile_dict
    finally:
        await release_db_connection(conn)

async def update_own_profile_service(
    update_data,
    current_user=Depends(get_current_user),
):
    """
    Allow any logged-in user (including View Access) to edit own profile:
    - first_name
    - last_name
    - profile_image_url
    - phone_number
    """
    conn = await get_db_connection()
    try:
        update_fields = []
        update_values = []

        if update_data.first_name is not None:
            update_fields.append(f"first_name = ${len(update_values) + 1}")
            update_values.append(update_data.first_name)

        if update_data.last_name is not None:
            update_fields.append(f"last_name = ${len(update_values) + 1}")
            update_values.append(update_data.last_name)

        if update_data.profile_image_url is not None:
            update_fields.append(f"profile_image_url = ${len(update_values) + 1}")
            update_values.append(update_data.profile_image_url)

        if update_data.phone_number is not None:
            update_fields.append(f"phone_number = ${len(update_values) + 1}")
            update_values.append(str(update_data.phone_number))

        if not update_fields:
            raise HTTPException(status_code=400, detail="No fields provided to update")

        query = f"""
            UPDATE user_details
            SET {", ".join(update_fields)},
                updated_at = NOW()
            WHERE user_id = ${len(update_values) + 1}
            RETURNING user_id, first_name, last_name, profile_image_url, phone_number
        """

        updated_user = await conn.fetchrow(query, *update_values, current_user["user_id"])
        if not updated_user:
            raise HTTPException(status_code=404, detail="User not found")

        data = dict(updated_user)
        data["user_id"] = str(data["user_id"])
        return {"success": True, "message": "Profile updated successfully", "data": data}
    finally:
        await release_db_connection(conn)

async def get_all_permissions_service(current_user=Depends(require_permission("read_role"))):
    """
    Return all available permission keys for UI dropdowns.
    Expects a 'permissions' table with a 'permissions' column (e.g. 'read_user', 'invite_user', etc.).
    """
    conn = await get_db_connection()
    try:
        rows = await conn.fetch("SELECT permissions FROM permissions")
        return {"permissions": [row["permissions"] for row in rows]}
    finally:
        await release_db_connection(conn)

async def get_user_permissions_endpoint_service(
    user_id: str,
    current_user=Depends(require_permission("read_user")),
):
    perms = await get_user_permissions(user_id)
    return {
        "user_id": user_id,
        "permissions": list(perms),
    }

async def check_user_permission_service(
    permission_check,
    current_user=Depends(require_permission("read_user")),
):
    has_permission = await user_has_permission(permission_check.user_id, permission_check.permission)
    return {
        "user_id": permission_check.user_id,
        "permission": permission_check.permission,
        "has_permission": has_permission,
    }

async def get_my_permissions_service(current_user=Depends(get_current_user)):
    perms = await get_user_permissions(str(current_user["user_id"]))
    return {
        "user_id": str(current_user["user_id"]),
        "permissions": list(perms),
    }

async def get_all_unique_permissions_service(
    current_user=Depends(require_role(["Super Admin", "Admin"]))
):
    """
    Return a unified permission list from:
      - permissions table (role permissions)
      - user_specific_permission_master (user override permissions)
    Duplicates are removed and only unique permissions returned.
    """
    conn = await get_db_connection()
    try:
        # Fetch role permissions
        role_rows = await conn.fetch("SELECT permissions FROM permissions")
        role_permissions = [row["permissions"] for row in role_rows]

        # Fetch user-specific permissions
        user_rows = await conn.fetch("SELECT permission_key FROM user_specific_permission_master")
        user_permissions = [row["permission_key"] for row in user_rows]

        # Combine and remove duplicates
        all_permissions = sorted(list(set(role_permissions + user_permissions)))

        return {
            "total": len(all_permissions),
            "permissions": all_permissions
        }

    finally:
        await release_db_connection(conn)
