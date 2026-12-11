import os
from pathlib import Path
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import func, text
from app.database.session import engine, Base, SessionLocal
from app.database.seed_data import seed_demo_data
from app.api import auth, donor, hospital, admin, notifications
from app.models.models import User, UserRole

BACKEND_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIST_DIR = BACKEND_DIR.parent / "frontend" / "dist"


def _get_cors_settings():
    raw_origins = (os.getenv("CORS_ORIGINS") or "").strip()
    frontend_url = (os.getenv("FRONTEND_URL") or "").strip().rstrip("/")

    if raw_origins == "*":
        return ["*"], False

    origins = []
    if raw_origins:
        origins.extend(o.strip().rstrip("/") for o in raw_origins.split(",") if o.strip())
    else:
        origins.extend([
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:5174",
            "http://127.0.0.1:5174",
        ])

    if frontend_url and frontend_url not in origins:
        origins.append(frontend_url)

    return origins, True


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database tables and enforce single-administrator integrity
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_demo_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="OORUM BLOOD API",
    description="AI-Assisted Blood Donation & Coordination Platform Backend. Tagline: Every Drop. One Community. One Life.",
    version="1.0.0",
    lifespan=lifespan
)

cors_origins, cors_allow_credentials = _get_cors_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=cors_allow_credentials,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(auth.router)
app.include_router(donor.router)
app.include_router(hospital.router)
app.include_router(admin.router)
app.include_router(notifications.router)


@app.get("/api/health")
def health_check():
    db = SessionLocal()
    try:
        db.execute(text("SELECT 1"))
        admin_count = db.query(func.count(User.id)).filter(User.role == UserRole.ADMIN.value).scalar() or 0
        return {
            "status": "healthy",
            "database": "connected",
            "admin_configured": admin_count == 1,
            "service": "OORUM BLOOD API",
            "version": "1.0.0",
            "tagline": "Every Drop. One Community. One Life.",
            "ai_engine": "Deterministic Coordination Engine 1.0 (Local / Non-Paid)"
        }
    except Exception as exc:
        return JSONResponse(
            status_code=503,
            content={
                "status": "unhealthy",
                "database": "disconnected",
                "service": "OORUM BLOOD API",
                "detail": str(exc),
            },
        )
    finally:
        db.close()


_serve_frontend = (
    os.getenv("SERVE_FRONTEND", "true").strip().lower() != "false"
    and (FRONTEND_DIST_DIR / "index.html").is_file()
)

if _serve_frontend:
    _assets_dir = FRONTEND_DIST_DIR / "assets"
    if _assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=str(_assets_dir)), name="frontend-assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa(full_path: str):
        if full_path == "api" or full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API endpoint not found")

        if full_path:
            candidate = (FRONTEND_DIST_DIR / full_path).resolve()
            try:
                if candidate.is_relative_to(FRONTEND_DIST_DIR.resolve()) and candidate.is_file():
                    return FileResponse(str(candidate))
            except Exception:
                pass

        return FileResponse(str(FRONTEND_DIST_DIR / "index.html"))
else:
    @app.get("/")
    def root():
        return {
            "message": "Welcome to OORUM BLOOD API",
            "documentation": "/docs",
            "health": "/api/health"
        }
