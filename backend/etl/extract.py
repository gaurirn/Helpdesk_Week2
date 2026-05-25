"""
ETL Step 1 — Extract
Reads the raw CSV dataset and returns a pandas DataFrame.
"""
import logging
import pandas as pd
from pathlib import Path

logger = logging.getLogger(__name__)

DATASETS_DIR = Path(__file__).parent / "datasets"
RAW_FILE = DATASETS_DIR / "tickets_raw.csv"


def extract(filepath: Path = RAW_FILE) -> pd.DataFrame:
    """
    Load the raw ticket CSV into a DataFrame.

    Args:
        filepath: Path to the CSV file (defaults to datasets/tickets_raw.csv)

    Returns:
        Raw DataFrame with all original columns.
    """
    if not filepath.exists():
        raise FileNotFoundError(f"Dataset not found: {filepath}\nRun: python etl/generate_data.py")

    df = pd.read_csv(filepath, parse_dates=["created_at", "resolved_at"])
    logger.info(f"[EXTRACT] Loaded {len(df)} rows from {filepath.name}")
    logger.info(f"[EXTRACT] Columns: {list(df.columns)}")
    logger.info(f"[EXTRACT] Date range: {df['created_at'].min()} → {df['created_at'].max()}")

    return df


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(levelname)s  %(message)s")
    df = extract()
    print(df.head())
    print(f"\nShape: {df.shape}")
