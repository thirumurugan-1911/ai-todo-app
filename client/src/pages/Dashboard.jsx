import { useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { api } from '../api/client.js'
import { useToast } from '../context/ToastContext.jsx'
import StatsCard from '../components/StatsCard.jsx'
import TaskList from '../components/TaskList.jsx'
import PageHeader from '../components/PageHeader.jsx'

export default function Dashboard() {
  const { openForm, savedStamp } = useOutletContext()
  const toast = useToast()
  const [stats, setStats] = useState(null)
  const [todayTasks, setTodayTasks] = useState([])
  const [highTasks, setHighTasks] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const [s, today, high] = await Promise.all([
        api.getStats(),
        api.getTasks({ filter: 'today' }),
        api.getTasks({ filter: 'high' }),
      ])
      setStats(s)
      setTodayTasks(today)
      setHighTasks(high)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load() }, [load, savedStamp])

  const onToggle = async (task) => { try { await api.toggleComplete(task.id); load() } catch (e) { toast.error(e.message) } }
  const onDelete = async (task) => {
    if (!confirm(`Delete "${task.title}"?`)) return
    try { await api.deleteTask(task.id); toast.success('Task deleted'); load() } catch (e) { toast.error(e.message) }
  }

  const pct = stats && stats.total ? Math.round((stats.completed / stats.total) * 100) : 0
  const todayLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-fade-in">
      <PageHeader icon="📊" title="Dashboard" subtitle={`${todayLabel} — here's your day at a glance.`} />

      {/* Stat cards */}
      <div className="mb-2 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatsCard icon="📅" label="Due today" value={stats?.dueToday ?? '–'} color="indigo" />
        <StatsCard icon="⏳" label="Pending" value={stats?.pending ?? '–'} color="amber" />
        <StatsCard icon="✅" label="Completed" value={stats?.completed ?? '–'} color="emerald" />
        <StatsCard icon="🔥" label="High priority" value={stats?.highPending ?? '–'} color="red" />
      </div>

      {/* Overall progress */}
      {stats && (
        <div className="rounded-2xl border border-[var(--color-border)] p-5 shadow-[var(--color-shadow-xl)] glass sm:p-6">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[var(--color-text-primary)]">Overall completion</p>
            <p className="text-sm font-bold text-[var(--color-accent-secondary)]">{pct}%</p>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[var(--color-border)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] transition-[width] duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
          {stats.overdue > 0 && (
            <p className="mt-2.5 text-xs font-medium text-rose-400">
              ⚠ {stats.overdue} task{stats.overdue > 1 ? 's are' : ' is'} overdue — check the Today page.
            </p>
          )}
        </div>
      )}

      {/* Today's tasks */}
      <section className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--color-text-primary)]">
            Today's tasks
            {todayTasks.length > 0 && (
              <span className="rounded-full bg-[#8B5CF6]/20 px-2.5 py-0.5 text-xs font-semibold text-[#8B5CF6]">
                {todayTasks.length}
              </span>
            )}
          </h2>
        </div>
        <TaskList tasks={todayTasks} loading={loading} emptyMessage="Nothing due today — enjoy! 🎉"
          onToggle={onToggle} onEdit={openForm} onDelete={onDelete} />
      </section>

      {/* High priority tasks */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--color-text-primary)]">
            High priority
            {highTasks.length > 0 && (
              <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-xs font-semibold text-rose-400">
                {highTasks.length}
              </span>
            )}
          </h2>
        </div>
        <TaskList tasks={highTasks} loading={loading} emptyMessage="No high-priority tasks pending. Nice!"
          onToggle={onToggle} onEdit={openForm} onDelete={onDelete} />
      </section>
    </div>
  )
}
