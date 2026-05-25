/**
 * Top navigation bar — breadcrumb, search shortcut, and user info.
 */
import { useLocation, useNavigate } from 'react-router-dom'
import { Menu, Bell, Search, Plus } from 'lucide-react'

const ROUTE_LABELS = {
  '/':          'Dashboard',
  '/tickets':   'All Tickets',
  '/tickets/new': 'New Ticket',
  '/search':    'Search',
  '/analytics': 'Analytics',
}

export default function Navbar({ onMenuClick }) {
  const location = useLocation()
  const navigate = useNavigate()
  const isTicketDetail = location.pathname.match(/^\/tickets\/\d+/)
  const label = isTicketDetail ? 'Ticket Detail' : (ROUTE_LABELS[location.pathname] || 'Helpdesk')

  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center px-4 sm:px-6 gap-4 shrink-0">
      {/* Mobile hamburger */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
      >
        <Menu size={20} />
      </button>

      {/* Page title */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <span className="text-gray-300">HelpDesk</span>
        <span className="text-gray-300">/</span>
        <span className="font-semibold text-gray-800">{label}</span>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => navigate('/search')}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-sm text-gray-400 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
        >
          <Search size={14} />
          <span>Search...</span>
          <kbd className="ml-2 text-[10px] font-mono bg-white border border-gray-200 px-1.5 py-0.5 rounded">⌘K</kbd>
        </button>

        <button className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <button
          onClick={() => navigate('/tickets/new')}
          className="btn-primary text-xs px-3 py-1.5"
        >
          <Plus size={14} />
          <span className="hidden sm:inline">New Ticket</span>
        </button>
      </div>
    </header>
  )
}
