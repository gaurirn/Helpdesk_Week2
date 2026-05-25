"""
Ticket CRUD routes.
GET /tickets           — paginated list with filters
GET /tickets/{id}      — single ticket
POST /tickets          — create ticket
PUT /tickets/{id}      — update ticket
DELETE /tickets/{id}   — delete ticket
"""
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import Optional

from app.database.connection import get_db
from app.schemas.ticket import TicketCreate, TicketUpdate, TicketResponse, PaginatedTickets
from app.services import ticket_service

router = APIRouter(prefix="/tickets", tags=["Tickets"])


@router.get("", response_model=PaginatedTickets, summary="List all tickets")
def list_tickets(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    status: Optional[str] = Query(None, description="Filter by status"),
    priority: Optional[str] = Query(None, description="Filter by priority"),
    category: Optional[str] = Query(None, description="Filter by issue category"),
    department: Optional[str] = Query(None, description="Filter by department"),
    search: Optional[str] = Query(None, description="Full-text search"),
    sort_by: str = Query("created_at", description="Field to sort by"),
    sort_order: str = Query("desc", description="asc or desc"),
    db: Session = Depends(get_db),
):
    return ticket_service.get_tickets(
        db, page, page_size, status, priority, category, department, search, sort_by, sort_order
    )


@router.get("/{ticket_id}", response_model=TicketResponse, summary="Get ticket by ID")
def get_ticket(ticket_id: int, db: Session = Depends(get_db)):
    ticket = ticket_service.get_ticket_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail=f"Ticket #{ticket_id} not found")
    return ticket


@router.post("", response_model=TicketResponse, status_code=status.HTTP_201_CREATED, summary="Create a new ticket")
def create_ticket(ticket_data: TicketCreate, db: Session = Depends(get_db)):
    return ticket_service.create_ticket(db, ticket_data)


@router.put("/{ticket_id}", response_model=TicketResponse, summary="Update a ticket")
def update_ticket(ticket_id: int, ticket_data: TicketUpdate, db: Session = Depends(get_db)):
    ticket = ticket_service.update_ticket(db, ticket_id, ticket_data)
    if not ticket:
        raise HTTPException(status_code=404, detail=f"Ticket #{ticket_id} not found")
    return ticket


@router.delete("/{ticket_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a ticket")
def delete_ticket(ticket_id: int, db: Session = Depends(get_db)):
    deleted = ticket_service.delete_ticket(db, ticket_id)
    if not deleted:
        raise HTTPException(status_code=404, detail=f"Ticket #{ticket_id} not found")
