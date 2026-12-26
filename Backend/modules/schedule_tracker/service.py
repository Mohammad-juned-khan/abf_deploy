import json
from datetime import datetime, timedelta, date
from fastapi import Depends, HTTPException, Query
from core.database import get_pool
from modules.section_maintenance.service import get_upcoming_maintenance_service
from openpyxl import Workbook
from openpyxl.styles import PatternFill, Alignment
from .models import RescheduleReq, ActivityReq
from typing import Optional
from fastapi.responses import FileResponse


SECTIONS = 66
INTERVAL_DAYS = 19
DAYS_HORIZON = 180

# Added configs from main.py
INPUT_JSON = "dates.json"
EXCEL_FILE = "Maintenance_Schedule.xlsx"

FIRE_CYCLE_HOURS = 29
SECTIONS_PER_GROUP = 15
TOTAL_FIRE_HOURS = FIRE_CYCLE_HOURS * SECTIONS_PER_GROUP  # 435 hrs

FULL_DAYS = TOTAL_FIRE_HOURS // 24  # 18 days
REMAINING_HOURS = TOTAL_FIRE_HOURS % 24  # 3 hrs

START_DATE = date(2026, 11, 1)   # calendar shown from here
END_DATE = date(2027, 12, 31)    # ... to here

SHIFT_HOURS = {"A": 8, "B": 8, "C": 8}
MIN_SHIFTS = 2



# In-memory staging
staged_reschedules = []    
staged_activities = []  # Removed staged_duct


async def seed_initial_schedule():
    pool = await get_pool()
    async with pool.acquire() as conn:
        count = await conn.fetchval(
            "SELECT COUNT(*) FROM maintenance_schedule_tracker"
        )
        if count > 0:
            return

        with open(INPUT_JSON) as f:
            base = json.load(f)

        for sec, d in base.items():
            start = datetime.strptime(d, "%Y-%m-%d").date()
            # roll the section's cycle forward (keeping its phase) to the calendar start
            step = FULL_DAYS + (1 if REMAINING_HOURS else 0)
            while start < START_DATE:
                start += timedelta(days=step)
            dates = [start]

            while dates[-1] < END_DATE:
                nxt = dates[-1] + timedelta(days=FULL_DAYS)
                if REMAINING_HOURS:
                    nxt += timedelta(days=1)
                dates.append(nxt)

            await conn.execute(
                """
                INSERT INTO maintenance_schedule_tracker
                (section_no, maintenance_dates, cycle_hours)
                VALUES ($1, $2, $3)
                """,
                int(sec),
                dates,
                TOTAL_FIRE_HOURS
            )
def fmt(d: date) -> str:
    return d.strftime("%d-%m-%Y")


def next_maintenance(d: date) -> date:
    return d + timedelta(days=FULL_DAYS) + (
        timedelta(days=1) if REMAINING_HOURS else timedelta(days=0)
    )


async def get_full_schedule_service():
    pool = await get_pool()
    async with pool.acquire() as conn:
        sched = await conn.fetch(
            """
            SELECT section_no, maintenance_dates
            FROM maintenance_schedule_tracker
            ORDER BY section_no
            """
        )

        acts = await conn.fetch(
            """
            SELECT section_no, action_date, name
            FROM maintenance_activity_stage
            WHERE action_type = 'activity'
            ORDER BY action_date
            """
        )

    act_map = {}
    for r in acts:
        act_map.setdefault(r["section_no"], []).append({
            "date": fmt(r["action_date"]),
            "name": r["name"]
        })

    return {
        "generated_at": datetime.now().isoformat(),
        "today": date.today().isoformat(),
        "start_date": fmt(START_DATE),
        "end_date": fmt(END_DATE),
        "schedule": [
            {
                "section": r["section_no"],
                "maintenances": [fmt(d) for d in r["maintenance_dates"]],
                "activities": act_map.get(r["section_no"], [])
            }
            for r in sched
        ]
    }
