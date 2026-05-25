"""
Business logic layer for ticket operations.
Keeps routes thin and logic testable.
"""
from datetime import datetime
from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_, func

from app.models.ticket import Ticket
from app.schemas.ticket import TicketCreate, TicketUpdate
from app.utils.ticket_utils import generate_ticket_number


def get_tickets(
    db: Session,
    page: int = 1,
    page_size: int = 20,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    category: Optional[str] = None,
    department: Optional[str] = None,
    search: Optional[str] = None,
    sort_by: str = "created_at",
    sort_order: str = "desc",
):
    """
    Fetch paginated, filtered, and sorted tickets.
    """
    query = db.query(Ticket)

    # ── Apply filters ──────────────────────────────────────────────────────────
    if status:
        query = query.filter(Ticket.status == status)
    if priority:
        query = query.filter(Ticket.priority == priority)
    if category:
        query = query.filter(Ticket.issue_category == category)
    if department:
        query = query.filter(Ticket.department == department)
    if search:
        term = f"%{search}%"
        query = query.filter(
            or_(
                Ticket.employee_name.ilike(term),
                Ticket.description.ilike(term),
                Ticket.ticket_number.ilike(term),
                Ticket.department.ilike(term),
                Ticket.resolution_notes.ilike(term),
            )
        )

    # ── Sorting ────────────────────────────────────────────────────────────────
    sort_column = getattr(Ticket, sort_by, Ticket.created_at)
    if sort_order == "desc":
        query = query.order_by(sort_column.desc())
    else:
        query = query.order_by(sort_column.asc())

    # ── Pagination ─────────────────────────────────────────────────────────────
    total = query.count()
    offset = (page - 1) * page_size
    items = query.offset(offset).limit(page_size).all()
    total_pages = (total + page_size - 1) // page_size

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
        "items": items,
    }


def get_ticket_by_id(db: Session, ticket_id: int) -> Optional[Ticket]:
    """Fetch a single ticket by its primary key."""
    return db.query(Ticket).filter(Ticket.id == ticket_id).first()


def create_ticket(db: Session, ticket_data: TicketCreate) -> Ticket:
    """Create and persist a new support ticket."""
    ticket = Ticket(
        **ticket_data.model_dump(),
        ticket_number=generate_ticket_number(),
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return ticket


def update_ticket(db: Session, ticket_id: int, ticket_data: TicketUpdate) -> Optional[Ticket]:
    """
    Apply partial updates to an existing ticket.
    Automatically sets resolved_at when status becomes Resolved or Closed.
    """
    ticket = get_ticket_by_id(db, ticket_id)
    if not ticket:
        return None

    update_dict = ticket_data.model_dump(exclude_unset=True)

    # Auto-set resolved_at timestamp when ticket is resolved/closed
    if "status" in update_dict and update_dict["status"] in ("Resolved", "Closed"):
        if not ticket.resolved_at:
            update_dict["resolved_at"] = datetime.utcnow()

    for field, value in update_dict.items():
        setattr(ticket, field, value)

    db.commit()
    db.refresh(ticket)
    return ticket


def delete_ticket(db: Session, ticket_id: int) -> bool:
    """Delete a ticket. Returns True if deleted, False if not found."""
    ticket = get_ticket_by_id(db, ticket_id)
    if not ticket:
        return False
    db.delete(ticket)
    db.commit()
    return True
