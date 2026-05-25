"""
Helpdesk Ticket Management System — FastAPI Application Entry Point
-------------------------------------------------------------------
Start the server:  uvicorn app.main:app --reload --port 8000
API docs:          http://localhost:8000/docs
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.connection import init_db
from app.routers import tickets, analytics

# ── App instance ───────────────────────────────────────────────────────────────
app = FastAPI(
    title="Helpdesk Ticket Management System",
    description="A modern SaaS-style support ticket platform with ETL analytics pipeline.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS — allow the React dev server ─────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ────────────────────────────────────────────────────────────────────
app.include_router(tickets.router)
app.include_router(analytics.router)

# ── Startup — create tables on first run ──────────────────────────────────────
@app.on_event("startup")
def startup_event():
    init_db()
    print("✅ Database initialized")


# ── Health check ───────────────────────────────────────────────────────────────
@app.get("/health", tags=["System"])
def health_check():
    return {"status": "ok", "service": "Helpdesk API", "version": "1.0.0"}


# ── Root ───────────────────────────────────────────────────────────────────────
@app.get("/", tags=["System"])
def root():
    return {
        "message": "Welcome to Helpdesk API",
        "docs": "/docs",
        "health": "/health",
    }
