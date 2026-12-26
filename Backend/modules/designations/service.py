"""
Designation Service Module
Handles business logic for designation operations
"""
from fastapi import HTTPException
from core.database import get_db_connection, release_db_connection
from datetime import datetime


async def get_designations_service(current_user):
    """
    Get all designations.
    Matrix: all three roles can view designation list.
    """
    conn = await get_db_connection()
    try:
        designations = await conn.fetch("SELECT * FROM designations ORDER BY created_at DESC")
        return [dict(d) for d in designations]
    finally:
        await release_db_connection(conn)

async def create_designation_service(
    designation,
    current_user):
    conn = await get_db_connection()
    try:
        existing = await conn.fetchval(
            "SELECT designation_id FROM designations WHERE LOWER(designation_name) = LOWER($1)",
            designation.designation_name,
        )
        if existing:
            raise HTTPException(status_code=400, detail="Designation name already exists")

        created_at = updated_at = datetime.utcnow()

        await conn.execute(
            """
            INSERT INTO designations
            (designation_name, designation_description, department,
            is_active, created_at, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6)
            """,
            designation.designation_name,
            designation.designation_description,
            designation.department,
            designation.is_active,
            created_at,
            updated_at,
        )

        return {
            "success": True,
            "message": f"Designation '{designation.designation_name}' created successfully",
        }
    finally:
        await release_db_connection(conn)

async def update_designation_service(
    designations,
    current_user
):
    conn = await get_db_connection()
    try:
        existing = await conn.fetchrow(
            "SELECT designation_id FROM designations WHERE LOWER(designation_name) = LOWER($1)",
            designations.designation_name,
        )
        if existing and existing["designation_id"] != designations.designation_id:
            raise HTTPException(status_code=400, detail="Designation name already exists")

        updated_at = datetime.utcnow()

        result = await conn.execute(
            """
            UPDATE designations
            SET designation_name = $1,
                designation_description = $2,
                department = $3,
                is_active = $4,
                updated_at = $5
            WHERE designation_id = $6
            """,
            designations.designation_name,
            designations.designation_description,
            designations.department,
            designations.is_active,
            updated_at,
            designations.designation_id,
        )

        if result == "UPDATE 0":
            raise HTTPException(status_code=404, detail="Designation not found")

        return {"success": True, "message": "Designation updated successfully"}
    finally:
        await release_db_connection(conn)


async def delete_designation_service(
    input,
    current_user,
):
    """
    Delete designation with reassignment to default 'User' designation.
    """
    conn = await get_db_connection()
    try:
        async with conn.transaction():
            designation_to_delete = await conn.fetchrow(
                "SELECT designation_id, designation_name FROM designations WHERE designation_id = $1",
                input.designation_id,
            )
            if not designation_to_delete:
                raise HTTPException(status_code=404, detail="Designation not found")

            delete_designation_id = designation_to_delete["designation_id"]
            delete_designation_name = designation_to_delete["designation_name"]

            default_designation = await conn.fetchrow(
                "SELECT designation_id FROM designations WHERE designation_name = 'User'"
            )
            if not default_designation:
                raise HTTPException(status_code=500, detail="Default designation not found")

            default_designation_id = default_designation["designation_id"]

            await conn.execute(
                "UPDATE user_details SET designation_id = $1 WHERE designation_id = $2",
                default_designation_id,
                delete_designation_id,
            )

            await conn.execute(
                "DELETE FROM designations WHERE designation_id = $1",
                delete_designation_id,
            )

            return {
                "message": f"Designation '{delete_designation_name}' (id={delete_designation_id}) "
                "deleted and users reassigned to default 'User' designation",
                "reassigned_designation": "User",
            }
    finally:
        await release_db_connection(conn)