async def export_excel_service():
    pool = await get_pool()
    async with pool.acquire() as conn:
        schedule_rows = await conn.fetch(
            """
            SELECT section_no, maintenance_dates
            FROM maintenance_schedule_tracker
            ORDER BY section_no
            """
        )

        activity_rows = await conn.fetch(
            """
            SELECT section_no, action_date, name
            FROM maintenance_activity_stage
            WHERE action_type = 'activity'
            """
        )

    # Build activity map: section -> date_str -> name
    activity_map = {}
    for r in activity_rows:
        date_str = fmt(r["action_date"])
        activity_map.setdefault(r["section_no"], {})[date_str] = r["name"]

    # Collect all unique dates
    all_dates_set = set()
    for r in schedule_rows:
        all_dates_set.update(fmt(d) for d in r["maintenance_dates"])
    for r in activity_rows:
        all_dates_set.add(fmt(r["action_date"]))

    all_dates = sorted(all_dates_set, key=lambda x: datetime.strptime(x, "%d-%m-%Y"))

    # Create Excel
    wb = Workbook()
    ws = wb.active
    ws.title = "Maintenance Schedule"

    pink_fill = PatternFill(start_color="FFC7CE", end_color="FFC7CE", fill_type="solid")
    center_align = Alignment(horizontal="center", vertical="center")

    # Header
    ws.cell(row=1, column=1, value="Section")
    for col_idx, date_str in enumerate(all_dates, start=2):
        ws.cell(row=1, column=col_idx, value=date_str)

    # Data rows
    for row_idx, r in enumerate(schedule_rows, start=2):
        section = r["section_no"]
        maint_dates = r["maintenance_dates"]
        ws.cell(row=row_idx, column=1, value=section)

        maint_date_strs = {fmt(d) for d in maint_dates}
        for date_str in maint_date_strs:
            if date_str in all_dates:
                col_idx = all_dates.index(date_str) + 2
                cell = ws.cell(row=row_idx, column=col_idx, value="Maintenance")
                cell.fill = pink_fill
                cell.alignment = center_align

        # Activities
        if section in activity_map:
            for date_str, name in activity_map[section].items():
                if date_str in all_dates:
                    col_idx = all_dates.index(date_str) + 2
                    cell = ws.cell(row=row_idx, column=col_idx, value=name)
                    cell.alignment = center_align

    ws.freeze_panes = "B2"
    wb.save(EXCEL_FILE)

    return FileResponse(
        EXCEL_FILE,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        filename=EXCEL_FILE
    )

async def update_fta_maintenance_dates(
    conn,
    section_no: int,
    old_date: date,
    new_date: date
) -> int:
    """
    Auto-update FTA defects when maintenance date shifts.

    Rules:
    - Only scheduled maintenance
    - Only Pending / In_Progress defects
    - Only exact old_date match
    """

    # 1️⃣ Update FTA inspection records
    result = await conn.execute(
        """
        UPDATE fta_furnace_inspection
        SET
            maintenance_date = $1,
            updated_at = NOW()
        WHERE
            section_no = $2
            AND maintenance_date = $3
            AND maintenance_mode = 'scheduled'
            AND status IN ('Pending', 'In_Progress')
        """,
        new_date,
        section_no,
        old_date
    )

    # Extract affected row count safely
    updated_count = int(result.split()[-1]) if isinstance(result, str) else 0

    # 2️⃣ Update corresponding maintenance_events
    if updated_count > 0:
        await conn.execute(
            """
            UPDATE maintenance_events
            SET
                maintenance_date = $1,
                updated_at = NOW()
            WHERE id IN (
                SELECT DISTINCT maintenance_event_id
                FROM fta_furnace_inspection
                WHERE section_no = $2
                  AND maintenance_date = $1
                  AND maintenance_mode = 'scheduled'
            )
            """,
            new_date,
            section_no
        )

    return updated_count

