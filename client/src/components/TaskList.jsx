import TaskCard from './TaskCard.jsx'

export default function TaskList({ tasks, loading, emptyMessage, onToggle, onEdit, onDelete }) {
  if (loading) {
    // Skeleton placeholders while tasks load
    return (
      <div className="space-y-3" aria-label="Loading tasks">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="animate-slide-up rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card-secondary)] p-5 shadow-[var(--color-shadow-xl)]"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <div className="h-4 w-2/3 rounded bg-[var(--color-border)]" />
            <div className="mt-3 h-3 w-1/3 rounded bg-[var(--color-border)]" />
            <div className="mt-4 flex gap-2">
              <div className="h-5 w-14 rounded-md bg-[var(--color-border)]" />
              <div className="h-5 w-20 rounded-md bg-[var(--color-border)]" />
            </div>
          </div>
        ))}
      </div>
    )
  }
  if (tasks.length === 0) {
    return (
      <p className="animate-fade-in rounded-2xl border border-dashed border-[var(--color-border)] py-14 text-center text-sm text-[var(--color-text-muted)] bg-[var(--color-bg-card-secondary)]">
        {emptyMessage}
      </p>
    )
  }
  return (
    <div className="space-y-3">
      {tasks.map((t, i) => (
        <TaskCard key={t.id} task={t} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </div>
  )
}
