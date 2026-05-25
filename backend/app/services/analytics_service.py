"""
Analytics service — aggregates ticket data for dashboard charts and KPIs.
All queries run directly on the live database (no separate reporting table needed
for this scale; ETL can pre-aggregate for larger datasets).
"""
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from datetime import datetime, timedelta

from app.models.ticket import Ticket


def get_analytics_summary(db: Session) -> dict:
    """
    Returns a complete analytics payload consumed by the frontend dashboard.
    """
    # ── Status counts ──────────────────────────────────────────────────────────
    status_counts = (
        db.query(Ticket.status, func.count(Ticket.id).label("count"))
        .group_by(Ticket.status)
        .all()
    )
    status_map = {s: c for s, c in status_counts}
    total = sum(status_map.values())

    # ── Category distribution ──────────────────────────────────────────────────
    categories = (
        db.query(Ticket.issue_category, func.count(Ticket.id).label("count"))
        .group_by(Ticket.issue_category)
        .order_by(func.count(Ticket.id).desc())
        .all()
    )

    # ── Priority distribution ─────────────────────────────────────────────────
    priorities = (
        db.query(Ticket.priority, func.count(Ticket.id).label("count"))
        .group_by(Ticket.priority)
        .order_by(func.count(Ticket.id).desc())
        .all()
    )

    # ── Department distribution ───────────────────────────────────────────────
    departments = (
        db.query(Ticket.department, func.count(Ticket.id).label("count"))
        .group_by(Ticket.department)
        .order_by(func.count(Ticket.id).desc())
        .limit(10)
        .all()
    )

    # ── Daily trend (last 30 days) ─────────────────────────────────────────────
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    daily_raw = (
        db.query(
            func.date(Ticket.created_at).label("date"),
            func.count(Ticket.id).label("count"),
        )
        .filter(Ticket.created_at >= thirty_days_ago)
        .group_by(func.date(Ticket.created_at))
        .order_by(func.date(Ticket.created_at))
        .all()
    )
    daily_trend = [{"date": str(row.date), "count": row.count} for row in daily_raw]

    # ── Average resolution time by category ──────────────────────────────────
    # Only includes tickets that have both created_at and resolved_at
    resolved_tickets = (
        db.query(Ticket)
        .filter(Ticket.resolved_at.isnot(None))
        .all()
    )

    category_hours: dict[str, list[float]] = {}
    for t in resolved_tickets:
        if t.resolved_at and t.created_at:
            hours = (t.resolved_at - t.created_at).total_seconds() / 3600
            category_hours.setdefault(t.issue_category, []).append(hours)

    resolution_by_category = [
        {"category": cat, "avg_hours": round(sum(hrs) / len(hrs), 1)}
        for cat, hrs in category_hours.items()
    ]

    # Global avg resolution time
    all_hours = [h for hrs in category_hours.values() for h in hrs]
    avg_resolution_hours = round(sum(all_hours) / len(all_hours), 1) if all_hours else None

    return {
        "total_tickets": total,
        "open_tickets": status_map.get("Open", 0),
        "in_progress_tickets": status_map.get("In Progress", 0),
        "resolved_tickets": status_map.get("Resolved", 0),
        "closed_tickets": status_map.get("Closed", 0),
        "critical_tickets": db.query(Ticket).filter(Ticket.priority == "Critical").count(),
        "avg_resolution_hours": avg_resolution_hours,
        "categories": [{"category": c, "count": n} for c, n in categories],
        "priorities": [{"priority": p, "count": n} for p, n in priorities],
        "departments": [{"department": d, "count": n} for d, n in departments],
        "daily_trend": daily_trend,
        "resolution_by_category": resolution_by_category,
    }
