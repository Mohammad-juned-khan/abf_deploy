



from fastapi import HTTPException
from datetime import datetime, timedelta, timezone
from core.security import *
from core.database import *
from core.security import (_to_list)

from core.config import *




async def get_roles_service(current_user):
    """
    Get the three fixed roles in read-only mode:
    - Super Admin
    - Admin
    - View Access
    """
    conn = await get_db_connection()
    try:
        roles = await conn.fetch(
            """
            SELECT role_id, role_name, role_description, permissions, 
                   created_at, updated_at
            FROM role_name 
            WHERE role_id IN (1, 2, 3,4)
            ORDER BY role_id
            """
        )
        result = []
        for r in roles:
            d = dict(r)
            d["permissions"] = _to_list(d.get("permissions"))
            d["editable"] = False
            d["deletable"] = False
            result.append(d)
        return {
            "roles": result,
            "message": "Roles are fixed and read-only (no create/edit/delete).",
            "editable": False,
        }
    finally:
        await release_db_connection(conn)

async def get_role_details_service(
    role_id: int,
    current_user=Depends(require_permission("read_role")),
):
    if role_id not in [ROLE_SUPER_ADMIN, ROLE_ADMIN, ROLE_VIEW_ACCESS]:
        raise HTTPException(status_code=400, detail="Invalid role ID")

    conn = await get_db_connection()
    try:
        role = await conn.fetchrow(
            """
            SELECT role_id, role_name, role_description, permissions, 
                   created_at, updated_at
            FROM role_name 
            WHERE role_id = $1
            """,
            role_id,
        )

        if not role:
            raise HTTPException(status_code=404, detail="Role not found")

        role_dict = dict(role)
        role_dict["permissions"] = _to_list(role_dict.get("permissions"))
        role_dict["editable"] = False
        role_dict["deletable"] = False

        return role_dict
    finally:
        await release_db_connection(conn)
