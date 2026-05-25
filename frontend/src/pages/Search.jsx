/**
 * Search & Filter page — dedicated full-text search with live results.
 */
import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search as SearchIcon, Loader2 } from 'lucide-react'
import { ticketsApi } from '../services/api'
import { PriorityBadge, StatusBadge } from '../components/ui/Badge'
import EmptyState from '../components/ui/EmptyState'
import { formatDate, CATEGORY_ICONS, CATEGORIES, PRIORITIES, STATUSES } from '../utils/helpers'

// Debounce helper
function useDebounce(value, delay = 400) {
  const [dv, setDv] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDv(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return dv
}

export default function Search() {
  const navigate = useNavigate()
  const [query, setQuery]         = useState('')
  const [category, setCategory]   = useState('')
  const [status, setStatus]       = useState('')
  const [priority, setPriority]   = useState('')
  const [results, setResults]     = useState([])
  const [total, setTotal]         = useState(0)
  const [loading, setLoading]     = useState(false)
  const [searched, setSearched]   = useState(false)

  const debouncedQuery = useDebounce(query)

  const doSearch = useCallback(async () => {
    if (!debouncedQuery && !category && !status && !priority) {
      setResults([]); setSearched(false); return
    }
    setLoading(true)
    setSearched(true)
    try {
      const data = await ticketsApi.getAll({
        search: debouncedQuery || undefined,
        category: category || undefined,
        status: status || undefined,
        priority: priority || undefined,
        page_size: 50,
      })
      setResults(data.items)
      setTotal(data.total)
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [debouncedQuery, category, status, priority])

  useEffect(() => { doSearch() }, [doSearch])

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="page-title">Search Tickets</h1>
        <p className="page-subtitle">Find tickets by keyword, category, status, or priority</p>
      </div>

      {/* Search bar */}
      <div className="card">
        <div className="relative mb-4">
          <SearchIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          {loading && <Loader2 size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-500 animate-spin" />}
          <input
            autoFocus
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search by employee, description, ticket number…"
            className="input-field pl-11 pr-10 py-3 text-base"
          />
        </div>

        {/* Filters row */}
        <div className="flex flex-wrap gap-2">
          <select value={category} onChange={e => setCategory(e.target.value)} className="select-field w-auto min-w-[150px]">
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={status} onChange={e => setStatus(e.target.value)} className="select-field w-auto min-w-[130px]">
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={priority} onChange={e => setPriority(e.target.value)} className="select-field w-auto min-w-[130px]">
            <option value="">All Priorities</option>
            {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
      </div>

      {/* Results */}
      {searched && (
        <div>
          <p className="text-xs text-gray-500 mb-3">
            {loading ? 'Searching…' : `${total} result${total !== 1 ? 's' : ''} found`}
          </p>
          <AnimatePresence>
            {!loading && results.length === 0 ? (
              <div className="card">
                <EmptyState
                  icon={SearchIcon}
                  title="No results found"
                  description="Try different keywords or remove some filters."
                />
              </div>
            ) : (
              <div className="space-y-2">
                {results.map((t, i) => (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.02 }}
                    onClick={() => navigate(`/tickets/${t.id}`)}
                    className="card py-4 cursor-pointer hover:shadow-soft hover:-translate-y-px transition-all duration-150 group"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-mono text-xs font-bold text-brand-600">{t.ticket_number}</span>
                          <PriorityBadge priority={t.priority} />
                          <StatusBadge status={t.status} />
                        </div>
                        <p className="text-sm font-medium text-gray-800">
                          {CATEGORY_ICONS[t.issue_category]} {t.issue_category}
                        </p>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{t.description}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-medium text-gray-700">{t.employee_name}</p>
                        <p className="text-xs text-gray-400">{t.department}</p>
                        <p className="text-xs text-gray-400 mt-1">{formatDate(t.created_at)}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Idle state */}
      {!searched && (
        <div className="card">
          <EmptyState
            icon={SearchIcon}
            title="Start searching"
            description="Type a keyword or apply a filter above to find tickets."
          />
        </div>
      )}
    </div>
  )
}
