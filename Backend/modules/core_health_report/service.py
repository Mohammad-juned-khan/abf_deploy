

from core.security import *
from core.database import *
from .models import *
from openpyxl import load_workbook
from openpyxl import Workbook
from openpyxl.styles import PatternFill, Font, Alignment, Border, Side

from .service import *
from typing import Union
from fastapi.responses import  StreamingResponse
import io,csv
from fastapi import Query
from datetime import date
import pandas as pd
import numpy as np
from fastapi.responses import JSONResponse,FileResponse


async def fetch_defect_config():
    """Fetch defect configuration from database - FIXED VERSION"""
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT defect_code, range_label, min_value, max_value
            FROM flue_wall_defect_range_master
            WHERE is_active = true
            ORDER BY defect_code, min_value
        """)
    config = {}
    for r in rows:
        config.setdefault(r["defect_code"], []).append({
            "label": r["range_label"],
            "min": float(r["min_value"]),
            "max": float(r["max_value"])
        })
    return config

def safe_max(df, defect):
    """Safely get max measurement for a defect"""
    sub = df[df.defect_name == defect]
    return float(sub.measurement.max()) if not sub.empty else 0.0

def get_bucket(value, ranges):
    """Get range bucket for a value"""
    if value == 0:
        return None
    for r in ranges:
        if r["min"] <= value <= r["max"]:
            return r["label"]
    return ranges[-1]["label"]

def safe_float(value):
    """Convert value to float, handling NaN and None"""
    if pd.isna(value) or value is None:
        return 0.0
    return float(value)

# Scoring functions for flue wall health
def score_crack(v):
    if v == 0: return 4
    if v <= 1: return 3
    if v <= 2: return 2
    if v <= 3: return 1
    return 0

def score_pinching(v):
    if v == 0: return 4
    if v <= 20: return 3
    if v <= 40: return 2
    if v <= 59: return 1
    return 0

def score_fw_bend(v):
    if v == 0: return 4
    if v <= 20: return 3
    if v <= 40: return 2
    if v <= 59: return 1
    return 0

def score_brick(v):
    if v == 0: return 4
    if v <= 10: return 3
    if v <= 50: return 2
    if v <= 99: return 1
    return 0

def score_tie(v):
    if v == 0: return 4
    if v <= 2: return 3
    if v <= 5: return 2
    if v <= 7: return 1
    return 0

def score_coke(v):
    if v == 0: return 4
    if v <= 5: return 3
    if v <= 10: return 2
    if v <= 15: return 1
    return 0

async def fetch_rover_data(pool, section, year: int | None = None):
    query = """
        SELECT DATE(time_stamp) AS report_date,
               fw_no,
               defect_name,
               measurement::numeric,
               unit
        FROM rover_detections
        WHERE section=$1 AND area='FlueWall'
    """

    params = [section]

    if year:
        query += " AND EXTRACT(YEAR FROM time_stamp) = $2"
        params.append(year)

    async with pool.acquire() as conn:
        rows = await conn.fetch(query, *params)

    return pd.DataFrame([dict(r) for r in rows])


async def process_report_data(section: int, year: int | None = None):
    """Process report data for a section - FIXED VERSION"""
    pool = await get_pool()
    
    config = await fetch_defect_config()
    df = await fetch_rover_data(pool, section, year)

    if df.empty:
        return None
    remarks = await fetch_section_remarks(section)

    fw_list = sorted(df.fw_no.unique())
    dates = sorted(df.report_date.unique())

    score_rows = []
    cond_rows = []
    date_rows = []

    # FW-WISE PROCESSING
    for fw in fw_list:
        fw_df = df[df.fw_no == fw]

        pin = safe_max(fw_df, "PINCHING")
        cra = safe_max(fw_df, "CRACK_LENGTH")
        ben = safe_max(fw_df, "FW_BEND")
        bri = safe_max(fw_df, "BRICK_DAMAGE")
        tie = safe_max(fw_df, "TIE_BRICK_MISSING")
        cok = safe_max(fw_df, "COKE_STICKING")

        pin_bucket = get_bucket(pin, config["PINCHING"])
        cra_bucket = get_bucket(cra, config["CRACK_LENGTH"])

        cond_rows.append({
        "FW No": fw,
        "Flue Wall OLD/NEW": "NEW",
        "Pinching/Bowing depth measured (mm)": {
        "1.5x1.5": pin if pin_bucket == "1.5X1.5" else 0,
        "2.5x2.5": pin if pin_bucket == "2.5X2.5" else 0,
        "3.5x3.5": pin if pin_bucket == "3.5X3.5" else 0,
        "4.5x4.5": pin if pin_bucket == "4.5X4.5" else 0,
        "max": pin
    },

        "Crack length Measured in (M)": {
        "1.5x1.5": cra if cra_bucket == "1.5X1.5" else 0,
        "2.5x2.5": cra if cra_bucket == "2.5X2.5" else 0,
        "3.5x3.5": cra if cra_bucket == "3.5X3.5" else 0,
        "4.5x4.5": cra if cra_bucket == "4.5X4.5" else 0,
        "max": cra
    },


                "FW Bend(in mm)": ben,
                "Bricks damage(in Nos)": bri,
                "Tie(EA) brick missing (in Nos)": tie,
                "Non Removable Coke (in M2)": cok
            })

        scores = {
            "Crack": score_crack(cra),
            "Pinching": score_pinching(pin),
            "FW Bend": score_fw_bend(ben),
            "Brick": score_brick(bri),
            "Tie Brick": score_tie(tie),
            "Coke": score_coke(cok)
        }

        score_rows.append({
            "FW": f"FW{fw}",
            **scores,
            "Total": sum(scores.values())
        })

    # DATE WISE REPORT
    defect_map = {
        "CRACK_LENGTH": "Long vertical/Diagonal crack",
        "PINCHING": "Bulging/Pinching",
        "FW_BEND": "Extreme Bend (not recoverable)",
        "BRICK_DAMAGE": "Bricks damaged/Coming out",
        "TIE_BRICK_MISSING": "Tie(EA) brick missing",
        "COKE_STICKING": "Coke sticking with flue wall (Not removable)"
    }

    for defect_code, label in defect_map.items():
        for fw in fw_list:
            row = {
                "Abnormality": label,
                "FW": fw
            }
            for d in dates:
                sub = df[
                    (df.defect_name == defect_code) &
                    (df.fw_no == fw) &
                    (df.report_date == d)
                ]
                if sub.empty:
                    row[str(d)] = "NOT FOUND"
                else:
                    val = safe_float(sub.measurement.max())
                    unit = str(sub.unit.iloc[0])
                    row[str(d)] = f"{val}{unit}"
            date_rows.append(row)

    return {
        "section": section,
        "scores": score_rows,
        "conditions": cond_rows,
        "date_wise": date_rows,
        "remarks": remarks,
        "generated_at": datetime.now().isoformat()
    }

def to_python(obj):
    """Convert numpy types to Python types"""
    if isinstance(obj, dict):
        return {k: to_python(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [to_python(v) for v in obj]
    if isinstance(obj, (np.integer,)):
        return int(obj)
    if isinstance(obj, (np.floating,)):
        return float(obj)
    return obj

async def fetch_sections_from_master():
    """Fetch all sections from section_master - FIXED VERSION"""
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT section_no
            FROM section_master
            ORDER BY section_no
        """)
    return [r["section_no"] for r in rows]

