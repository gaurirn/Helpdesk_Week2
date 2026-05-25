/**
 * Analytics Dashboard — full data visualization with Recharts.
 * All data is fetched from GET /analytics/summary in one call.
 */
import { useAnalytics } from '../hooks/useAnalytics'
import { motion } from 'framer-motion'
import { RefreshCw, TrendingUp, Clock, CheckCircle2, AlertTriangle } from 'lucide-react'
import { SkeletonStatCard } from '../components/ui/Skeleton'
import { CHART_COLORS } from '../utils/helpers'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
  AreaChart, Area,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts'

/* ── Shared tooltip ──────────────────────────────────────────────────────── */
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-100 shadow-soft rounded-xl px-3 py-2 text-xs">
      {label && <p className="font-semibold text-gray-700 mb-1">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill }}>
          {p.name || p.dataKey}: <strong>{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</strong>
        </p>
      ))}
    </div>
  )
}

/* ── KPI card ─────────────────────────────────────────────────────────────── */
function KpiCard({ label, value, sub, icon: Icon, color, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="card flex items-start gap-4"
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value ?? '—'}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  )
}

/* ── Chart wrapper ────────────────────────────────────────────────────────── */
function ChartCard({ title, subtitle, children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      className={`card ${className}`}
    >
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </motion.div>
  )
}

export default function Analytics() {
  const { data, loading, error } = useAnalytics()

  if (error) return (
    <div className="card text-center py-16">
      <p className="text-red-500">{error}</p>
      <button onClick={() => window.location.reload()} className="btn-secondary mt-3 text-sm">Retry</button>
    </div>
  )

  /* ── Derived datasets for charts ──────────────────────────────────────── */
  const categoryData     = data?.categories ?? []
  const priorityData     = data?.priorities ?? []
  const departmentData   = data?.departments?.slice(0, 8) ?? []
  const trendData        = data?.daily_trend?.slice(-21) ?? []
  const resolutionData   = data?.resolution_by_category ?? []

  const statusPieData = data ? [
    { name: 'Open',        value: data.open_tickets,        fill: '#3b82f6' },
    { name: 'In Progress', value: data.in_progress_tickets, fill: '#8b5cf6' },
    { name: 'Resolved',    value: data.resolved_tickets,    fill: '#10b981' },
    { name: 'Closed',      value: data.closed_tickets,      fill: '#6b7280' },
  ].filter(d => d.value > 0) : []

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics Dashboard</h1>
          <p className="page-subtitle">Support performance metrics and trends</p>
        </div>
        <button onClick={() => window.location.reload()} className="btn-secondary text-xs">
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? Array.from({length:4}).map((_,i) => <SkeletonStatCard key={i} />) : (
          <>
            <KpiCard label="Total Tickets"  value={data?.total_tickets}
              sub={`${data?.critical_tickets} critical`} icon={TrendingUp} color="bg-brand-500" delay={0} />
            <KpiCard label="Resolution Rate" value={data ? `${Math.round((data.resolved_tickets + data.closed_tickets) / data.total_tickets * 100)}%` : '—'}
              sub="resolved + closed" icon={CheckCircle2} color="bg-emerald-500" delay={0.05} />
            <KpiCard label="Avg Resolution"
              value={data?.avg_resolution_hours ? `${data.avg_resolution_hours}h` : '—'}
              sub="across all categories" icon={Clock} color="bg-amber-500" delay={0.1} />
            <KpiCard label="Open + In Progress"
              value={data ? data.open_tickets + data.in_progress_tickets : '—'}
              sub="need attention" icon={AlertTriangle} color="bg-red-500" delay={0.15} />
          </>
        )}
      </div>

      {/* Row 1: Trend + Status Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ChartCard title="Daily Ticket Volume" subtitle="Last 21 days" className="lg:col-span-2">
          {loading ? <div className="h-56 skeleton rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trendData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="count" name="Tickets" stroke="#6366f1" strokeWidth={2.5}
                      fill="url(#grad1)" dot={{ r: 3, fill: '#6366f1', strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Status Distribution" subtitle="Current breakdown">
          {loading ? <div className="h-56 skeleton rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusPieData} cx="50%" cy="45%" innerRadius={55} outerRadius={80}
                     paddingAngle={3} dataKey="value">
                  {statusPieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} />
                <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Row 2: Category bar + Priority donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ChartCard title="Issues by Category" subtitle="Total tickets per type" className="lg:col-span-2">
          {loading ? <div className="h-56 skeleton rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={categoryData} margin={{ top: 5, right: 5, bottom: 30, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="category" tick={{ fontSize: 9, fill: '#9ca3af' }} angle={-25}
                       textAnchor="end" tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f5f5ff' }} />
                <Bar dataKey="count" name="Tickets" radius={[6, 6, 0, 0]} maxBarSize={48}>
                  {categoryData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Priority Distribution" subtitle="Severity breakdown">
          {loading ? <div className="h-56 skeleton rounded-xl" /> : (
            <div className="space-y-3 mt-2">
              {priorityData.map((p, i) => {
                const total = priorityData.reduce((s, x) => s + x.count, 0)
                const pct = Math.round((p.count / total) * 100)
                const colors = {
                  Low: 'bg-emerald-500', Medium: 'bg-amber-500',
                  High: 'bg-orange-500', Critical: 'bg-red-500',
                }
                return (
                  <div key={p.priority}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-gray-700">{p.priority}</span>
                      <span className="text-gray-500">{p.count} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, delay: i * 0.1 }}
                        className={`h-full rounded-full ${colors[p.priority] || 'bg-gray-400'}`}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </ChartCard>
      </div>

      {/* Row 3: Department bar + Resolution time */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Tickets by Department" subtitle="Top 8 departments">
          {loading ? <div className="h-64 skeleton rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={departmentData} layout="vertical" margin={{ top: 0, right: 20, bottom: 0, left: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                <YAxis dataKey="department" type="category" tick={{ fontSize: 10, fill: '#6b7280' }} tickLine={false} axisLine={false} width={55} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f5f5ff' }} />
                <Bar dataKey="count" name="Tickets" radius={[0, 6, 6, 0]} maxBarSize={22} fill="#6366f1" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Avg Resolution Time" subtitle="Hours to resolve by category">
          {loading ? <div className="h-64 skeleton rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={resolutionData} margin={{ top: 5, right: 5, bottom: 35, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="category" tick={{ fontSize: 9, fill: '#9ca3af' }} angle={-25}
                       textAnchor="end" tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false}
                       label={{ value: 'Hours', angle: -90, position: 'insideLeft', style: { fontSize: 9, fill: '#9ca3af' } }} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f5f5ff' }} />
                <Bar dataKey="avg_hours" name="Avg Hours" radius={[6, 6, 0, 0]} maxBarSize={44} fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>
    </div>
  )
}
