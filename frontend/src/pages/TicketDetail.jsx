/**
 * Ticket Detail page — full ticket view with inline status update.
 */
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'
import {
  ArrowLeft, Pencil, Trash2, CheckCircle2, Clock,
  User, Building2, Tag, AlignLeft, FileText, AlertTriangle,
} from 'lucide-react'
import { ticketsApi } from '../services/api'
import { PriorityBadge, StatusBadge } from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import { formatDateTime, timeAgo, CATEGORY_ICONS, STATUSES } from '../utils/helpers'

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-gray-50 last:border-0">
      <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 mt-0.5">
        <Icon size={14} className="text-gray-500" />
      </div>
      <div>
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{label}</p>
        <p className="text-sm text-gray-800 mt-0.5">{value}</p>
      </div>
    </div>
  )
}

export default function TicketDetail() {
  const { id }     = useParams()
  const navigate   = useNavigate()
  const [ticket, setTicket]       = useState(null)
  const [loading, setLoading]     = useState(true)
  const [showDelete, setShowDelete] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  useEffect(() => {
    ticketsApi.getById(id)
      .then(setTicket)
      .catch(() => toast.error('Ticket not found'))
      .finally(() => setLoading(false))
  }, [id])

  const handleStatusChange = async (newStatus) => {
    setUpdatingStatus(true)
    try {
      const updated = await ticketsApi.update(id, { status: newStatus })
      setTicket(updated)
      toast.success(`Status updated to "${newStatus}"`)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleDelete = async () => {
    try {
      await ticketsApi.delete(id)
      toast.success('Ticket deleted')
      navigate('/tickets')
    } catch (err) {
      toast.error(err.message)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="skeleton h-8 w-48 rounded-xl" />
        <div className="card space-y-3">
          {Array.from({length:6}).map((_,i) => <div key={i} className="skeleton h-4 rounded w-full" />)}
        </div>
      </div>
    )
  }

  if (!ticket) return (
    <div className="card text-center py-16">
      <p className="text-gray-500">Ticket not found.</p>
      <button onClick={() => navigate('/tickets')} className="btn-primary mt-4 text-sm">Back to Tickets</button>
    </div>
  )

  return (
    <div className="space-y-5 animate-fade-in max-w-4xl">
      {/* Top bar */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl text-gray-500 hover:bg-white hover:shadow-sm transition-all">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm font-bold text-brand-600">{ticket.ticket_number}</span>
            <PriorityBadge priority={ticket.priority} />
            <StatusBadge status={ticket.status} />
          </div>
          <p className="text-xs text-gray-400 mt-0.5">Created {timeAgo(ticket.created_at)}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => navigate(`/tickets/${id}/edit`)} className="btn-secondary text-xs">
            <Pencil size={13} /> Edit
          </button>
          <button onClick={() => setShowDelete(true)} className="btn-danger text-xs">
            <Trash2 size={13} /> Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main details */}
        <div className="lg:col-span-2 space-y-4">
          {/* Issue card */}
          <div className="card">
            <h2 className="text-sm font-semibold text-gray-800 mb-4">Issue Details</h2>
            <InfoRow icon={User}      label="Employee"   value={ticket.employee_name} />
            <InfoRow icon={Building2} label="Department" value={ticket.department} />
            <InfoRow icon={Tag}       label="Category"
              value={`${CATEGORY_ICONS[ticket.issue_category] || ''} ${ticket.issue_category}`}
            />
            <div className="flex items-start gap-3 py-3">
              <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 mt-0.5">
                <AlignLeft size={14} className="text-gray-500" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Description</p>
                <p className="text-sm text-gray-800 mt-0.5 leading-relaxed">{ticket.description}</p>
              </div>
            </div>
          </div>

          {/* Resolution */}
          {ticket.resolution_notes && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card border-l-4 border-emerald-400">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 size={16} className="text-emerald-500" />
                <h2 className="text-sm font-semibold text-gray-800">Resolution</h2>
                {ticket.resolved_at && (
                  <span className="ml-auto text-xs text-gray-400">{formatDateTime(ticket.resolved_at)}</span>
                )}
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">{ticket.resolution_notes}</p>
            </motion.div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Status update */}
          <div className="card">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Update Status</h3>
            <div className="space-y-2">
              {STATUSES.map(s => (
                <button
                  key={s}
                  onClick={() => handleStatusChange(s)}
                  disabled={updatingStatus || ticket.status === s}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                    ticket.status === s
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  } disabled:opacity-60`}
                >
                  {ticket.status === s ? '✓ ' : ''}{s}
                </button>
              ))}
            </div>
          </div>

          {/* Metadata */}
          <div className="card">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Metadata</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-400">Created</dt>
                <dd className="text-gray-700 font-medium text-xs text-right">{formatDateTime(ticket.created_at)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-400">Updated</dt>
                <dd className="text-gray-700 font-medium text-xs text-right">{formatDateTime(ticket.updated_at)}</dd>
              </div>
              {ticket.resolved_at && (
                <div className="flex justify-between">
                  <dt className="text-gray-400">Resolved</dt>
                  <dd className="text-emerald-600 font-medium text-xs text-right">{formatDateTime(ticket.resolved_at)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-gray-400">Ticket ID</dt>
                <dd className="text-gray-700 font-mono text-xs">#{ticket.id}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Delete modal */}
      <Modal open={showDelete} onClose={() => setShowDelete(false)} title="Delete Ticket" size="sm">
        <div className="text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center mx-auto">
            <AlertTriangle size={24} className="text-red-500" />
          </div>
          <p className="text-sm text-gray-600">
            This will permanently delete <strong className="font-mono">{ticket.ticket_number}</strong>.
          </p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => setShowDelete(false)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={handleDelete} className="btn-danger text-sm">Delete</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