async def fetch_section_remarks(section: int):
    pool = await get_pool()

    async with pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT remark_date, remark_text
            FROM fluewall_section_remarks
            WHERE section = $1
            ORDER BY remark_date
        """, section)

    return [
        f"{r['remark_date'].strftime('%d/%m/%y')} : {r['remark_text']}"
        for r in rows
    ]


async def save_health_report_response(response_data: dict, year: int):
    pool = await get_pool()

    async with pool.acquire() as conn:
        section = response_data["section"]
        generated_at = datetime.fromisoformat(response_data["generated_at"])

        for fw in response_data["scores"]:

                fw_no = fw["FW"]  # ⭐ FIX

                await conn.execute("""
                INSERT INTO fluewall_health_scores (
                    section, fw_no,
                    crack, pinching, fw_bend,
                    brick, tie_brick, coke, total,
                    generated_at, report_year
                )
                VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)

                ON CONFLICT (section, fw_no, report_year)
                DO UPDATE SET
                    crack = EXCLUDED.crack,
                    pinching = EXCLUDED.pinching,
                    fw_bend = EXCLUDED.fw_bend,
                    brick = EXCLUDED.brick,
                    tie_brick = EXCLUDED.tie_brick,
                    coke = EXCLUDED.coke,
                    total = EXCLUDED.total,
                    generated_at = EXCLUDED.generated_at
                """,
                section,
                fw_no,
                fw["Crack"],
                fw["Pinching"],
                fw["FW Bend"],
                fw["Brick"],
                fw["Tie Brick"],
                fw["Coke"],
                fw["Total"],
                generated_at,
                year
                )


async def save_health_conditions(data: dict, year: int):
    pool = await get_pool()

    async with pool.acquire() as conn:
        section = data["section"]
        generated_at = datetime.fromisoformat(data["generated_at"])

        for cond in data["conditions"]:
                pin = cond["Pinching/Bowing depth measured (mm)"]
                cra = cond["Crack length Measured in (M)"]

                await conn.execute("""
                    INSERT INTO fluewall_health_conditions (
                        section, fw_no,
                        pinching_1_5, pinching_2_5, pinching_3_5, pinching_4_5,
                        crack_1_5, crack_2_5, crack_3_5, crack_4_5,
                        fw_bend, brick_damage, tie_brick_missing, coke_area,
                        generated_at, report_year
                    )
                    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
                    ON CONFLICT (section, fw_no, report_year)
                    DO UPDATE SET
                        pinching_1_5=EXCLUDED.pinching_1_5,
                        pinching_2_5=EXCLUDED.pinching_2_5,
                        pinching_3_5=EXCLUDED.pinching_3_5,
                        pinching_4_5=EXCLUDED.pinching_4_5,
                        crack_1_5=EXCLUDED.crack_1_5,
                        crack_2_5=EXCLUDED.crack_2_5,
                        crack_3_5=EXCLUDED.crack_3_5,
                        crack_4_5=EXCLUDED.crack_4_5,
                        fw_bend=EXCLUDED.fw_bend,
                        brick_damage=EXCLUDED.brick_damage,
                        tie_brick_missing=EXCLUDED.tie_brick_missing,
                        coke_area=EXCLUDED.coke_area,
                        generated_at=EXCLUDED.generated_at
                """,
                section,
                cond["FW No"],
                pin["1.5x1.5"], pin["2.5x2.5"], pin["3.5x3.5"], pin["4.5x4.5"],
                cra["1.5x1.5"], cra["2.5x2.5"], cra["3.5x3.5"], cra["4.5x4.5"],
                cond["FW Bend(in mm)"],
                cond["Bricks damage(in Nos)"],
                cond["Tie(EA) brick missing (in Nos)"],
                cond["Non Removable Coke (in M2)"],
                generated_at,
                year
                )

async def save_health_datewise(data: dict, year: int):
    pool = await get_pool()

    async with pool.acquire() as conn:
        section = data["section"]
        generated_at = datetime.fromisoformat(data["generated_at"])

        for row in data["date_wise"]:
                fw_no = row["FW"]
                abnormality = row["Abnormality"]

                for key, val in row.items():
                    if key not in ["FW", "Abnormality"]:
                        report_date = datetime.strptime(key, "%Y-%m-%d").date()

                        await conn.execute("""
                            INSERT INTO fluewall_health_datewise (
                                section, fw_no, abnormality,
                                report_date, value, generated_at, report_year
                            )
                            VALUES ($1,$2,$3,$4,$5,$6,$7)
                            ON CONFLICT (section, fw_no, abnormality, report_date, report_year)
                            DO NOTHING
                        """,
                        section, fw_no, abnormality,
                        report_date, val, generated_at, year
                        )


async def get_report_json_service(section, year):
    """Get flue wall report data as JSON for frontend consumption"""
    try:
        data = await process_report_data(section,year)
        
        if data is None:
            raise HTTPException(status_code=404, detail=f"No data found for section {section}")
        await save_health_report_response(data, year)
        await save_health_conditions(data, year)
        await save_health_datewise(data, year)
        return JSONResponse(content=to_python(data))
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



async def get_section_fw_summary_service():
    """
    Section-wise flue wall summary based ONLY on latest data available in DB
    """
    try:
        pool = await get_pool()
        sections = await fetch_sections_from_master()

        if not sections:
            raise HTTPException(status_code=404, detail="No sections found")

        response_data = []

        async with pool.acquire() as conn:

            for section in sections:

                # 🔹 Get latest timestamp for this section
                latest_row = await conn.fetchrow("""
                    SELECT MAX(generated_at) AS latest_time
                    FROM fluewall_health_scores
                    WHERE section = $1
                """, section)

                if not latest_row or not latest_row["latest_time"]:
                    continue

                latest_time = latest_row["latest_time"]

                # 🔹 Get FW scores for latest record
                rows = await conn.fetch("""
                    SELECT fw_no, total
                    FROM fluewall_health_scores
                    WHERE section = $1
                    AND generated_at = $2
                    ORDER BY fw_no
                """, section, latest_time)

                if not rows:
                    continue

                remarks = await fetch_section_remarks(section)

                fw_scores = [
                    {
                        "fw": r["fw_no"],
                        "total_score": r["total"]
                    }
                    for r in rows
                ]

                response_data.append({
                    "section": section,
                    "generated_at": latest_time.isoformat(),
                    "remarks": remarks,
                    "fw_scores": fw_scores
                })



        return JSONResponse(content={
            "generated_at": datetime.now().isoformat(),
            "data": response_data
        })

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


async def get_condition_statistics_service():
    pool = await get_pool()

    async with pool.acquire() as conn:
        rows = await conn.fetch("""
            WITH latest AS (
                SELECT section, MAX(generated_at) AS max_time
                FROM fluewall_health_scores
                GROUP BY section
            )
            SELECT total
            FROM fluewall_health_scores s
            JOIN latest l
            ON s.section = l.section
            AND s.generated_at = l.max_time
        """)


    scores = [r["total"] for r in rows]
    total_fw = len(scores)

    good = sum(1 for s in scores if s == 24)
    minor = sum(1 for s in scores if 21 <= s <= 23)
    observation = sum(1 for s in scores if 18 <= s <= 20)
    semi = sum(1 for s in scores if 16 <= s <= 17)
    critical = sum(1 for s in scores if s < 16)

    def pct(x):
        return round((x / total_fw) * 100, 1) if total_fw else 0

    return {
        "generated_at": datetime.now().isoformat(),
        "total_flue_walls": total_fw,
        "condition_breakdown": [
            {"condition": "Good", "count": good, "percentage": pct(good)},
            {"condition": "Minor", "count": minor, "percentage": pct(minor)},
            {"condition": "On observation", "count": observation, "percentage": pct(observation)},
            {"condition": "Semi critical", "count": semi, "percentage": pct(semi)},
            {"condition": "Critical", "count": critical, "percentage": pct(critical)},
        ]
    }


async def get_yearly_section_summary_service():
    """
    Returns year-wise section report summary
    Used for frontend accordion UI
    """
    try:
        pool = await get_pool()
        
        async with pool.acquire() as conn:
            rows = await conn.fetch("""
                SELECT
                    DATE_TRUNC('year', time_stamp AT TIME ZONE 'Asia/Kolkata') as year_start,
                    section
                FROM rover_detections
                WHERE area = 'FlueWall'
                GROUP BY year_start, section
                ORDER BY year_start DESC, section
            """)

        yearly_map = {}

        for r in rows:
            year_start = r["year_start"]
            section = r["section"]

            year_key = year_start.strftime("%Y")
            year_label = year_start.year

            if year_key not in yearly_map:
                yearly_map[year_key] = {
                    "year": year_label,
                    "year_key": year_key,
                    "sections": set()
                }

            yearly_map[year_key]["sections"].add(section)

        # Convert to list
        result = []
        for y in yearly_map.values():
            result.append({
                "year": y["year"],
                "year_key": y["year_key"],
                "section_count": len(y["sections"]),
                "sections": sorted(list(y["sections"]))
            })

        return JSONResponse(content={
            "generated_at": datetime.now().isoformat(),
            "data": result
        })

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

async def get_score_legend_service():
    return {
        "title": "ABF Fluewall Condition Benchmark",
        "legend": [
            {
                "score": "24",
                "condition": "Good"
            },
            {
                "score": "23–21",
                "condition": "Minor"
            },
            {
                "score": "20–18",
                "condition": "On observation"
            },
            {
                "score": "17–16",
                "condition": "Semi critical"
            },
            {
                "score": "<16",
                "condition": "Critical"
            }
        ]
    }



async def add_section_remark_service(payload):
    """
    Add or update section inspection remark (same as Excel image)
    """
    try:
        pool = await get_pool()
    
        async with pool.acquire() as conn:
                await conn.execute("""
                    INSERT INTO fluewall_section_remarks
                    (section, remark_date, remark_text)
                    VALUES ($1, $2, $3)
                    ON CONFLICT (section, remark_date)
                    DO UPDATE SET
                        remark_text = EXCLUDED.remark_text,
                        created_at = NOW()
                """,
                payload.section,
                payload.remark_date,
                payload.remark_text
                )
      

        return {
            "status": "success",
            "message": "Remark saved successfully"
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def apply_colours_exact(file, score_start, score_end, cond_start, cond_end, date_start, date_end):
    wb = load_workbook(file)
    ws = wb.active
    
    # Define colors exactly from screenshots
    score_colors = {
        4: "75A640",  # Dark Green
        3: "92D050",  # Light Green
        2: "FFEB9C",  # Yellow  
        1: "F4B084",  # Orange
        0: "FF6B6B"   # Red/Pink
    }
    
    # Pattern fills
    green_fill = PatternFill("solid", "75A640")
    light_green_fill = PatternFill("solid", "92D050")
    yellow_fill = PatternFill("solid", "FFFF00")
    light_yellow_fill = PatternFill("solid", "FFEB9C")
    orange_fill = PatternFill("solid", "FFC000")
    red_fill = PatternFill("solid", "FF6B6B")
    white_fill = PatternFill("solid", "FFFFFF")
    light_grey_fill = PatternFill("solid", "D9D9D9") 
    
    # Border
    thin_border = Border(
        left=Side(style="thin", color="000000"),
        right=Side(style="thin", color="000000"),
        top=Side(style="thin", color="000000"),
        bottom=Side(style="thin", color="000000")
    )
    
    # ============== BLOCK 1: SCORE TABLE ==============
    # Header row (S.N, Abnormality, Full Marks, FW1...)
    for col in range(1, 15):
        cell = ws.cell(score_start, col)
        cell.fill = light_green_fill
        cell.font = Font(bold=True, size=10, color="000000")
        cell.alignment = Alignment(horizontal="center", vertical="center")
        cell.border = thin_border
    
    # Data rows with scores
    for row_idx in range(score_start + 1, score_end):
        for col_idx in range(1, 15):
            cell = ws.cell(row_idx, col_idx)
            cell.border = thin_border
            cell.alignment = Alignment(horizontal="center", vertical="center")
            
            # Apply score colors - including 24 in Full Marks column
            if isinstance(cell.value, int) and cell.value in score_colors:
                cell.fill = PatternFill("solid", score_colors[cell.value])
                cell.font = Font(bold=True, size=10, color="000000")
            elif isinstance(cell.value, int) and cell.value == 24 and col_idx == 3:
                # Full Marks column showing 24 - dark green
                cell.fill = green_fill
                cell.font = Font(bold=True, size=10, color="000000")
            elif col_idx <= 3:  # S.N, Abnormality, Full Marks columns
                cell.alignment = Alignment(horizontal="left" if col_idx == 2 else "center", vertical="center")
    
    # Total Score row - with conditional coloring based on total value
    for col_idx in range(1, 15):
        cell = ws.cell(score_end, col_idx)
        cell.border = thin_border
        cell.alignment = Alignment(horizontal="center", vertical="center")
        cell.font = Font(bold=True, size=10)
        
        # Color code totals based on value
        if isinstance(cell.value, int):
            if cell.value == 24:
                # Full score = 24, use dark green (same as score 4)
                cell.fill = green_fill
            elif cell.value >= 22:
                cell.fill = light_green_fill
            elif cell.value >= 20:
                cell.fill = light_yellow_fill
            elif cell.value >= 17:
                cell.fill = orange_fill
            else:
                cell.fill = red_fill
    
    # ============== BLOCK 2: CONDITIONS TABLE ==============
    # Title row
    cell = ws.cell(cond_start, 1)
    cell.fill = yellow_fill
    cell.font = Font(bold=True, size=11, color="000000")
    
    # Header rows (2 rows)
    for row_idx in range(cond_start + 1, cond_start + 3):
        for col_idx in range(1, 20):
            cell = ws.cell(row_idx, col_idx)
            cell.fill = yellow_fill
            cell.font = Font(bold=True, size=9, color="000000")
            cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
            cell.border = thin_border
    
    # Data rows
    for row_idx in range(cond_start + 3, cond_end + 1):
        for col_idx in range(1, 20):
            cell = ws.cell(row_idx, col_idx)

            # MAX columns → Light Grey
            if col_idx in [7, 12]:  # G = Pinching MAX, L = Crack MAX
                cell.fill = light_grey_fill
            else:
                cell.fill = white_fill

            cell.border = thin_border
            cell.alignment = Alignment(horizontal="center", vertical="center")

            # Number formatting
            if isinstance(cell.value, (int, float)):
                cell.font = Font(size=9)
                cell.number_format = '0' if isinstance(cell.value, int) else '0.0'
    
    # ============== BLOCK 3: DATE WISE TABLE ==============
    # Title row
    cell = ws.cell(date_start, 1)
    cell.font = Font(bold=True, size=11)
    
    # Header row
    for col_idx in range(1, 25):
        cell = ws.cell(date_start + 1, col_idx)
        cell.fill = light_yellow_fill
        cell.font = Font(bold=True, size=9, color="000000")
        cell.alignment = Alignment(horizontal="center", vertical="center")
        cell.border = thin_border
    
    # Data rows
    for row_idx in range(date_start + 2, date_end + 1):
        for col_idx in range(1, 25):
            cell = ws.cell(row_idx, col_idx)
            cell.border = thin_border
            cell.alignment = Alignment(horizontal="center" if col_idx > 3 else "left", vertical="center")
            cell.font = Font(size=8)
            
            # NOT FOUND in red
            if cell.value == "NOT FOUND":
                cell.fill = red_fill
                cell.font = Font(bold=True, size=8, color="FFFFFF")
            else:
                cell.fill = white_fill
    
    # Adjust column widths
    column_widths = {
        'A': 8, 'B': 35, 'C': 12, 'D': 10, 'E': 10, 'F': 10, 
        'G': 10, 'H': 10, 'I': 10, 'J': 10, 'K': 10, 'L': 10,
        'M': 10, 'N': 10, 'O': 10, 'P': 10
    }
    
    for col, width in column_widths.items():
        ws.column_dimensions[col].width = width
    
    wb.save(file)



async def generate_excel_report_service(section):
    """
    Generate Excel report with:
    - Score table
    - BIG merged remarks column on right side
    - Condition table
    - Date-wise table
    """
    try:
        data = await process_report_data(section)

        if data is None:
            raise HTTPException(status_code=404, detail=f"No data found for section {section}")

        os.makedirs("reports", exist_ok=True)

        filename = f"ABF_FLUEWALL_SECTION_{section}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"
        filepath = os.path.join("reports", filename)

        wb = Workbook()
        ws = wb.active

        remarks_list = data.get("remarks", [])
        remarks_text = "\n".join(remarks_list)

        current_row = 1

        # ================= BLOCK 1 : SCORE TABLE =================
        ws.merge_cells(f'A{current_row}:K{current_row}')
        ws[f'A{current_row}'] = "Section wise Flue wall score and ranking status"
        ws[f'A{current_row}'].font = Font(bold=True, size=12)
        current_row += 1

        ws[f'A{current_row}'] = "Sec No:"
        ws[f'B{current_row}'] = section
        ws[f'A{current_row}'].font = Font(bold=True)
        ws[f'B{current_row}'].font = Font(bold=True)
        current_row += 2

        score_start_row = current_row

        ws[f'A{current_row}'] = "S.N"
        ws[f'B{current_row}'] = "Abnormality"
        ws[f'C{current_row}'] = "Full Marks"

        fw_list = sorted(set([s["FW"] for s in data["scores"]]))

        for idx, fw in enumerate(fw_list):
            ws.cell(current_row, 4 + idx, fw)

        remarks_col_idx = 4 + len(fw_list)
        ws.cell(current_row, remarks_col_idx, "Remark")

        current_row += 1

        defect_names = [
            "Long vertical/Diagonal crack",
            "Pinching",
            "FW Bend",
            "Brick",
            "Tie Brick",
            "Coke"
        ]

        for sn, defect in enumerate(defect_names, 1):
            ws[f'A{current_row}'] = sn
            ws[f'B{current_row}'] = defect
            ws[f'C{current_row}'] = 4

            for idx, fw_name in enumerate(fw_list):
                fw_score = next((s for s in data["scores"] if s["FW"] == fw_name), None)
                if fw_score:
                    score_key = ["Crack", "Pinching", "FW Bend", "Brick", "Tie Brick", "Coke"][sn-1]
                    ws.cell(current_row, 4 + idx, fw_score[score_key])

            current_row += 1

        # Total Score row
        ws[f'B{current_row}'] = "Total Score"
        ws[f'C{current_row}'] = 24

        for idx, fw_name in enumerate(fw_list):
            fw_score = next((s for s in data["scores"] if s["FW"] == fw_name), None)
            if fw_score:
                ws.cell(current_row, 4 + idx, fw_score["Total"])

        score_end_row = current_row

        # ================= MERGED REMARK COLUMN =================
        ws.merge_cells(
            start_row=score_start_row,
            start_column=remarks_col_idx,
            end_row=score_end_row,
            end_column=remarks_col_idx
        )

        remarks_cell = ws.cell(score_start_row, remarks_col_idx)
        remarks_cell.value = remarks_text
        remarks_cell.alignment = Alignment(
            wrap_text=True,
            vertical="center",
            horizontal="left"
        )
        remarks_cell.font = Font(size=10)

        current_row += 3

        # ================= BLOCK 2 : CONDITION TABLE =================
        cond_start_row = current_row

        ws.merge_cells(f'A{current_row}:P{current_row}')
        ws[f'A{current_row}'] = "ABF Refractory- Section wise Flue wall condition monitoring"
        ws[f'A{current_row}'].font = Font(bold=True, size=12)
        current_row += 1

        ws[f'C{current_row}'] = "Pinching/Bowing depth measured (mm)"
        ws.merge_cells(f'C{current_row}:G{current_row}')
        ws[f'H{current_row}'] = "Crack length Measured in (M)"
        ws.merge_cells(f'H{current_row}:L{current_row}')
        ws[f'M{current_row}'] = "FW Bend"
        ws[f'N{current_row}'] = "Tie(EA) bricks damaged"
        ws[f'O{current_row}'] = "Non brick missing"
        ws[f'P{current_row}'] = "Removable Coke (Area)"
        current_row += 1

        headers2 = [
            "Flue wall No", "Flue Wall OLD/NEW",
            "1.5X1.5", "2.5X2.5", "3.5X3.5", "4.5X4.5", "MAX",
            "1.5X1.5", "2.5X2.5", "3.5X3.5", "4.5X4.5", "MAX",
            "(in mm)", "in Nos", "in Nos", "in M2"
        ]

        for col_idx, header in enumerate(headers2, 1):
            ws.cell(current_row, col_idx, header)
        current_row += 1

        for cond in data["conditions"]:
            pin = cond.get("Pinching/Bowing depth measured (mm)", {})
            cra = cond.get("Crack length Measured in (M)", {})

            ws[f'A{current_row}'] = cond.get("FW No", "")
            ws[f'B{current_row}'] = cond.get("Flue Wall OLD/NEW", "")

            ws[f'C{current_row}'] = pin.get("1.5x1.5", 0)
            ws[f'D{current_row}'] = pin.get("2.5x2.5", 0)
            ws[f'E{current_row}'] = pin.get("3.5x3.5", 0)
            ws[f'F{current_row}'] = pin.get("4.5x4.5", 0)
            ws[f'G{current_row}'] = pin.get("max", 0)

            ws[f'H{current_row}'] = cra.get("1.5x1.5", 0)
            ws[f'I{current_row}'] = cra.get("2.5x2.5", 0)
            ws[f'J{current_row}'] = cra.get("3.5x3.5", 0)
            ws[f'K{current_row}'] = cra.get("4.5x4.5", 0)
            ws[f'L{current_row}'] = cra.get("max", 0)

            ws[f'M{current_row}'] = cond.get("FW Bend(in mm)", 0)
            ws[f'N{current_row}'] = cond.get("Bricks damage(in Nos)", 0)
            ws[f'O{current_row}'] = cond.get("Tie(EA) brick missing (in Nos)", 0)
            ws[f'P{current_row}'] = cond.get("Non Removable Coke (in M2)", 0)

            current_row += 1

        cond_end_row = current_row - 1
        current_row += 3

        # ================= BLOCK 3 : DATE WISE TABLE =================
        date_start_row = current_row

        ws.merge_cells(f'A{current_row}:P{current_row}')
        ws[f'A{current_row}'] = "DATE WISE REPORT"
        ws[f'A{current_row}'].font = Font(bold=True, size=12)
        current_row += 1

        ws[f'A{current_row}'] = "S.N"
        ws[f'B{current_row}'] = "Abnormality"
        ws[f'C{current_row}'] = "Flue Walls"

        dates = []
        for row in data["date_wise"]:
            for key in row.keys():
                if key not in ["Abnormality", "FW"] and key not in dates:
                    dates.append(key)

        for col_idx, d in enumerate(dates, 4):
            ws.cell(current_row, col_idx, d)

        current_row += 1

        abnormalities = list(set(r["Abnormality"] for r in data["date_wise"]))

        sn = 1
        for abnormality in abnormalities:
            rows = [r for r in data["date_wise"] if r["Abnormality"] == abnormality]
            for fw_row in rows:
                ws[f'A{current_row}'] = sn
                ws[f'B{current_row}'] = abnormality
                ws[f'C{current_row}'] = fw_row["FW"]

                for col_idx, d in enumerate(dates, 4):
                    ws.cell(current_row, col_idx, fw_row.get(d, "NOT FOUND"))

                current_row += 1
            sn += 1

        date_end_row = current_row - 1

        wb.save(filepath)

        apply_colours_exact(
            filepath,
            score_start_row,
            score_end_row,
            cond_start_row,
            cond_end_row,
            date_start_row,
            date_end_row
        )

        return FileResponse(
            path=filepath,
            filename=filename,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))