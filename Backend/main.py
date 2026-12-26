from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
import os
from fastapi.middleware.cors import CORSMiddleware
from core.config import settings
from modules.auth.router import router as auth_router
from modules.core_health_report.router import router as core_health_router
from modules.anode.router import router as anode_router
from modules.roles.router import router as roles_router
from modules.designations.router import router as designations_router
from modules.permissions.router import router as permissions_router
from modules.dashboard.router import router as dashboard_router
from modules.rover.router import router as rover_router
from modules.fta.router import router as fta_router
from modules.dpr.router import router as dpr_router
from modules.mpr.router import router as mpr_router
from modules.manual_entry.router import router as manual_router
#from modules.master_database.router import router as master_router
from modules.schedule_tracker.router import router as schedule_router
from modules.section_maintenance.router import router as section_maintenance_router
from modules.master_database.router import router as master_router
from modules.user_onboarding.router import router as onboarding_router

app = FastAPI(title="ABF Backend")

# Serve images referenced by raw_image_path / processed_image_path (e.g. /images/IMG_xxx.jpg)
IMAGES_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "images")
os.makedirs(IMAGES_DIR, exist_ok=True)
app.mount("/images", StaticFiles(directory=IMAGES_DIR), name="images")

# Seeded FTA rows reference /fta/<file>.jpg
FTA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fta")
os.makedirs(FTA_DIR, exist_ok=True)
app.mount("/fta", StaticFiles(directory=FTA_DIR), name="fta")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,  # from config
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)
app.include_router(designations_router)
app.include_router(permissions_router)
app.include_router(dashboard_router)
#app.include_router(master_router)
app.include_router(core_health_router)
app.include_router(anode_router)
app.include_router(roles_router)
app.include_router(rover_router)
app.include_router(fta_router)
app.include_router(dpr_router)
app.include_router(mpr_router)
app.include_router(manual_router)
app.include_router(master_router)
app.include_router(schedule_router)
app.include_router(section_maintenance_router)
app.include_router(onboarding_router)
