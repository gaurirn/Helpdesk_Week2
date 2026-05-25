"""
Analytics routes — aggregated data for charts and KPI cards.
GET /analytics/summary       — full dashboard payload
GET /analytics/categories    — category breakdown
GET /analytics/priorities    — priority distribution
GET /analytics/departments   — department-wise counts
GET /analytics/trends        — daily ticket trend (last 30 days)
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.ticket import AnalyticsSummary
from app.services import analytics_service

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/summary", response_model=AnalyticsSummary, summary="Full analytics summary")
def get_summary(db: Session = Depends(get_db)):
    """Returns all analytics data in a single request — ideal for dashboard initial load."""
    return analytics_service.get_analytics_summary(db)


@router.get("/categories", summary="Issue category distribution")
def get_categories(db: Session = Depends(get_db)):
    data = analytics_service.get_analytics_summary(db)
    return data["categories"]


@router.get("/priorities", summary="Priority distribution")
def get_priorities(db: Session = Depends(get_db)):
    data = analytics_service.get_analytics_summary(db)
    return data["priorities"]


@router.get("/departments", summary="Department-wise ticket counts")
def get_departments(db: Session = Depends(get_db)):
    data = analytics_service.get_analytics_summary(db)
    return data["departments"]


@router.get("/trends", summary="Daily ticket trend (last 30 days)")
def get_trends(db: Session = Depends(get_db)):
    data = analytics_service.get_analytics_summary(db)
    return data["daily_trend"]
