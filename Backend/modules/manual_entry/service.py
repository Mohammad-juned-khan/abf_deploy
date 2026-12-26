
from fastapi import APIRouter, Depends
from core.security import *
from core.database import *
from .models import *
from .validators import *
from .service import *


########################master data endpoints########################
async def get_shifts_service():
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch("SELECT * FROM shift_master ORDER BY id ;")
        return [dict(r) for r in rows]


async def get_all_sections_service():
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch("SELECT * FROM section_master ORDER BY section_id ;")
        return [dict(r) for r in rows]
    
async def get_all_headwalls_service():
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch("SELECT * FROM headwall_master ORDER BY id;")
        return [dict(r) for r in rows]
    
async def get_corbel_side_master_service():
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch("SELECT * FROM corbel_side_master ORDER BY id ;")
        return [dict(r) for r in rows]
###################################section maintenance endpoints########################
async def get_all_section_maintenance_service(current_user=Depends(require_permission("view_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(
            "SELECT id, TO_CHAR(date, 'DD-MM-YYYY') AS date, shift, section, comment "
            "FROM section_maintenance ORDER BY id DESC;"
        )
        return {"data": [dict(r) for r in rows]}

async def create_section_maintenance_service(data, current_user=Depends(require_permission("create_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():
            await validate_shift(conn, data.shift)

            inserted_rows = []
            query = """
                INSERT INTO section_maintenance (date, shift, section, comment)
                VALUES ($1, $2, $3, $4)
                RETURNING id, date::date AS date, shift, section, comment;
            """

            for sec in data.sections:
                await validate_section(conn, sec)
                record = await conn.fetchrow(query, data.date, data.shift, sec, data.comment)
                inserted_rows.append(dict(record))

            return {
                "message": "Section maintenance saved successfully",
                "rows_inserted": len(inserted_rows),
                "data": inserted_rows
            }

async def update_section_maintenance_service(record_id, data,current_user=Depends(require_permission("edit_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            if data.shift:
                await validate_shift(conn, data.shift)
            if data.section:
                await validate_section(conn, data.section)

            query = """
                UPDATE section_maintenance
                SET
                    date = COALESCE($1, date),
                    shift = COALESCE($2, shift),
                    section = COALESCE($3, section),
                    comment = COALESCE($4, comment)
                WHERE id = $5
                RETURNING id, date::date AS date, shift, section, comment;
            """

            updated = await conn.fetchrow(
                query, data.date, data.shift, data.section, data.comment, record_id
            )

            if not updated:
                raise HTTPException(status_code=404, detail="Record not found")

            return {"message": "Updated successfully", "data": dict(updated)}

async def delete_by_date_shift_service(data, current_user=Depends(require_permission("delete_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            await validate_shift(conn, data.shift)

            query = """
                DELETE FROM section_maintenance
                WHERE date::date = $1 AND shift = $2
                RETURNING id;
            """

            deleted = await conn.fetch(query, data.date, data.shift)

            return {
                "message": "Section maintenance deleted successfully",
                "deleted_count": len(deleted),
                "deleted_ids": [row["id"] for row in deleted]
            }

###############er cleaming endpoints########################


async def get_all_er_cleaning_service(current_user=Depends(require_permission("view_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(
            "SELECT id,  TO_CHAR(date, 'DD-MM-YYYY') AS date, shift, section, comment "
            "FROM er_cleaning ORDER BY id DESC;"
        )
        return {"data": [dict(r) for r in rows]}

async def create_er_cleaning_service(data, current_user=Depends(require_permission("create_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            await validate_shift(conn, data.shift)

            inserted = []
            query = """
                INSERT INTO er_cleaning (date, shift, section, comment)
                VALUES ($1, $2, $3, $4)
                RETURNING id, date::date AS date, shift, section, comment;
            """

            for sec in data.sections:
                await validate_section(conn, sec)
                new_row = await conn.fetchrow(query, data.date, data.shift, sec, data.comment)
                inserted.append(dict(new_row))

            return {"message": "Saved successfully", "inserted": inserted}


async def update_er_cleaning_service(cleaning_id: int, data, current_user=Depends(require_permission("edit_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            existing = await conn.fetchrow(
                "SELECT * FROM er_cleaning WHERE id = $1", cleaning_id
            )
            if not existing:
                raise HTTPException(status_code=404, detail="Record not found")

            if data.shift:
                await validate_shift(conn, data.shift)

            updated_rows = []

            # Update for multiple sections
            if len(data.section) > 1:
                await conn.execute("DELETE FROM er_cleaning WHERE id = $1", cleaning_id)

                for sec in data.section:
                    await validate_section(conn, sec)
                    query = """
                        INSERT INTO er_cleaning (date, shift, section, comment)
                        VALUES ($1, $2, $3, $4)
                        RETURNING id, date::date AS date, shift, section, comment;
                    """
                    new_row = await conn.fetchrow(
                        query,
                        data.date,
                        data.shift if data.shift else existing["shift"],
                        sec,
                        data.comment if data.comment else existing["comment"]
                    )
                    updated_rows.append(dict(new_row))

            else:
                # Update single row
                sec = data.section[0]
                await validate_section(conn, sec)

                query = """
                    UPDATE er_cleaning
                    SET
                        date = COALESCE($1, date),
                        shift = COALESCE($2, shift),
                        section = COALESCE($3, section),
                        comment = COALESCE($4, comment)
                    WHERE id = $5
                    RETURNING id, date::date AS date, shift, section, comment;
                """

                updated = await conn.fetchrow(
                    query, data.date, data.shift, sec, data.comment, cleaning_id
                )
                updated_rows.append(dict(updated))

            return {
                "message": "Record updated successfully",
                "updated_count": len(updated_rows),
                "data": updated_rows
            }


async def delete_er_cleaning_by_date_shift_service(data, current_user=Depends(require_permission("delete_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            await validate_shift(conn, data.shift)

            query = """
                DELETE FROM er_cleaning
                WHERE date::date = $1 AND shift = $2
                RETURNING id, date::date AS date, shift, section, comment;
            """

            deleted = await conn.fetch(query, data.date, data.shift)

            return {
                "deleted_count": len(deleted),
                "deleted_rows": [dict(r) for r in deleted]
            }
     
#########################top block replacement endpoints########################

async def get_all_top_blocks_service( current_user=Depends(require_permission("view_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(
             """SELECT 
                id,
                TO_CHAR(date, 'DD-MM-YYYY') AS date,
                shift,
                section,
                fluewall_no,
                comment
            FROM top_block_replacement
            ORDER BY id DESC;"""
        )
        return {"data": [dict(r) for r in rows]}


async def create_top_block_service(data, current_user=Depends(require_permission("create_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            await validate_shift(conn, data.shift)

            inserted_rows = []

            sql = """
                INSERT INTO top_block_replacement 
                (date, shift, section, fluewall_no, comment)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING id, date, shift, section, fluewall_no, comment;
            """

            for sec in data.sections:
                await validate_section(conn, sec)
                row = await conn.fetchrow(
                    sql,
                    data.date,
                    data.shift,
                    sec,
                    data.fluewall_no,
                    data.comment
                )
                inserted_rows.append(dict(row))

            return {
                "message": "Top block entries created successfully",
                "rows_inserted": len(inserted_rows),
                "data": inserted_rows
            }


async def update_top_block_service(record_id: int, data,   current_user=Depends(require_permission("edit_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            existing = await conn.fetchrow(
                "SELECT * FROM top_block_replacement WHERE id = $1", record_id
            )
            if not existing:
                raise HTTPException(status_code=404, detail="Record not found")

            if data.shift:
                await validate_shift(conn, data.shift)

            updated_rows = []

            # MULTIPLE SECTION UPDATE
            if data.sections and len(data.sections) > 1:

                await conn.execute(
                    "DELETE FROM top_block_replacement WHERE id = $1", record_id
                )

                sql = """
                    INSERT INTO top_block_replacement 
                    (date, shift, section, fluewall_no, comment)
                    VALUES ($1, $2, $3, $4, $5)
                    RETURNING id, date, shift, section, fluewall_no, comment;
                """

                for sec in data.sections:
                    await validate_section(conn, sec)

                    row = await conn.fetchrow(
                        sql,
                        data.date or existing["date"],
                        data.shift or existing["shift"],
                        sec,
                        data.fluewall_no or existing["fluewall_no"],
                        data.comment or existing["comment"]
                    )

                    updated_rows.append(dict(row))

            else:
                sec = data.sections[0] if (data.sections and len(data.sections) == 1) else None

                if sec:
                    await validate_section(conn, sec)

                sql = """
                    UPDATE top_block_replacement
                    SET
                        date = COALESCE($1, date),
                        shift = COALESCE($2, shift),
                        section = COALESCE($3, section),        
                        fluewall_no = COALESCE($4, fluewall_no),
                        comment = COALESCE($5, comment)
                    WHERE id = $6
                    RETURNING id, date, shift, section, fluewall_no, comment;
                """

                row = await conn.fetchrow(
                    sql,
                    data.date,
                    data.shift,
                    sec,
                    data.fluewall_no,
                    data.comment,
                    record_id
                )
                updated_rows.append(dict(row))

            return {
                "message": "Top block updated successfully",
                "updated_count": len(updated_rows),
                "data": updated_rows
            }
        

async def delete_top_block_by_date_shift_service(data, current_user=Depends(require_permission("delete_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            await validate_shift(conn, data.shift)

            rows = await conn.fetch(
                """
                DELETE FROM top_block_replacement
                WHERE date = $1 AND shift = $2
                RETURNING id;
                """,
                data.date,
                data.shift
            )

            return {
                "message": "Top block records deleted successfully",
                "deleted_count": len(rows),
                "deleted_ids": [r["id"] for r in rows]
            }


###########################headwall casting endpoints########################


async def get_all_headwall_casting_service(current_user=Depends(require_permission("view_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(
            "SELECT id,  TO_CHAR(date, 'DD-MM-YYYY') AS date, shift, headwall_no, block_no, comment "
            "FROM headwall_casting ORDER BY id DESC;"
        )
        return {"data": [dict(r) for r in rows]}


async def create_headwall_casting_service(data, current_user=Depends(require_permission("create_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():
            await validate_shift(conn, data.shift)
            await validate_headwall_no(conn, data.headwall_no)  # ✅ validate against master

            query = """
                INSERT INTO headwall_casting (date, shift, headwall_no,block_no, comment)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING id, date, shift, headwall_no, block_no, comment;
            """
            row = await conn.fetchrow(query, data.date, data.shift, data.headwall_no, data.block_no, data.comment)
            return {"message": "Headwall casting saved successfully", "data": dict(row)}


async def update_headwall_casting_service(record_id: int, data, current_user=Depends(require_permission("edit_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            # Validate shift if provided
            if data.shift:
                await validate_shift(conn, data.shift)

            # Validate headwall_no if provided
            if data.headwall_no:
                await validate_headwall_no(conn, data.headwall_no)

            query = """
                UPDATE headwall_casting
                SET
                    date = COALESCE($1, date),
                    shift = COALESCE($2, shift),
                    headwall_no = COALESCE($3, headwall_no),
                    block_no = COALESCE($4, block_no),
                    comment = COALESCE($5, comment)
                WHERE id = $6
                RETURNING id, date, shift, headwall_no, block_no, comment;
            """
            row = await conn.fetchrow(
                query, data.date, data.shift, data.headwall_no, data.block_no, data.comment, record_id
            )

            if not row:
                raise HTTPException(status_code=404, detail="Record not found")

            return {"message": "Updated successfully", "data": dict(row)}


async def delete_headwall_casting_service(data, current_user=Depends(require_permission("delete_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():
            await validate_shift(conn, data.shift)

            rows = await conn.fetch(
                "DELETE FROM headwall_casting WHERE date = $1 AND shift = $2 RETURNING id;",
                data.date, data.shift
            )

            return {
                 "message": "headwall casting records deleted successfully",
                "deleted_count": len(rows),
                "deleted_ids": [r["id"] for r in rows]
            }


########################bottom slab replacement endpoints########################

async def get_all_bottom_slab_service(  current_user=Depends(require_permission("view_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(
             """
            SELECT id,  TO_CHAR(date, 'DD-MM-YYYY') AS date, shift, section, pit_fluewall, comment
            FROM bottom_slab_replacement
            ORDER BY id DESC;
            """
        )
        return {"data": [dict(r) for r in rows]}
async def create_bottom_slab_service(data, current_user=Depends(require_permission("create_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():
            await validate_shift(conn, data.shift)
              # assuming pit_fluewall is a section

            inserted_rows = []
            query = """
                INSERT INTO bottom_slab_replacement
                (date, shift, section, pit_fluewall, comment)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING id, date, shift, section, pit_fluewall, comment;
            """

            for sec in data.sections:
                await validate_section(conn, sec)  # validate each section individually
                row = await conn.fetchrow(
                    query,
                    data.date,
                    data.shift,
                    sec,  # ✅ use single integer here
                    data.pit_fluewall,
                    data.comment
                )
                inserted_rows.append(dict(row))

            return {
                "message": "Bottom slab replacement entries created successfully",
                "rows_inserted": len(inserted_rows),
                "data": inserted_rows
            }
        
async def update_bottom_slab_service(record_id: int, data, current_user=Depends(require_permission("edit_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():
            existing = await conn.fetchrow(
                "SELECT * FROM bottom_slab_replacement WHERE id = $1", record_id
            )
            if not existing:
                raise HTTPException(status_code=404, detail="Record not found")

            if data.shift:
                await validate_shift(conn, data.shift)
            # Skip pit_fluewall validation
            if data.sections:
                for sec in data.sections:
                    await validate_section(conn, sec)

            updated_rows = []

            # Multiple section update
            if data.sections and len(data.sections) > 1:
                # Delete the old record first
                await conn.execute("DELETE FROM bottom_slab_replacement WHERE id = $1", record_id)
                insert_query = """
                    INSERT INTO bottom_slab_replacement
                    (date, shift, section, pit_fluewall, comment)
                    VALUES ($1, $2, $3, $4, $5)
                    RETURNING id, date, shift, section, pit_fluewall, comment;
                """
                for sec in data.sections:
                    row = await conn.fetchrow(
                        insert_query,
                        data.date or existing["date"],
                        data.shift or existing["shift"],
                        sec,
                        data.pit_fluewall or existing["pit_fluewall"],
                        data.comment or existing["comment"]
                    )
                    updated_rows.append(dict(row))
            else:
                sec = data.sections[0] if data.sections else existing["section"]
                update_query = """
                    UPDATE bottom_slab_replacement
                    SET
                        date = COALESCE($1, date),
                        shift = COALESCE($2, shift),
                        section = COALESCE($3, section),
                        pit_fluewall = COALESCE($4, pit_fluewall),
                        comment = COALESCE($5, comment)
                    WHERE id = $6
                    RETURNING id, date, shift, section, pit_fluewall, comment;
                """
                row = await conn.fetchrow(
                    update_query,
                    data.date,
                    data.shift,
                    sec,
                    data.pit_fluewall,
                    data.comment,
                    record_id
                )
                updated_rows.append(dict(row))

            return {
                "message": "Bottom slab replacement updated successfully",
                "updated_count": len(updated_rows),
                "data": updated_rows
            }
        
async def delete_bottom_slab_service(data, current_user=Depends(require_permission("delete_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():
            await validate_shift(conn, data.shift)
            # Skip pit_fluewall validation
            rows = await conn.fetch(
                "DELETE FROM bottom_slab_replacement WHERE date = $1 AND shift = $2 RETURNING id;",
                data.date,
                data.shift
            )
            return {
                "message": "Bottom slab replacement deleted successfully",
                "deleted_count": len(rows),
                "deleted_ids": [r["id"] for r in rows]
            }

##################################corbel u plate casting endpoints########################

async def get_all_corbel_u_plate_service(current_user=Depends(require_permission("view_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(
            """
            SELECT id, TO_CHAR(date, 'DD-MM-YYYY') AS date , shift, section_no, side, comment
            FROM corbel_u_plate_casting
            ORDER BY id DESC;
            """
        )
        return {"data": [dict(r) for r in rows]}
    


async def create_corbel_u_plate_service(data, current_user=Depends(require_permission("create_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():
            await validate_shift(conn, data.shift)

            inserted_rows = []
            query = """
                INSERT INTO corbel_u_plate_casting
                (date, shift, section_no, side, comment)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING id, date, shift, section_no, side, comment;
            """
            for sec in data.section_no:
                await validate_section(conn, sec)
                row = await conn.fetchrow(
                    query,
                    data.date,
                    data.shift,
                    sec,
                    data.side,
                    data.comment
                )
                inserted_rows.append(dict(row))

            return {
                "message": "Corbel U plate casting entries created successfully",
                "rows_inserted": len(inserted_rows),
                "data": inserted_rows
            }
        
async def update_corbel_u_plate_service(record_id: int, data, current_user=Depends(require_permission("edit_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():
            existing = await conn.fetchrow(
                "SELECT * FROM corbel_u_plate_casting WHERE id = $1", record_id
            )
            if not existing:
                raise HTTPException(status_code=404, detail="Record not found")

            if data.shift:
                await validate_shift(conn, data.shift)
            if data.section_no:
                for sec in data.section_no:
                    await validate_section(conn, sec)

            updated_rows = []

            if data.section_no and len(data.section_no) > 1:
                # Delete old record
                await conn.execute(
                    "DELETE FROM corbel_u_plate_casting WHERE id = $1", record_id
                )
                insert_query = """
                    INSERT INTO corbel_u_plate_casting
                    (date, shift, section_no, side, comment)
                    VALUES ($1, $2, $3, $4, $5)
                    RETURNING id, date, shift, section_no, side, comment;
                """
                for sec in data.section_no:
                    row = await conn.fetchrow(
                        insert_query,
                        data.date or existing["date"],
                        data.shift or existing["shift"],
                        sec,
                        data.side or existing["side"],
                        data.comment or existing["comment"]
                    )
                    updated_rows.append(dict(row))
            else:
                sec = data.section_no[0] if data.section_no else existing["section_no"]
                update_query = """
                    UPDATE corbel_u_plate_casting
                    SET
                        date = COALESCE($1, date),
                        shift = COALESCE($2, shift),
                        section_no = COALESCE($3, section_no),
                        side = COALESCE($4, side),
                        comment = COALESCE($5, comment)
                    WHERE id = $6
                    RETURNING id, date, shift, section_no, side, comment;
                """
                row = await conn.fetchrow(
                    update_query,
                    data.date,
                    data.shift,
                    sec,
                    data.side,
                    data.comment,
                    record_id
                )
                updated_rows.append(dict(row))

            return {
                "message": "Corbel U plate casting updated successfully",
                "updated_count": len(updated_rows),
                "data": updated_rows
            }


async def delete_corbel_u_plate_service(data, current_user=Depends(require_permission("delete_manual_record"))):
    pool = await get_pool()

    async with pool.acquire() as conn:
        async with conn.transaction():
            await validate_shift(conn, data.shift)
            rows = await conn.fetch(
                """
                DELETE FROM corbel_u_plate_casting
                WHERE date = $1 AND shift = $2
                RETURNING id;
                """,
                data.date,
                data.shift
            )
            return {
                "message": "Corbel U plate casting records deleted successfully",
                "deleted_count": len(rows),
                "deleted_ids": [r["id"] for r in rows]
            }



##################cast iron ring replacement endpoints########################
async def get_all_cast_iron_ring_service(  current_user=Depends(require_permission("view_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT id,  TO_CHAR(date, 'DD-MM-YYYY') AS date, shift, section_no, fluewall_no, top_block_no, replacement_count, comment
            FROM cast_iron_ring_replacement
            ORDER BY id DESC;
        """)
        return {"data": [dict(r) for r in rows]}
    


async def create_cast_iron_ring_service(data, current_user=Depends(require_permission("create_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            await validate_shift(conn, data.shift)

            inserted_rows = []
            sql = """
                INSERT INTO cast_iron_ring_replacement
                (date, shift, section_no, fluewall_no, top_block_no, replacement_count, comment)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                RETURNING id, date, shift, section_no, fluewall_no, top_block_no, replacement_count, comment;
            """

            for sec in data.section_no:
                await validate_section(conn, sec)

                row = await conn.fetchrow(
                    sql, data.date, data.shift, sec,
                    data.fluewall_no, data.top_block_no, data.replacement_count, data.comment
                )

                inserted_rows.append(dict(row))

            return {
                "message": "Cast iron ring replacement created successfully",
                "rows_inserted": len(inserted_rows),
                "data": inserted_rows
            }
        
async def update_cast_iron_ring_service(record_id: int, data, current_user=Depends(require_permission("edit_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            existing = await conn.fetchrow(
                "SELECT * FROM cast_iron_ring_replacement WHERE id = $1", record_id
            )
            if not existing:
                raise HTTPException(status_code=404, detail="Record not found")

            if data.shift:
                await validate_shift(conn, data.shift)

            if data.section_no:
                for sec in data.section_no:
                    await validate_section(conn, sec)

            updated_rows = []

            # MULTIPLE SECTION UPDATE
            if data.section_no and len(data.section_no) > 1:

                await conn.execute(
                    "DELETE FROM cast_iron_ring_replacement WHERE id = $1", record_id
                )

                sql = """
                    INSERT INTO cast_iron_ring_replacement
                    (date, shift, section_no, fluewall_no, top_block_no, comment)
                    VALUES ($1, $2, $3, $4, $5, $6)
                    RETURNING id, date, shift, section_no, fluewall_no, top_block_no, comment;
                """

                for sec in data.section_no:
                    row = await conn.fetchrow(
                        sql,
                        data.date or existing["date"],
                        data.shift or existing["shift"],
                        sec,
                        data.fluewall_no or existing["fluewall_no"],
                        data.top_block_no or existing["top_block_no"],
                        data.comment or existing["comment"]
                    )
                    updated_rows.append(dict(row))

            else:
                sec = data.section_no[0] if data.section_no else existing["section_no"]

                sql = """
                    UPDATE cast_iron_ring_replacement
                    SET
                        date = COALESCE($1, date),
                        shift = COALESCE($2, shift),
                        section_no = COALESCE($3, section_no),
                        fluewall_no = COALESCE($4, fluewall_no),
                        top_block_no = COALESCE($5, top_block_no),
                        replacement_count = COALESCE($6, replacement_count),
                        comment = COALESCE($7, comment)
                    WHERE id = $8
                    RETURNING id, date, shift, section_no, fluewall_no, top_block_no, replacement_count, comment;
                """

                row = await conn.fetchrow(
                    sql,
                    data.date,
                    data.shift,
                    sec,
                    data.fluewall_no,
                    data.top_block_no,
                    data.replacement_count,
                    data.comment,
                    record_id
                )
                updated_rows.append(dict(row))

            return {
                "message": "Cast iron ring replacement updated successfully",
                "updated_count": len(updated_rows),
                "data": updated_rows
            }
async def delete_cast_iron_ring_service(data, current_user=Depends(require_permission("delete_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            await validate_shift(conn, data.shift)

            rows = await conn.fetch(
                """
                DELETE FROM cast_iron_ring_replacement
                WHERE date = $1 AND shift = $2
                RETURNING id;
                """,
                data.date,
                data.shift
            )

            return {
                "message": "Cast iron ring replacement deleted successfully",
                "deleted_count": len(rows),
                "deleted_ids": [r["id"] for r in rows]
            }

async def get_all_peep_hole_cover_service(  current_user=Depends(require_permission("view_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT id, TO_CHAR(date, 'DD-MM-YYYY') AS date, shift, section_no, replacement_count, comment
            FROM peep_hole_cover_replacement
            ORDER BY id DESC;
        """)
        return {"data": [dict(r) for r in rows]}
    
async def create_peep_hole_cover_service(data, current_user=Depends(require_permission("create_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            await validate_shift(conn, data.shift)

            inserted_rows = []

            sql = """
                INSERT INTO peep_hole_cover_replacement
                (date, shift, section_no, replacement_count, comment)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING id, date, shift, section_no, replacement_count, comment;
            """

            for sec in data.section_no:
                await validate_section(conn, sec)

                row = await conn.fetchrow(
                    sql,
                    data.date,
                    data.shift,
                    sec,
                    data.replacement_count,
                    data.comment
                )
                inserted_rows.append(dict(row))

            return {
                "message": "Peep hole cover replacement saved successfully",
                "rows_inserted": len(inserted_rows),
                "data": inserted_rows
            }
        
async def update_peep_hole_cover_service(record_id, data, current_user=Depends(require_permission("edit_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            existing = await conn.fetchrow(
                "SELECT * FROM peep_hole_cover_replacement WHERE id = $1",
                record_id
            )
            if not existing:
                raise HTTPException(status_code=404, detail="Record not found")

            if data.shift:
                await validate_shift(conn, data.shift)

            if data.section_no:
                for sec in data.section_no:
                    await validate_section(conn, sec)

            updated_rows = []

            # MULTIPLE SECTION UPDATE
            if data.section_no and len(data.section_no) > 1:

                await conn.execute(
                    "DELETE FROM peep_hole_cover_replacement WHERE id = $1",
                    record_id
                )

                sql = """
                    INSERT INTO peep_hole_cover_replacement
                    (date, shift, section_no, replacement_count, comment)
                    VALUES ($1, $2, $3, $4, $5)
                    RETURNING id, date, shift, section_no, replacement_count, comment;
                """

                for sec in data.section_no:
                    row = await conn.fetchrow(
                        sql,
                        data.date or existing["date"],
                        data.shift or existing["shift"],
                        sec,
                        data.replacement_count or existing["replacement_count"],
                        data.comment or existing["comment"]
                    )
                    updated_rows.append(dict(row))

            else:
                sec = data.section_no[0] if data.section_no else existing["section_no"]

                sql = """
                    UPDATE peep_hole_cover_replacement
                    SET
                        date = COALESCE($1, date),
                        shift = COALESCE($2, shift),
                        section_no = COALESCE($3, section_no),
                        replacement_count = COALESCE($4, replacement_count),
                        comment = COALESCE($5, comment)
                    WHERE id = $6
                    RETURNING id, date, shift, section_no, replacement_count, comment;
                """

                row = await conn.fetchrow(
                    sql,
                    data.date,
                    data.shift,
                    sec,
                    data.replacement_count,
                    data.comment,
                    record_id
                )
                updated_rows.append(dict(row))

            return {
                "message": "Peep hole cover replacement updated successfully",
                "updated_count": len(updated_rows),
                "data": updated_rows
            }
        
async def delete_peep_hole_cover_service(data, current_user=Depends(require_permission("delete_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            await validate_shift(conn, data.shift)

            rows = await conn.fetch(
                """
                DELETE FROM peep_hole_cover_replacement
                WHERE date = $1 AND shift = $2
                RETURNING id;
                """,
                data.date,
                data.shift
            )

            return {
                "message": "Peep hole cover replacement records deleted successfully",
                "deleted_count": len(rows),
                "deleted_ids": [r["id"] for r in rows]
            }

async def get_stand_sheet_service(current_user=Depends(require_permission("view_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        result = await conn.fetch("SELECT id , TO_CHAR(date, 'DD-MM-YYYY') AS date, shift, tc_stand,  tpr_stand, zbr_stand, comment FROM stand_sheet ORDER BY id DESC;")
        return {"data": [dict(r) for r in result]}

async def create_stand_sheet_service(data, current_user=Depends(require_permission("create_manual_record"))):
    pool = await get_pool()
    try:
        async with pool.acquire() as conn:
            await validate_shift(conn, data.shift)

            query = """
                INSERT INTO stand_sheet (date, shift, tc_stand,  tpr_stand, zbr_stand, comment)
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING *;
            """

            result = await conn.fetchrow(
                query,
                data.date,
                data.shift,
                data.tc_stand,
                data.tpr_stand,
                data.zbr_stand,
                data.comment,
            )

            return {"message": "Data inserted successfully", "data": dict(result)}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

async def update_stand_sheet_service(id, data,   current_user=Depends(require_permission("edit_manual_record"))):
    pool = await get_pool()
    try:
        async with pool.acquire() as conn:

            # Validate shift if provided
            if data.shift is not None:
                await validate_shift(conn, data.shift)

            query = """
                UPDATE stand_sheet SET
                    date = COALESCE($1, date),
                    shift = COALESCE($2, shift),
                    tc_stand = COALESCE($3, tc_stand),
                    tpr_stand = COALESCE($4, tpr_stand),
                    zbr_stand = COALESCE($5, zbr_stand),
                    comment = COALESCE($6, comment)
                WHERE id = $7
                RETURNING *;
            """

            result = await conn.fetchrow(
                query,
                data.date,
                data.shift,
                data.tc_stand,
                data.tpr_stand,
                data.zbr_stand,
                data.comment,
                id,
            )

            if not result:
                raise HTTPException(status_code=404, detail="Record not found")

            return {"message": "Data updated successfully", "data": dict(result)}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
async def delete_stand_sheet_service(data, current_user=Depends(require_permission("delete_manual_record"))):
    pool = await get_pool()
    try:
        async with pool.acquire() as conn:
            await validate_shift(conn, data.shift)

            query = """
                DELETE FROM stand_sheet
                WHERE date = $1 AND shift = $2
                RETURNING *;
            """

            result = await conn.fetchrow(query, data.date, data.shift)

            if not result:
                raise HTTPException(status_code=404, detail="Record not found")

            return {"message": "Data deleted successfully"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


async def get_all_burner_casting_service(current_user=Depends(require_permission("view_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(
            "SELECT id, TO_CHAR(date, 'DD-MM-YYYY') AS date, shift, section_no, burner_casting_count, comment "
            "FROM burner_casting ORDER BY id DESC;"
        )
        return {"data": [dict(r) for r in rows]}
    

async def create_burner_casting_service(data, current_user=Depends(require_permission("create_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():
            await validate_shift(conn, data.shift)

            inserted_rows = []
            query = """
                INSERT INTO burner_casting (date, shift, section_no, burner_casting_count, comment)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING id, date::date AS date, shift, section_no, burner_casting_count, comment;
            """

            for sec in data.sections:
                await validate_section(conn, sec)
                record = await conn.fetchrow(query, data.date, data.shift, sec, data.burner_casting_count, data.comment)
                inserted_rows.append(dict(record))

            return {
                "message": "Burner casting saved successfully",
                "rows_inserted": len(inserted_rows),
                "data": inserted_rows
            }
        
async def update_burner_casting_service(record_id, data, current_user=Depends(require_permission("edit_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            # Validate shift
            if data.shift:
                await validate_shift(conn, data.shift)

            # Validate each section
            section_value = None
            if data.sections:
                for sec in data.sections:
                    await validate_section(conn, sec)

                # Use the first value for updating the row
                section_value = data.sections[0]

            query = """
                UPDATE burner_casting
                SET
                    date = COALESCE($1, date),
                    shift = COALESCE($2, shift),
                    section_no = COALESCE($3, section_no),
                    burner_casting_count = COALESCE($4, burner_casting_count),
                    comment = COALESCE($5, comment)
                WHERE id = $6
                RETURNING id, date::date AS date, shift, section_no, burner_casting_count, comment;
            """

            updated = await conn.fetchrow(
                query,
                data.date,
                data.shift,
                section_value,  
                data.burner_casting_count,  # <-- MUST BE AN INTEGER
                data.comment,
                record_id
            )

            if not updated:
                raise HTTPException(status_code=404, detail="Record not found")

            return {"message": "Updated successfully", "data": dict(updated)}


async def delete_burner_casting_by_date_shift_service(data, current_user=Depends(require_permission("delete_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            await validate_shift(conn, data.shift)

            query = """
                DELETE FROM burner_casting
                WHERE date::date = $1 AND shift = $2
                RETURNING id;
            """

            deleted = await conn.fetch(query, data.date, data.shift)

            return {
                "message": "Burner casting deleted successfully",
                "deleted_count": len(deleted),
                "deleted_ids": [row["id"] for row in deleted]
            }


async def get_all_folding_damper_repair_service( current_user=Depends(require_permission("view_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(
             "SELECT id, TO_CHAR(date, 'DD-MM-YYYY') AS date, shift, section_no, comment "
            "FROM folding_damper_repair ORDER BY id DESC;"
        )
        return {"data": [dict(r) for r in rows]}
    
async def create_folding_damper_repair_service(data, current_user=Depends(require_permission("create_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            await validate_shift(conn, data.shift)

            inserted_rows = []
            query = """
                INSERT INTO folding_damper_repair (date, shift, section_no, comment)
                VALUES ($1, $2, $3, $4)
                RETURNING id, date::date AS date, shift, section_no, comment;
            """

            for section in data.sections:
                record = await conn.fetchrow(
                    query, data.date, data.shift, section, data.comment
                )
                inserted_rows.append(dict(record))

            return {
                "message": "Folding damper repair saved successfully",
                "rows_inserted": len(inserted_rows),
                "data": inserted_rows
            }
async def update_folding_damper_repair_service(record_id, data, current_user=Depends(require_permission("edit_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            if data.shift:
                await validate_shift(conn, data.shift)

            section_value = None
            if data.sections:
                section_value = data.sections[0]

            query = """
                UPDATE folding_damper_repair
                SET
                    date = COALESCE($1, date),
                    shift = COALESCE($2, shift),
                    section_no = COALESCE($3, section_no),
                    comment = COALESCE($4, comment)
                WHERE id = $5
                RETURNING id, date::date AS date, shift, section_no, comment;
            """

            updated = await conn.fetchrow(
                query,
                data.date,
                data.shift,
                section_value,
                data.comment,
                record_id
            )

            if not updated:
                raise HTTPException(status_code=404, detail="Record not found")

            return {"message": "Updated successfully", "data": dict(updated)}
        

async def delete_folding_damper_repair_service(data, current_user=Depends(require_permission("delete_manual_record"))):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            await validate_shift(conn, data.shift)

            query = """
                DELETE FROM folding_damper_repair
                WHERE date::date = $1 AND shift = $2
                RETURNING id;
            """

            deleted = await conn.fetch(query, data.date, data.shift)

            return {
                "message": "Folding damper repair deleted successfully",
                "deleted_count": len(deleted),
                "deleted_ids": [row["id"] for row in deleted]
            }


async def get_fluewall_replacement_history_service(
    current_user=Depends(require_permission("view_manual_record"))
):
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT
                id,
                TO_CHAR(time_stamp,'DD-MM-YYYY') AS time_stamp,
                section_no,
                fluewall_no,
                generation_no,
                TO_CHAR(previous_replacement_date, 'DD-MM-YYYY') AS previous_replacement_date,
                comment
            FROM fluewall_replacement_history
            ORDER BY id DESC;
        """)
        return {"data": [dict(r) for r in rows]}

async def create_fluewall_replacement_history_service(
    data,
    current_user=Depends(require_permission("create_manual_record"))
):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            inserted_rows = []
            query = """
                INSERT INTO fluewall_replacement_history
                (section_no, fluewall_no, generation_no, previous_replacement_date, comment)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING
                    id,
                    section_no,
                    fluewall_no,
                    generation_no,
                    previous_replacement_date,
                    comment;
            """

            
            record = await conn.fetchrow(
                    query,
                    data.section_no,
                    data.fluewall_no,
                    data.generation_no,
                    data.previous_replacement_date,
                    data.comment
                )

            return {
                "message": "Fluewall replacement history saved successfully",
                "rows_inserted": len(inserted_rows),
                "data": inserted_rows
            }


async def update_fluewall_replacement_history_service(
    record_id,
    data,
    current_user=Depends(require_permission("edit_manual_record"))
):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            query = """
                UPDATE fluewall_replacement_history
                SET
                    section_no = COALESCE($1, section_no),
                    fluewall_no = COALESCE($2, fluewall_no),
                    generation_no = COALESCE($3, generation_no),
                    previous_replacement_date = COALESCE($4, previous_replacement_date),
                    comment = COALESCE($5, comment)
                WHERE id = $6
                RETURNING
                    id,
                    section_no,
                    fluewall_no,
                    generation_no,
                    previous_replacement_date,
                    comment;
            """

            updated = await conn.fetchrow(
                query,
                data.section_no,
                data.fluewall_no,
                data.generation_no,
                data.previous_replacement_date,
                data.comment,
                record_id
            )

            if not updated:
                raise HTTPException(status_code=404, detail="Record not found")

            return {"message": "Updated successfully", "data": dict(updated)}
        
async def delete_by_section_generation_service(
    data,
    current_user=Depends(require_permission("delete_manual_record"))
):
    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():

            query = """
                DELETE FROM fluewall_replacement_history
                WHERE section_no = $1 AND fluewall_no = $2
                RETURNING id;
            """

            deleted = await conn.fetch(
                query, data.section_no, data.fluewall_no
            )

            return {
                "message": "Fluewall replacement history deleted successfully",
                "deleted_count": len(deleted),
                "deleted_ids": [row["id"] for row in deleted]
            }


