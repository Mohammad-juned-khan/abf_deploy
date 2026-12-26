

from fastapi import  HTTPException

async def validate_section(conn, section_no: int):
    q = "SELECT 1 FROM section_master WHERE section_no = $1"
    exists = await conn.fetchval(q, section_no)
    if not exists:
        raise HTTPException(status_code=400, detail=f"Invalid section: {section_no}")


async def validate_shift(conn, shift_name: str):
    q = "SELECT 1 FROM shift_master WHERE shift_name = $1"
    exists = await conn.fetchval(q, shift_name)
    if not exists:
        raise HTTPException(status_code=400, detail=f"Invalid shift: {shift_name}")


async def validate_headwall_no(conn, headwall_no: str):
    q = "SELECT 1 FROM headwall_master WHERE headwall_no = $1"
    exists = await conn.fetchval(q, headwall_no)
    if not exists:
        raise HTTPException(status_code=400, detail=f"Invalid headwall_no: {headwall_no}")

def count_sections(value: str):
    if not value or value.strip() == "":
        return 0
    return len([v for v in value.split(",") if v.strip() != ""])

