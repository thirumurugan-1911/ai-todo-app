import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', icon: '📊', label: 'Dashboard' },
  { to: '/tasks', icon: '📝', label: 'All Tasks' },
  { to: '/today', icon: '📅', label: 'Today' },
  { to: '/completed', icon: '✅', label: 'Completed' },
  { to: '/planner', icon: '✨', label: 'AI Planner' },
  { to: '/settings', icon: '⚙️', label: 'Settings' },
]

export default function Sidebar({ onNavigate }) {
  return (
    <aside className="fixed inset-y-0 left-0 flex h-full w-64 flex-col border-r border-[var(--color-border)] bg-[var(--color-bg-sidebar)]">
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 pb-8 pt-6">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] text-xl font-bold text-white shadow-[var(--color-shadow-glow)]">
          ✓
        </div>
        <div>
          <p className="font-bold text-gradient leading-tight">AI To-Do</p>
          <p className="text-xs text-[var(--color-text-muted)]">Smart task manager</p>
        </div>
      </div>

      {/* Navigation */}
      <p className="px-5 pb-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Menu</p>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              `relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-[#8B5CF6]/20 to-[#A855F7]/20 text-[var(--color-text-primary)] shadow-[var(--color-shadow-glow)]'
                  : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card-secondary)] hover:text-[var(--color-text-primary)]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`text-base transition-all duration-200 ${isActive ? 'text-[var(--color-accent-secondary)]' : ''}`}>{l.icon}</span>
                <span className="flex-1">{l.label}</span>
                {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent-secondary)] animate-pulse-glow" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* AI promo card */}
      <div className="mx-5 mb-6 rounded-2xl bg-gradient-to-br from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] p-5 text-white shadow-[var(--color-shadow-glow)] animate-slide-up">
        <div className="flex items-start gap-3">
          <div className="grid h-8 w-8 place-items-center rounded-xl bg-[var(--color-bg-card-secondary)] text-[14px]">✨</div>
          <div>
            <p className="text-sm font-semibold leading-tight text-[var(--color-text-primary)]">AI Planner</p>
            <p className="mt-0.5 text-xs text-[var(--color-text-primary)]/90">Get a smart plan for your day.</p>
          </div>
        </div>
        <NavLink
          to="/planner"
          onClick={onNavigate}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold transition-all hover:bg-white/25"
        >
          Open planner <span className="text-[10px]">→</span>
        </NavLink>
      </div>
    </aside>
  )
}
