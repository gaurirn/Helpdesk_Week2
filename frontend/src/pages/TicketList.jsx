/**
 * All Tickets page — table with filters, pagination, and delete confirmation.
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { Plus, AlertTriangle } from 'lucide-react'
import { useTickets } from '../hooks/useTickets'
import { ticketsApi } from '../services/api'
import TicketTable from '../components/tickets/TicketTable'
import FilterBar from '../components/tickets/FilterBar'
import Modal from '../components/ui/Modal'
import EmptyState from '../components/ui/EmptyState'
import { SkeletonTable } from '../components/ui/Skeleton'
import { Ticket } from 'lucide-react'

export default function TicketList() {
  const navigate = useNavigate()
  const { tickets, total, totalPages, loading, error, filters, updateFilters, setPage, refresh } = useTickets()
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await ticketsApi.delete(deleteTarget.id)
      toast.success(`Ticket ${deleteTarget.ticket_number} deleted`)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">All Tickets</h1>
          <p className="page-subtitle">{total} ticket{total !== 1 ? 's' : ''} found</p>
        </div>
        <button onClick={() => navigate('/tickets/new')} className="btn-primary text-sm">
          <Plus size={15} /> New Ticket
        </button>
      </div>

      {/* Filters */}
      <div className="card py-4">
        <FilterBar filters={filters} onChange={updateFilters} />
      </div>

      {/* Content */}
      {error ? (
        <div className="card text-center py-12">
          <p className="text-red-500 font-medium">{error}</p>
          <button onClick={refresh} className="btn-secondary mt-3 text-sm">Retry</button>
        </div>
      ) : loading ? (
        <div className="card"><SkeletonTable rows={8} /></div>
      ) : tickets.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Ticket}
            title="No tickets found"
            description="Try adjusting your filters or create a new support ticket."
            action={<button onClick={() => navigate('/tickets/new')} className="btn-primary">Create Ticket</button>}
          />
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <TicketTable tickets={tickets} onDelete={setDeleteTarget} />
        </div>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-gray-500 text-xs">Page {filters.page} of {totalPages}</p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(filters.page - 1)}
              disabled={filters.page <= 1}
              className="btn-secondary text-xs disabled:opacity-40"
            >← Prev</button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${
                  p === filters.page ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}
              >{p}</button>
            ))}
            <button
              onClick={() => setPage(filters.page + 1)}
              disabled={filters.page >= totalPages}
              className="btn-secondary text-xs disabled:opacity-40"
            >Next →</button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Ticket" size="sm">
        <div className="text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center mx-auto">
            <AlertTriangle size={24} className="text-red-500" />
          </div>
          <div>
            <p className="font-semibold text-gray-800">Are you sure?</p>
            <p className="text-sm text-gray-500 mt-1">
              Ticket <strong className="font-mono">{deleteTarget?.ticket_number}</strong> will be permanently deleted.
            </p>
          </div>
          <div className="flex gap-3 justify-center">
            <button onClick={() => setDeleteTarget(null)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={handleDelete} disabled={deleting} className="btn-danger text-sm">
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
