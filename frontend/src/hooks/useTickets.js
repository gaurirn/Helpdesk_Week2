/**
 * Custom hook for fetching the ticket list with filters & pagination.
 */
import { useState, useEffect, useCallback } from 'react'
import { ticketsApi } from '../services/api'

export function useTickets(initialFilters = {}) {
  const [tickets, setTickets]   = useState([])
  const [total, setTotal]       = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const [filters, setFilters]   = useState({ page: 1, page_size: 20, ...initialFilters })

  const fetchTickets = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await ticketsApi.getAll(filters)
      setTickets(data.items)
      setTotal(data.total)
      setTotalPages(data.total_pages)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { fetchTickets() }, [fetchTickets])

  const updateFilters = (newFilters) =>
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }))

  const setPage = (page) => setFilters(prev => ({ ...prev, page }))

  return { tickets, total, totalPages, loading, error, filters, updateFilters, setPage, refresh: fetchTickets }
}
