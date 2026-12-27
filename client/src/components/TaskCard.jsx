const PRIORITY = {
  High: {
    bar: 'bg-rose-500',
    badge: 'bg-rose-500/10 text-rose-400 ring-rose-500/20 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
  },
  Medium: {
    bar: 'bg-amber-500',
    badge: 'bg-amber-500/10 text-amber-400 ring-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
  },
  Low: {
    bar: 'bg-emerald-500',
    badge: 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
  },
}

const CATEGORY_ICON = { Study: '📚', Work: '💼', Personal: '🏠', Health: '❤️', Other: '📌' }

function formatDue(due) {
  const d = new Date(due)
  if (Number.isNaN(d.getTime())) return due
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const overdue = task.due_date && !task.completed && new Date(task.due_date) < new Date()
  const p = PRIORITY[task.priority] ?? PRIORITY.Medium

  return (
    <div
      className={`group relative flex items-start gap-3 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-4 shadow-[var(--color-shadow-xl)] transition-all duration-300 hover:shadow-[var(--color-shadow-glow)] hover:border-[var(--color-accent-secondary)] sm:gap-4 sm:p-5 ${overdue ? 'border-rose-500/20' : ''} ${task.completed ? 'opacity-60' : ''}`}
    >
      {/* Priority accent strip */}
      <span className={`absolute inset-y-0 left-0 w-1.5 ${p.bar}`} />

      {/* Checkbox with larger hit area */}
      <label className="-m-1 mt-0.5 grid h-7 w-7 shrink-0 cursor-pointer place-items-center">
        <input
          type="checkbox"
          checked={!!task.completed}
          onChange={() => onToggle(task)}
          className="h-5 w-5 cursor-pointer accent-[var(--color-accent-primary)]"
          aria-label="Toggle complete"
        />
      </label>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <p className={`text-[15px] font-semibold leading-snug text-[var(--color-text-primary)] ${task.completed ? 'line-through text-[var(--color-text-secondary)]' : ''}`}>{task.title}</p>
        {task.description && (
          <p className="mt-1 text-[13px] leading-relaxed text-[var(--color-text-muted)]">{task.description}</p>
        )}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
          <span className={`rounded-md px-2 py-0.5 font-medium ring-1 ${p.badge}`}>{task.priority}</span>
          <span className={`rounded-md bg-[var(--color-bg-card-secondary)] px-2 py-0.5 font-medium text-[var(--color-text-muted)] ring-1 ring-[var(--color-border)]`}>
            {CATEGORY_ICON[task.category] ?? '📌'} {task.category}
          </span>
          {task.due_date && (
            <span
              className={`rounded-md px-2 py-0.5 font-medium ring-1 ${overdue ? 'bg-rose-500/10 text-rose-400 ring-rose-500/20' : 'bg-[var(--color-bg-card-secondary)] text-[var(--color-text-muted)] ring-1 ring-[var(--color-border)]'}`}
            >
              {overdue ? '⚠ Overdue · ' : '📅 '}
              {formatDue(task.due_date)}
            </span>
          )}
        </div>
      </div>

      {/* Actions — always visible on touch, hover-reveal on desktop */}
      <div className="flex shrink-0 gap-1 opacity-0 transition-opacity duration-200 lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
        <button
          onClick={() => onEdit(task)}
          className="grid h-8 w-8 place-items-center rounded-xl text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          aria-label="Edit task"
        >
          ✏️
        </button>
        <button
          onClick={() => onDelete(task)}
          className="grid h-8 w-8 place-items-center rounded-xl text-sm text-[var(--color-text-secondary)] hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
          aria-label="Delete task"
        >
          🗑️
        </button>
      </div>
    </div>
  )
}
