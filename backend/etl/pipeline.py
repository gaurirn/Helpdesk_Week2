"""
ETL Pipeline Orchestrator
Runs Extract → Transform → Load in sequence with logging and timing.

Usage:
    python etl/pipeline.py               # run ETL, skip DB seed
    python etl/pipeline.py --seed-db     # run ETL + seed SQLite DB
"""
import argparse
import logging
import sys
import time
from pathlib import Path
from datetime import datetime

# ── Configure logging ──────────────────────────────────────────────────────────
LOG_DIR = Path(__file__).parent / "logs"
LOG_DIR.mkdir(exist_ok=True)
log_filename = LOG_DIR / f"etl_{datetime.now().strftime('%Y%m%d_%H%M%S')}.log"

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(message)s",
    datefmt="%H:%M:%S",
    handlers=[
        logging.StreamHandler(open(sys.stdout.fileno(), mode='w', encoding='utf-8', closefd=False)),
        logging.FileHandler(log_filename, encoding="utf-8"),
    ],
)
logger = logging.getLogger("etl.pipeline")


def run_pipeline(seed_db: bool = False):
    """Run the full ETL pipeline."""
    logger.info("=" * 60)
    logger.info("  HELPDESK ETL PIPELINE — START")
    logger.info("=" * 60)
    pipeline_start = time.time()

    # ── Step 1: Extract ────────────────────────────────────────────────────────
    logger.info("\n[STEP 1/3] EXTRACT")
    t = time.time()
    from extract import extract
    df_raw = extract()
    logger.info(f"  ✓ Extracted {len(df_raw)} rows  ({time.time()-t:.2f}s)")

    # ── Step 2: Transform ──────────────────────────────────────────────────────
    logger.info("\n[STEP 2/3] TRANSFORM")
    t = time.time()
    from transform import transform
    df_clean = transform(df_raw)
    logger.info(f"  ✓ Transformed → {len(df_clean)} rows  ({time.time()-t:.2f}s)")

    # ── Step 3: Load ───────────────────────────────────────────────────────────
    logger.info(f"\n[STEP 3/3] LOAD  (seed_db={seed_db})")
    t = time.time()
    from load import load
    summary = load(df_clean, seed_database=seed_db)
    logger.info(f"  ✓ Loaded reports  ({time.time()-t:.2f}s)")

    # ── Summary ────────────────────────────────────────────────────────────────
    elapsed = time.time() - pipeline_start
    logger.info("\n" + "=" * 60)
    logger.info("  PIPELINE COMPLETE")
    logger.info(f"  Total time : {elapsed:.2f}s")
    logger.info(f"  Total rows : {summary['total_tickets']}")
    logger.info(f"  Open       : {summary['open']}")
    logger.info(f"  Resolved   : {summary['resolved']}")
    logger.info(f"  Closed     : {summary['closed']}")
    logger.info(f"  Avg resolve: {summary['avg_resolution_hours']}h")
    logger.info(f"  Quality OK : {summary['data_quality_ok_pct']}%")
    logger.info("=" * 60)
    logger.info(f"  Log saved → {log_filename}")

    return summary


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Run the Helpdesk ETL pipeline")
    parser.add_argument("--seed-db", action="store_true", help="Seed cleaned data into helpdesk.db")
    args = parser.parse_args()

    run_pipeline(seed_db=args.seed_db)
