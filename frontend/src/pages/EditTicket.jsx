/**
 * Edit Ticket page — pre-fills the form with existing ticket data.
 */
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { ArrowLeft } from 'lucide-react'
import { ticketsApi } from '../services/api'
import TicketForm from '../components/tickets/TicketForm'

export default function EditTicket() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [ticket, setTicket] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    ticketsApi.getById(id).then(setTicket).catch(() => {
      toast.error('Ticket not found')
      navigate('/tickets')
    })
  }, [id])

  const handleSubmit = async (data) => {
    setLoading(true)
    try {
      await ticketsApi.update(id, data)
      toast.success('Ticket updated')
      navigate(`/tickets/${id}`)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!ticket) return <div className="card animate-pulse h-48" />

  return (
    <div className="max-w-2xl animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl text-gray-500 hover:bg-white hover:shadow-sm transition-all">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="page-title">Edit Ticket</h1>
          <p className="page-subtitle font-mono text-xs">{ticket.ticket_number}</p>
        </div>
      </div>
      <div className="card">
        <TicketForm
          defaultValues={{
            employee_name: ticket.employee_name,
            department: ticket.department,
            issue_category: ticket.issue_category,
            description: ticket.description,
            priority: ticket.priority,
            status: ticket.status,
            resolution_notes: ticket.resolution_notes || '',
          }}
          onSubmit={handleSubmit}
          isLoading={loading}
          mode="edit"
        />
      </div>
    </div>
  )
}
