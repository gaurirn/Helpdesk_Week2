/**
 * Root application component — defines all routes.
 */
import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Dashboard    from './pages/Dashboard'
import TicketList   from './pages/TicketList'
import TicketDetail from './pages/TicketDetail'
import CreateTicket from './pages/CreateTicket'
import EditTicket   from './pages/EditTicket'
import Analytics    from './pages/Analytics'
import Search       from './pages/Search'

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/"                    element={<Dashboard />} />
        <Route path="/tickets"             element={<TicketList />} />
        <Route path="/tickets/new"         element={<CreateTicket />} />
        <Route path="/tickets/:id"         element={<TicketDetail />} />
        <Route path="/tickets/:id/edit"    element={<EditTicket />} />
        <Route path="/analytics"           element={<Analytics />} />
        <Route path="/search"              element={<Search />} />
        <Route path="*"                    element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
