"""
ETL Step 2 — Transform
Cleans, normalises, and enriches the raw ticket DataFrame.

Transformations applied:
  1. Drop exact duplicate rows
  2. Strip whitespace from string columns
  3. Normalise priority / status / category casing
  4. Fill missing resolution_notes with "N/A"
  5. Derive resolution_hours (float) from created_at → resolved_at
  6. Derive is_resolved boolean flag
  7. Add day_of_week and week_number derived columns
  8. Validate required fields — flag invalid rows in 'data_quality_flag'
"""
import logging
import pandas as pd
import numpy as np

logger = logging.getLogger(__name__)

# Canonical mappings for normalisation (lowercase input → proper case output)
PRIORITY_MAP = {
    "low": "Low", "medium": "Medium", "high": "High", "critical": "Critical",
    "urgent": "High",    # handle common synonyms
    "normal": "Medium",
}
STATUS_MAP = {
    "open": "Open", "in progress": "In Progress", "in-progress": "In Progress",
    "resolved": "Resolved", "closed": "Closed", "done": "Resolved",
    "pending": "Open",
}
CATEGORY_MAP = {
    "vpn issue": "VPN Issue",
    "vpn": "VPN Issue",
    "password reset": "Password Reset",
    "software installation": "Software Installation",
    "software install": "Software Installation",
    "laptop issue": "Laptop Issue",
    "laptop": "Laptop Issue",
    "email access": "Email Access",
    "email": "Email Access",
    "network connectivity": "Network Connectivity",
    "network": "Network Connectivity",
    "hardware request": "Hardware Request",
    "hardware": "Hardware Request",
}


def _normalise_column(series: pd.Series, mapping: dict) -> pd.Series:
    """Map values via a lookup dict (case-insensitive). Unknown values kept as-is."""
    return series.str.strip().str.lower().map(lambda v: mapping.get(v, v))


def transform(df: pd.DataFrame) -> pd.DataFrame:
    """
    Apply all cleaning and enrichment steps.

    Args:
        df: Raw DataFrame from extract step

    Returns:
        Cleaned and enriched DataFrame
    """
    original_count = len(df)
    logger.info(f"[TRANSFORM] Starting with {original_count} rows")

    # ── 1. Drop exact duplicates ───────────────────────────────────────────────
    df = df.drop_duplicates()
    logger.info(f"[TRANSFORM] After dedup: {len(df)} rows (removed {original_count - len(df)})")

    # ── 2. Strip whitespace ────────────────────────────────────────────────────
    str_cols = df.select_dtypes(include="object").columns
    df[str_cols] = df[str_cols].apply(lambda c: c.str.strip())

    # ── 3. Normalise categorical columns ──────────────────────────────────────
    df["priority"] = _normalise_column(df["priority"], PRIORITY_MAP)
    df["status"] = _normalise_column(df["status"], STATUS_MAP)
    df["issue_category"] = _normalise_column(df["issue_category"], CATEGORY_MAP)

    # ── 4. Fill missing resolution notes ──────────────────────────────────────
    df["resolution_notes"] = df["resolution_notes"].fillna("N/A").replace("", "N/A")

    # ── 5. Resolution time in hours ───────────────────────────────────────────
    df["resolution_hours"] = np.where(
        df["resolved_at"].notna(),
        (df["resolved_at"] - df["created_at"]).dt.total_seconds() / 3600,
        np.nan,
    )

    # ── 6. Boolean resolution flag ────────────────────────────────────────────
    df["is_resolved"] = df["status"].isin(["Resolved", "Closed"])

    # ── 7. Derived time features ──────────────────────────────────────────────
    df["created_date"] = df["created_at"].dt.date
    df["day_of_week"] = df["created_at"].dt.day_name()
    df["week_number"] = df["created_at"].dt.isocalendar().week.astype(int)
    df["month"] = df["created_at"].dt.strftime("%Y-%m")

    # ── 8. Data quality flag ──────────────────────────────────────────────────
    required_cols = ["employee_name", "department", "issue_category", "description", "priority", "status"]
    missing_mask = df[required_cols].isnull().any(axis=1) | (df[required_cols] == "").any(axis=1)
    df["data_quality_flag"] = np.where(missing_mask, "INCOMPLETE", "OK")
    flagged = missing_mask.sum()
    if flagged:
        logger.warning(f"[TRANSFORM] {flagged} rows flagged as INCOMPLETE")

    logger.info(f"[TRANSFORM] Done. Final shape: {df.shape}")
    return df


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s  %(message)s")
    from extract import extract
    raw = extract()
    clean = transform(raw)
    print(clean[["ticket_number", "priority", "status", "resolution_hours", "day_of_week"]].head(10))
    print(f"\nData quality distribution:\n{clean['data_quality_flag'].value_counts()}")
