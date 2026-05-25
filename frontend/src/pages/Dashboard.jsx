/**
 * Dashboard page — KPI cards, quick stats, and recent tickets.
 */
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Ticket, Clock, CheckCircle2, AlertTriangle,
  TrendingUp, ArrowRight, RefreshCw,
} from 'lucide-react'
import { analyticsApi, ticketsApi } from '../services/api'
import { PriorityBadge, StatusBadge } from '../components/ui/Badge'
import { SkeletonStatCard, SkeletonTable } from '../components/ui/Skeleton'
import { formatDate, timeAgo, CATEGORY_ICONS } from '../utils/helpers'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { CHART_COLORS } from '../utils/helpers'

/* ── Small stat card ─────────────────────────────────────────────────────── */
function StatCard({ label, value, icon: Icon, color, delta }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className="card flex items-start gap-4"
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
        {delta != null && (
          <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5">
            <TrendingUp size={11} /> {delta}
          </p>
        )}
      </div>
    </motion.div>
  )
}

/* ── Custom tooltip for charts ───────────────────────────────────────────── */
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-100 shadow-soft rounded-xl px-3 py-2">
      <p className="text-xs font-semibold text-gray-700">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} className="text-xs" style={{ color: p.color }}>
          {p.dataKey}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [analytics, setAnalytics] = useState(null)
  const [recent, setRecent]       = useState([])
  const [loading, setLoading]     = useState(true)

  const load = () => {
    setLoading(true)
    Promise.all([
      analyticsApi.getSummary(),
      ticketsApi.getAll({ page: 1, page_size: 6, sort_by: 'created_at', sort_order: 'desc' }),
    ]).then(([a, t]) => {
      setAnalytics(a)
      setRecent(t.items)
    }).finally(() => setLoading(false))
  }

  useEffect(load, [])

  /* ── Derived data for charts ─────────────────────────────────────────── */
  const trendData = analytics?.daily_trend?.slice(-14) ?? []
  const pieData = analytics?.categories?.slice(0, 5).map((c, i) => ({
    name: c.category, value: c.count, fill: CHART_COLORS[i],
  })) ?? []

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back — here's your support overview</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="btn-secondary text-xs">
            <RefreshCw size={13} /> Refresh
          </button>
          <button onClick={() => navigate('/tickets/new')} className="btn-primary text-xs">
            + New Ticket
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonStatCard key={i} />)
        ) : (
          <>
            <StatCard label="Total Tickets"    value={analytics?.total_tickets ?? 0}  icon={Ticket}       color="bg-brand-500" />
            <StatCard label="Open"             value={analytics?.open_tickets ?? 0}   icon={Clock}        color="bg-amber-500" />
            <StatCard label="Resolved"         value={analytics?.resolved_tickets ?? 0} icon={CheckCircle2} color="bg-emerald-500" />
            <StatCard label="Critical"         value={analytics?.critical_tickets ?? 0} icon={AlertTriangle} color="bg-red-500" />
          </>
        )}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Area chart — trend */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-gray-800">Ticket Trend</h2>
              <p className="text-xs text-gray-400">Last 14 days</p>
            </div>
          </div>
          {loading ? (
            <div className="h-48 skeleton rounded-xl" />
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={trendData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} fill="url(#areaGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie chart — categories */}
        <div className="card">
          <h2 className="text-sm font-semibold text-gray-800 mb-1">Top Categories</h2>
          <p className="text-xs text-gray-400 mb-4">Issue distribution</p>
          {loading ? (
            <div className="h-48 skeleton rounded-xl" />
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                     paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} />
                <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent Tickets */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-800">Recent Tickets</h2>
          <button onClick={() => navigate('/tickets')} className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1">
            View all <ArrowRight size={12} />
          </button>
        </div>
        {loading ? (
          <SkeletonTable rows={5} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {['Ticket #', 'Employee', 'Category', 'Priority', 'Status', 'Created'].map(h => (
                    <th key={h} className="text-left pb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recent.map(t => (
                  <tr key={t.id} className="hover:bg-gray-50 cursor-pointer transition-colors" onClick={() => navigate(`/tickets/${t.id}`)}>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-brand-600">{t.ticket_number}</td>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-gray-800 text-xs">{t.employee_name}</p>
                      <p className="text-[10px] text-gray-400">{t.department}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-gray-600">{CATEGORY_ICONS[t.issue_category]} {t.issue_category}</td>
                    <td className="py-3 pr-4"><PriorityBadge priority={t.priority} /></td>
                    <td className="py-3 pr-4"><StatusBadge status={t.status} /></td>
                    <td className="py-3 text-xs text-gray-400">{timeAgo(t.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