async def reschedule_service(req: RescheduleReq, current_user):

    new_date = datetime.strptime(req.date, "%d-%m-%Y").date()

    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():
            today = date.today()
            total_fta_updates = 0

            for section_no in req.sections:
                row = await conn.fetchrow(
                    """
                    SELECT maintenance_dates
                    FROM maintenance_schedule_tracker
                    WHERE section_no = $1
                    """,
                    section_no
                )
                if not row:
                    raise HTTPException(404, f"Section {section_no} not found")

                current_dates = list(row["maintenance_dates"])
                past_dates = [d for d in current_dates if d < today]
                future_dates = [d for d in current_dates if d >= today]

                old_next_date = future_dates[0] if future_dates else None

                if future_dates:
                    future_dates[0] = new_date
                else:
                    future_dates = [new_date]

                future_dates.sort()
                i = 1
                while i < len(future_dates):
                    required_next = next_maintenance(future_dates[i - 1])
                    if future_dates[i] < required_next:
                        future_dates[i] = required_next
                    i += 1

                while future_dates and future_dates[-1] < END_DATE:
                    nxt = next_maintenance(future_dates[-1])
                    if nxt > END_DATE:
                        break
                    future_dates.append(nxt)

                await conn.execute(
                    """
                    UPDATE maintenance_schedule_tracker
                    SET maintenance_dates = $1,
                        generated_on = NOW()
                    WHERE section_no = $2
                    """,
                    past_dates + future_dates,
                    section_no
                )

                await conn.execute(
                    """
                    INSERT INTO maintenance_activity_stage
                    (section_no, action_date, hours, name, action_type)
                    VALUES ($1, $2, 0, 'manual_reschedule', 'reschedule')
                    """,
                    section_no,
                    new_date
                )

                if old_next_date:
                    updated = await update_fta_maintenance_dates(
                        conn,
                        section_no,
                        old_next_date,
                        new_date
                    )
                    total_fta_updates += updated

    return {
        "status": "reschedule applied instantly",
        "sections": req.sections,
        "fta_records_updated": total_fta_updates
    }

async def get_affected_maintenance_date(
    conn,
    section_no: int,
    activity_date: date
) -> Optional[date]:
    """
    Find the maintenance date that will be affected by an activity.

    Logic:
    - Select the first maintenance date
      that is >= activity_date
      and >= today
    - If none found, return None
    """

    row = await conn.fetchrow(
        """
        SELECT d
        FROM maintenance_schedule_tracker,
             unnest(maintenance_dates) AS d
        WHERE section_no = $1
          AND d >= $2
          AND d >= CURRENT_DATE
        ORDER BY d
        LIMIT 1
        """,
        section_no,
        activity_date
    )

    return row["d"] if row else None

async def add_activity_service(req: ActivityReq, current_user):
    act_date = datetime.strptime(req.date, "%d-%m-%Y").date()

    if len(req.shifts) < MIN_SHIFTS:
        raise HTTPException(400, "Minimum 2 shifts required")

    hours = sum(SHIFT_HOURS[s] for s in req.shifts)
    shift_days = (hours + 23) // 24

    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():
            today = date.today()
            total_fta_updates = 0

            for section_no in req.sections:
                row = await conn.fetchrow(
                    """
                    SELECT maintenance_dates
                    FROM maintenance_schedule_tracker
                    WHERE section_no = $1
                    """,
                    section_no
                )
                if not row:
                    raise HTTPException(404, f"Section {section_no} not found")

                current_dates = list(row["maintenance_dates"])
                past_dates = [d for d in current_dates if d < today]
                future_dates = [d for d in current_dates if d >= today]

                old_date = await get_affected_maintenance_date(
                    conn, section_no, act_date
                )

                shifted_date = None
                for i in range(len(future_dates)):
                    if future_dates[i] >= act_date:
                        future_dates[i] += timedelta(days=shift_days)
                        shifted_date = future_dates[i]
                        break

                future_dates.sort()
                i = 1
                while i < len(future_dates):
                    required_next = next_maintenance(future_dates[i - 1])
                    if future_dates[i] < required_next:
                        future_dates[i] = required_next
                    i += 1

                while future_dates and future_dates[-1] < END_DATE:
                    nxt = next_maintenance(future_dates[-1])
                    if nxt > END_DATE:
                        break
                    future_dates.append(nxt)

                await conn.execute(
                    """
                    UPDATE maintenance_schedule_tracker
                    SET maintenance_dates = $1,
                        generated_on = NOW()
                    WHERE section_no = $2
                    """,
                    past_dates + future_dates,
                    section_no
                )

                await conn.execute(
                    """
                    INSERT INTO maintenance_activity_stage
                    (section_no, action_date, hours, name, action_type)
                    VALUES ($1, $2, $3, $4, 'activity')
                    """,
                    section_no,
                    act_date,
                    hours,
                    req.name
                )

                if old_date and shifted_date:
                    updated = await update_fta_maintenance_dates(
                        conn,
                        section_no,
                        old_date,
                        shifted_date
                    )
                    total_fta_updates += updated

    return {
        "status": "activity applied instantly",
        "sections": req.sections,
        "fta_records_updated": total_fta_updates
    }



