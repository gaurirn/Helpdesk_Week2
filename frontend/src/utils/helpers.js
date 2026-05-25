/**
 * Shared utility functions used across pages and components.
 */
import { format, formatDistanceToNow } from 'date-fns'

// ─── Date formatting ────────────────────────────────────────────────────────

export const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  try { return format(new Date(dateStr), 'MMM d, yyyy') } catch { return dateStr }
}

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—'
  try { return format(new Date(dateStr), 'MMM d, yyyy · h:mm a') } catch { return dateStr }
}

export const timeAgo = (dateStr) => {
  if (!dateStr) return '—'
  try { return formatDistanceToNow(new Date(dateStr), { addSuffix: true }) } catch { return dateStr }
}

// ─── Priority helpers ───────────────────────────────────────────────────────

export const PRIORITY_CONFIG = {
  Low:      { color: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  Medium:   { color: 'bg-amber-100  text-amber-700  border-amber-200',  dot: 'bg-amber-500' },
  High:     { color: 'bg-orange-100 text-orange-700 border-orange-200', dot: 'bg-orange-500' },
  Critical: { color: 'bg-red-100    text-red-700    border-red-200',    dot: 'bg-red-500' },
}

export const STATUS_CONFIG = {
  Open:        { color: 'bg-blue-100  text-blue-700  border-blue-200',  dot: 'bg-blue-500' },
  'In Progress':{ color: 'bg-violet-100 text-violet-700 border-violet-200', dot: 'bg-violet-500' },
  Resolved:    { color: 'bg-emerald-100 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  Closed:      { color: 'bg-gray-100  text-gray-600  border-gray-200',  dot: 'bg-gray-400' },
}

export const CATEGORY_ICONS = {
  'VPN Issue':             '🔒',
  'Password Reset':        '🔑',
  'Software Installation': '💾',
  'Laptop Issue':          '💻',
  'Email Access':          '📧',
  'Network Connectivity':  '🌐',
  'Hardware Request':      '🖥️',
}

// ─── Chart colours ──────────────────────────────────────────────────────────

export const CHART_COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#f97316']

// ─── Constants ─────────────────────────────────────────────────────────────

export const CATEGORIES = [
  'VPN Issue','Password Reset','Software Installation',
  'Laptop Issue','Email Access','Network Connectivity','Hardware Request',
]
export const PRIORITIES = ['Low','Medium','High','Critical']
export const STATUSES   = ['Open','In Progress','Resolved','Closed']
export const DEPARTMENTS = [
  'Engineering','Sales','Marketing','Finance','HR','Operations',
  'Customer Support','Legal','Product','Design','IT','Procurement',
]

// ─── Misc ───────────────────────────────────────────────────────────────────

export const truncate = (str, n = 80) =>
  str && str.length > n ? str.slice(0, n) + '…' : str
