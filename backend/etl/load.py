"""
ETL Step 3 — Load
Persists cleaned data and pre-aggregated analytics reports.

Outputs:
  - etl/cleaned/tickets_clean.csv          Raw cleaned records
  - etl/reports/category_stats.csv         Issues per category
  - etl/reports/priority_stats.csv         Issues per priority
  - etl/reports/department_stats.csv       Issues per department
  - etl/reports/daily_trend.csv            Daily ticket volume
  - etl/reports/resolution_time.csv        Avg resolution hours per category
  - etl/reports/summary.json               KPI snapshot
  - Optionally seeds the SQLite database
"""
import json
import logging
import pandas as pd
import numpy as np
from pathlib import Path

logger = logging.getLogger(__name__)

BASE_DIR = Path(__file__).parent
CLEANED_DIR = BASE_DIR / "cleaned"
REPORTS_DIR = BASE_DIR / "reports"


def _save(df: pd.DataFrame, path: Path, label: str):
    path.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(path, index=False)
    logger.info(f"[LOAD] Saved {label} ({len(df)} rows) → {path.name}")


def load(df: pd.DataFrame, seed_database: bool = False):
    """
    Save all outputs. Optionally seed the SQLite database.

    Args:
        df:             Cleaned DataFrame from transform step
        seed_database:  If True, upsert records into helpdesk.db
    """
    CLEANED_DIR.mkdir(parents=True, exist_ok=True)
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)

    # ── Cleaned records ────────────────────────────────────────────────────────
    _save(df, CLEANED_DIR / "tickets_clean.csv", "cleaned tickets")

    # ── Category stats ─────────────────────────────────────────────────────────
    cat_stats = (
        df.groupby("issue_category")
        .agg(ticket_count=("ticket_number", "count"),
             resolved_count=("is_resolved", "sum"),
             avg_resolution_hours=("resolution_hours", "mean"))
        .reset_index()
        .sort_values("ticket_count", ascending=False)
    )
    cat_stats["avg_resolution_hours"] = cat_stats["avg_resolution_hours"].round(1)
    _save(cat_stats, REPORTS_DIR / "category_stats.csv", "category stats")

    # ── Priority stats ─────────────────────────────────────────────────────────
    pri_stats = (
        df.groupby("priority")
        .agg(ticket_count=("ticket_number", "count"))
        .reset_index()
        .sort_values("ticket_count", ascending=False)
    )
    _save(pri_stats, REPORTS_DIR / "priority_stats.csv", "priority stats")

    # ── Department stats ───────────────────────────────────────────────────────
    dept_stats = (
        df.groupby("department")
        .agg(ticket_count=("ticket_number", "count"),
             resolved_count=("is_resolved", "sum"))
        .reset_index()
        .sort_values("ticket_count", ascending=False)
    )
    _save(dept_stats, REPORTS_DIR / "department_stats.csv", "department stats")

    # ── Daily trend ────────────────────────────────────────────────────────────
    daily = (
        df.groupby("created_date")
        .agg(ticket_count=("ticket_number", "count"))
        .reset_index()
        .rename(columns={"created_date": "date"})
        .sort_values("date")
    )
    _save(daily, REPORTS_DIR / "daily_trend.csv", "daily trend")

    # ── Resolution time by category ────────────────────────────────────────────
    res_time = (
        df[df["resolution_hours"].notna()]
        .groupby("issue_category")
        .agg(avg_hours=("resolution_hours", "mean"),
             min_hours=("resolution_hours", "min"),
             max_hours=("resolution_hours", "max"),
             resolved_count=("ticket_number", "count"))
        .reset_index()
    )
    res_time = res_time.round(1)
    _save(res_time, REPORTS_DIR / "resolution_time.csv", "resolution time")

    # ── Summary KPI JSON ──────────────────────────────────────────────────────
    summary = {
        "total_tickets": int(len(df)),
        "open": int((df["status"] == "Open").sum()),
        "in_progress": int((df["status"] == "In Progress").sum()),
        "resolved": int((df["status"] == "Resolved").sum()),
        "closed": int((df["status"] == "Closed").sum()),
        "critical": int((df["priority"] == "Critical").sum()),
        "resolution_rate_pct": round(df["is_resolved"].mean() * 100, 1),
        "avg_resolution_hours": round(df["resolution_hours"].mean(), 1) if df["resolution_hours"].notna().any() else None,
        "top_category": str(cat_stats.iloc[0]["issue_category"]) if len(cat_stats) else None,
        "top_department": str(dept_stats.iloc[0]["department"]) if len(dept_stats) else None,
        "data_quality_ok_pct": round((df["data_quality_flag"] == "OK").mean() * 100, 1),
    }
    summary_path = REPORTS_DIR / "summary.json"
    summary_path.write_text(json.dumps(summary, indent=2))
    logger.info(f"[LOAD] Saved KPI summary → {summary_path.name}")

    # ── Optional DB seed ──────────────────────────────────────────────────────
    if seed_database:
        _seed_database(df)

    return summary


def _seed_database(df: pd.DataFrame):
    """Insert cleaned tickets into the SQLite helpdesk.db (skips existing records)."""
    import sys
    sys.path.insert(0, str(BASE_DIR.parent))

    try:
        from sqlalchemy.orm import Session
        from app.database.connection import engine, init_db
        from app.models.ticket import Ticket

        init_db()

        with Session(engine) as session:
            existing = {t.ticket_number for t in session.query(Ticket.ticket_number).all()}
            new_rows = df[~df["ticket_number"].isin(existing)]
            inserted = 0
            for _, row in new_rows.iterrows():
                ticket = Ticket(
                    ticket_number=row["ticket_number"],
                    employee_name=row["employee_name"],
                    department=row["department"],
                    issue_category=row["issue_category"],
                    description=row["description"],
                    priority=row["priority"],
                    status=row["status"],
                    resolution_notes=row["resolution_notes"] if row["resolution_notes"] != "N/A" else None,
                    created_at=row["created_at"],
                    resolved_at=row["resolved_at"] if pd.notna(row.get("resolved_at")) else None,
                )
                session.add(ticket)
                inserted += 1
            session.commit()
            logger.info(f"[LOAD] Seeded {inserted} tickets into helpdesk.db")
    except Exception as e:
        logger.error(f"[LOAD] DB seed failed: {e}")


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s  %(message)s")
    from extract import extract
    from transform import transform
    raw = extract()
    clean = transform(raw)
    summary = load(clean, seed_database=False)
    print("\n── KPI Summary ──")
    for k, v in summary.items():
        print(f"  {k}: {v}")
