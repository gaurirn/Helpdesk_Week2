"""
SQLAlchemy ORM model for the Ticket entity.
Maps to the 'tickets' table in the SQLite/PostgreSQL database.
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, Enum
from sqlalchemy.sql import func
import enum

from app.database.connection import Base


class Priority(str, enum.Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"
    CRITICAL = "Critical"


class Status(str, enum.Enum):
    OPEN = "Open"
    IN_PROGRESS = "In Progress"
    RESOLVED = "Resolved"
    CLOSED = "Closed"


class Category(str, enum.Enum):
    VPN_ISSUE = "VPN Issue"
    PASSWORD_RESET = "Password Reset"
    SOFTWARE_INSTALLATION = "Software Installation"
    LAPTOP_ISSUE = "Laptop Issue"
    EMAIL_ACCESS = "Email Access"
    NETWORK_CONNECTIVITY = "Network Connectivity"
    HARDWARE_REQUEST = "Hardware Request"


class Ticket(Base):
    """
    Core ticket model representing a support request.
    """
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    ticket_number = Column(String(20), unique=True, index=True, nullable=False)

    # Requestor information
    employee_name = Column(String(100), nullable=False)
    department = Column(String(100), nullable=False)

    # Issue details
    issue_category = Column(String(50), nullable=False)
    description = Column(Text, nullable=False)
    priority = Column(String(20), nullable=False, default="Medium")
    status = Column(String(20), nullable=False, default="Open")

    # Resolution
    resolution_notes = Column(Text, nullable=True)
    resolved_at = Column(DateTime, nullable=True)

    # Timestamps
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now(), nullable=False)

    def __repr__(self):
        return f"<Ticket #{self.ticket_number} [{self.status}] - {self.issue_category}>"
