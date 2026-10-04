import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.session import engine, Base, SessionLocal
from app.database.seed_data import seed_demo_data
from app.api import auth, donor, hospital, admin, notifications

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize SQLite tables
    Base.metadata.create_all(bind=engine)
    # Seed realistic demo data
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

# CORS configuration to allow local frontend on Vite (default port 5173 or other dev ports)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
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
    return {
        "status": "healthy",
        "service": "OORUM BLOOD API",
        "version": "1.0.0",
        "tagline": "Every Drop. One Community. One Life.",
        "ai_engine": "Deterministic Coordination Engine 1.0 (Local / Non-Paid)"
    }

@app.get("/")
def root():
    return {
        "message": "Welcome to OORUM BLOOD API",
        "documentation": "/docs",
        "health": "/api/health"
    }
