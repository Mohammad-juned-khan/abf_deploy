from datetime import date

from core.database import get_pool


async def _get_all_section_stats():
    pool = await get_pool()
    async with pool.acquire() as conn:
        row = await conn.fetchrow("""
            WITH last_done AS (
                SELECT
                    section_no,
                    MAX(d) AS last_maintenance_date
                FROM maintenance_schedule_tracker,
                     unnest(maintenance_dates) AS d
                WHERE d <= CURRENT_DATE
                GROUP BY section_no
            ),
            next_due AS (
                SELECT
                    section_no,
                    (last_maintenance_date + INTERVAL '19 days')::date AS next_maintenance_date
                FROM last_done
            )
            SELECT
                COUNT(*)                                                         AS total,
                COUNT(*) FILTER (WHERE next_maintenance_date < CURRENT_DATE)    AS overdue,
                COUNT(*) FILTER (
                    WHERE next_maintenance_date >= CURRENT_DATE
                      AND next_maintenance_date <= CURRENT_DATE + 7
                )                                                                AS due_this_week
            FROM next_due
        """)
    return {
        "total": row["total"],
        "overdue": row["overdue"],
        "due_this_week": row["due_this_week"]
    }


async def get_upcoming_maintenance_service(current_user):
    pool = await get_pool()

    async with pool.acquire() as conn:
        rows = await conn.fetch("""
            WITH last_done AS (
                SELECT
                    section_no,
                    MAX(d) AS last_maintenance_date
                FROM maintenance_schedule_tracker,
                     unnest(maintenance_dates) AS d
                WHERE d <= CURRENT_DATE
                GROUP BY section_no
            ),

            next_due AS (
                SELECT
                    section_no,
                    last_maintenance_date,
                    (last_maintenance_date + INTERVAL '19 days')::date AS next_maintenance_date
                FROM last_done
            ),

            past_activities AS (
                SELECT
                    section_no,
                    STRING_AGG(
                        name || ' (' || TO_CHAR(action_date, 'DD-Mon-YYYY') || ')',
                        ' | '
                        ORDER BY action_date DESC
                    ) AS activities_history
                FROM maintenance_activity_stage
                WHERE action_type = 'activity'
                GROUP BY section_no
            ),

            section_manual AS (
                SELECT
                    section,
                    COUNT(*) AS manual_maintenance_count,
                    MAX(date) AS last_manual_date
                FROM section_maintenance
                GROUP BY section
            )

            SELECT
                n.section_no,
                n.last_maintenance_date,
                n.next_maintenance_date,
                (n.next_maintenance_date - CURRENT_DATE) AS days_until_next,
                CASE
                    WHEN n.next_maintenance_date < CURRENT_DATE THEN 'Overdue'
                    WHEN n.next_maintenance_date = CURRENT_DATE THEN 'Today'
                    WHEN n.next_maintenance_date <= CURRENT_DATE + 7 THEN 'This Week'
                    ELSE 'Upcoming'
                END AS urgency,
                COALESCE(pa.activities_history, 'No activities recorded') AS past_activities,
                COALESCE(sm.manual_maintenance_count, 0) AS manual_entries_count,
                sm.last_manual_date AS last_manual_maintenance

            FROM next_due n
            LEFT JOIN past_activities pa ON pa.section_no = n.section_no
            LEFT JOIN section_manual sm ON sm.section = n.section_no
            ORDER BY n.next_maintenance_date ASC
            LIMIT 10
        """)

    today = date.today()
    all_rows_for_stats = await _get_all_section_stats()

    return {
        "as_of": today.strftime("%d-%m-%Y"),
        "cycle_days": 19,
        "summary": {
            "total_sections": all_rows_for_stats["total"],
            "overdue": all_rows_for_stats["overdue"],
            "due_this_week": all_rows_for_stats["due_this_week"],
            "cycle_days": 19
        },
        "top10": [
            {
                "section_no": r["section_no"],
                "last_maintenance_date": r["last_maintenance_date"].strftime("%d-%m-%Y"),
                "next_maintenance_date": r["next_maintenance_date"].strftime("%d-%m-%Y"),
                "days_until_next": r["days_until_next"],
                "urgency": r["urgency"],
                "past_activities": r["past_activities"],
                "manual_entries_count": r["manual_entries_count"],
                "last_manual_maintenance": (
                    r["last_manual_maintenance"].strftime("%d-%m-%Y")
                    if r["last_manual_maintenance"] else None
                )
            }
            for r in rows
        ]
    }
