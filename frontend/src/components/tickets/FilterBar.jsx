/**
 * Filter bar for the ticket list page — status, priority, category dropdowns.
 */
import { Search, X, SlidersHorizontal } from 'lucide-react'
import { CATEGORIES, PRIORITIES, STATUSES } from '../../utils/helpers'

export default function FilterBar({ filters, onChange }) {
  const hasActiveFilters = filters.status || filters.priority || filters.category || filters.search

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Search */}
      <div className="relative flex-1 min-w-[200px]">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={filters.search || ''}
          onChange={e => onChange({ search: e.target.value || undefined })}
          placeholder="Search tickets…"
          className="input-field pl-9 pr-8"
        />
        {filters.search && (
          <button onClick={() => onChange({ search: undefined })} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
            <X size={14} />
          </button>
        )}
      </div>

      {/* Status filter */}
      <select
        value={filters.status || ''}
        onChange={e => onChange({ status: e.target.value || undefined })}
        className="select-field w-auto min-w-[130px]"
      >
        <option value="">All Statuses</option>
        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
      </select>

      {/* Priority filter */}
      <select
        value={filters.priority || ''}
        onChange={e => onChange({ priority: e.target.value || undefined })}
        className="select-field w-auto min-w-[130px]"
      >
        <option value="">All Priorities</option>
        {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
      </select>

      {/* Category filter */}
      <select
        value={filters.category || ''}
        onChange={e => onChange({ category: e.target.value || undefined })}
        className="select-field w-auto min-w-[160px]"
      >
        <option value="">All Categories</option>
        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
      </select>

      {/* Clear */}
      {hasActiveFilters && (
        <button
          onClick={() => onChange({ status: undefined, priority: undefined, category: undefined, search: undefined })}
          className="btn-secondary text-xs"
        >
          <X size={13} /> Clear
        </button>
      )}
    </div>
  )
}
