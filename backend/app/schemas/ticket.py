"""
Pydantic schemas for request/response validation.
Keeps API contracts clean and separate from ORM models.
"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, field_validator


# ─── Shared base fields ────────────────────────────────────────────────────────

class TicketBase(BaseModel):
    employee_name: str = Field(..., min_length=2, max_length=100, description="Full name of the employee")
    department: str = Field(..., min_length=2, max_length=100, description="Employee's department")
    issue_category: str = Field(..., description="Category of the issue")
    description: str = Field(..., min_length=10, description="Detailed description of the issue")
    priority: str = Field(default="Medium", description="Ticket priority level")
    status: str = Field(default="Open", description="Current ticket status")
    resolution_notes: Optional[str] = Field(None, description="Notes added when resolving the ticket")

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, v):
        allowed = ["Low", "Medium", "High", "Critical"]
        if v not in allowed:
            raise ValueError(f"Priority must be one of: {allowed}")
        return v

    @field_validator("status")
    @classmethod
    def validate_status(cls, v):
        allowed = ["Open", "In Progress", "Resolved", "Closed"]
        if v not in allowed:
            raise ValueError(f"Status must be one of: {allowed}")
        return v

    @field_validator("issue_category")
    @classmethod
    def validate_category(cls, v):
        allowed = [
            "VPN Issue", "Password Reset", "Software Installation",
            "Laptop Issue", "Email Access", "Network Connectivity", "Hardware Request"
        ]
        if v not in allowed:
            raise ValueError(f"Category must be one of: {allowed}")
        return v


# ─── Create request ────────────────────────────────────────────────────────────

class TicketCreate(TicketBase):
    """Schema for POST /tickets — creates a new ticket."""
    pass


# ─── Update request ────────────────────────────────────────────────────────────

class TicketUpdate(BaseModel):
    """Schema for PUT /tickets/{id} — all fields optional for partial updates."""
    employee_name: Optional[str] = Field(None, min_length=2, max_length=100)
    department: Optional[str] = Field(None, min_length=2, max_length=100)
    issue_category: Optional[str] = None
    description: Optional[str] = Field(None, min_length=10)
    priority: Optional[str] = None
    status: Optional[str] = None
    resolution_notes: Optional[str] = None

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, v):
        if v is not None:
            allowed = ["Low", "Medium", "High", "Critical"]
            if v not in allowed:
                raise ValueError(f"Priority must be one of: {allowed}")
        return v

    @field_validator("status")
    @classmethod
    def validate_status(cls, v):
        if v is not None:
            allowed = ["Open", "In Progress", "Resolved", "Closed"]
            if v not in allowed:
                raise ValueError(f"Status must be one of: {allowed}")
        return v


# ─── Response schema ───────────────────────────────────────────────────────────

class TicketResponse(TicketBase):
    """Schema returned by API responses — includes server-generated fields."""
    id: int
    ticket_number: str
    created_at: datetime
    updated_at: datetime
    resolved_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ─── Paginated list response ──────────────────────────────────────────────────

class PaginatedTickets(BaseModel):
    """Wrapper for paginated ticket list responses."""
    total: int
    page: int
    page_size: int
    total_pages: int
    items: List[TicketResponse]


# ─── Analytics schemas ─────────────────────────────────────────────────────────

class CategoryStat(BaseModel):
    category: str
    count: int

class PriorityStat(BaseModel):
    priority: str
    count: int

class DepartmentStat(BaseModel):
    department: str
    count: int

class TrendPoint(BaseModel):
    date: str
    count: int

class ResolutionStat(BaseModel):
    category: str
    avg_hours: float

class AnalyticsSummary(BaseModel):
    total_tickets: int
    open_tickets: int
    in_progress_tickets: int
    resolved_tickets: int
    closed_tickets: int
    critical_tickets: int
    avg_resolution_hours: Optional[float]
    categories: List[CategoryStat]
    priorities: List[PriorityStat]
    departments: List[DepartmentStat]
    daily_trend: List[TrendPoint]
    resolution_by_category: List[ResolutionStat]
