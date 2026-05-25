"""
Utility functions used across the application.
"""
import random
import string
from datetime import datetime


def generate_ticket_number() -> str:
    """
    Generate a unique, human-readable ticket number.
    Format: TKT-YYYYMMDD-XXXXX  (e.g., TKT-20240522-A3F9K)
    """
    date_str = datetime.now().strftime("%Y%m%d")
    suffix = "".join(random.choices(string.ascii_uppercase + string.digits, k=5))
    return f"TKT-{date_str}-{suffix}"
