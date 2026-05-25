/**
 * Elegant ticket table with sortable columns, badges, and row actions.
 */
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, Pencil, Trash2, ArrowUpDown } from 'lucide-react'
import { PriorityBadge, StatusBadge } from '../ui/Badge'
import { formatDate, timeAgo, truncate, CATEGORY_ICONS } from '../../utils/helpers'

export default function TicketTable({ tickets, onDelete }) {
  const navigate = useNavigate()

  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-100">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            {['Ticket #', 'Requestor', 'Category', 'Priority', 'Status', 'Created', 'Actions'].map(h => (
              <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50 bg-white">
          {tickets.map((ticket, i) => (
            <motion.tr
              key={ticket.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="group hover:bg-gray-50/80 transition-colors"
            >
              {/* Ticket number */}
              <td className="px-4 py-3.5 whitespace-nowrap">
                <button
                  onClick={() => navigate(`/tickets/${ticket.id}`)}
                  className="font-mono text-xs font-semibold text-brand-600 hover:text-brand-700 hover:underline"
                >
                  {ticket.ticket_number}
                </button>
              </td>

              {/* Requestor + dept */}
              <td className="px-4 py-3.5">
                <p className="font-medium text-gray-800">{ticket.employee_name}</p>
                <p className="text-xs text-gray-400">{ticket.department}</p>
              </td>

              {/* Category */}
              <td className="px-4 py-3.5 whitespace-nowrap">
                <span className="flex items-center gap-1.5 text-gray-700">
                  <span>{CATEGORY_ICONS[ticket.issue_category]}</span>
                  <span className="text-xs">{ticket.issue_category}</span>
                </span>
              </td>

              {/* Priority */}
              <td className="px-4 py-3.5">
                <PriorityBadge priority={ticket.priority} />
              </td>

              {/* Status */}
              <td className="px-4 py-3.5">
                <StatusBadge status={ticket.status} />
              </td>

              {/* Created */}
              <td className="px-4 py-3.5 whitespace-nowrap">
                <p className="text-gray-700">{formatDate(ticket.created_at)}</p>
                <p className="text-xs text-gray-400">{timeAgo(ticket.created_at)}</p>
              </td>

              {/* Actions */}
              <td className="px-4 py-3.5">
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => navigate(`/tickets/${ticket.id}`)}
                    title="View"
                    className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-brand-600 transition-colors"
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    onClick={() => navigate(`/tickets/${ticket.id}/edit`)}
                    title="Edit"
                    className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-amber-600 transition-colors"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => onDelete(ticket)}
                    title="Delete"
                    className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
