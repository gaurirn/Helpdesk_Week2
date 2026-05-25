/**
 * Create Ticket page — clean form with success redirect.
 */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { ArrowLeft, Ticket } from 'lucide-react'
import { ticketsApi } from '../services/api'
import TicketForm from '../components/tickets/TicketForm'

export default function CreateTicket() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (data) => {
    setLoading(true)
    try {
      const ticket = await ticketsApi.create({ ...data, status: 'Open' })
      toast.success(`Ticket ${ticket.ticket_number} created!`)
      navigate(`/tickets/${ticket.id}`)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl text-gray-500 hover:bg-white hover:shadow-sm transition-all">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="page-title">New Support Ticket</h1>
          <p className="page-subtitle">Fill in the details to submit a support request</p>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card">
        {/* Decorative banner */}
        <div className="flex items-center gap-3 mb-6 pb-5 border-b border-gray-100">
          <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center">
            <Ticket size={20} className="text-brand-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">Create Ticket</p>
            <p className="text-xs text-gray-400">All fields marked * are required</p>
          </div>
        </div>
        <TicketForm onSubmit={handleSubmit} isLoading={loading} mode="create" />
      </motion.div>
    </div>
  )
}
