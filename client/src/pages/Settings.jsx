import { useEffect, useState } from 'react'
import { api, ai } from '../api/client.js'
import { useTheme } from '../context/ThemeContext.jsx'
import PageHeader from '../components/PageHeader.jsx'

const card = 'rounded-2xl border border-[var(--color-border)] p-5 shadow-[var(--color-shadow-xl)] glass sm:p-6'

function SectionTitle({ icon, title, subtitle }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--color-bg-card-secondary)] ring-1 ring-[var(--color-border)]">
        {icon}
      </div>
      <div>
        <h2 className="font-bold text-[var(--color-text-primary)]">{title}</h2>
        {subtitle && <p className="text-xs text-[var(--color-text-secondary)]">{subtitle}</p>}
      </div>
    </div>
  )
}

export default function Settings() {
  const { dark, setDark } = useTheme()
  const [status, setStatus] = useState(null)
  const [stats, setStats] = useState(null)

  useEffect(() => {
    ai.status().then(setStatus).catch(() => setStatus(null))
    api.getStats().then(setStats).catch(() => setStats(null))
  }, [])

  const themeBtn = (active) =>
    `flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${active
      ? 'bg-gradient-to-r from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] text-white shadow-[var(--color-shadow-glow)]'
      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-card-secondary)]'}`

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-in">
      <PageHeader icon="⚙️" title="Settings" subtitle="Customize how the app looks and works." />

      <section className={card}>
        <SectionTitle icon="🎨" title="Appearance" subtitle="Switch between light and dark mode" />
        <div className="flex gap-1 rounded-2xl bg-[var(--color-bg-card-secondary)] p-1">
          <button onClick={() => setDark(false)} className={themeBtn(!dark)}>☀️ Light</button>
          <button onClick={() => setDark(true)} className={themeBtn(dark)}>🌙 Dark</button>
        </div>
      </section>

      <section className={card}>
        <SectionTitle icon="🤖" title="AI connection" subtitle="Powers suggestions, breakdowns, and planning" />
        {status ? (
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${status.configured ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse-glow`} />
              {status.configured
                ? <span className="font-semibold text-emerald-400">Connected</span>
                : <span className="font-semibold text-amber-400">Demo mode (no API key)</span>}
            </div>
            <p className="text-[var(--color-text-secondary)]/70">Model: <span className="font-mono text-[13px] text-[var(--color-text-primary)]">{status.model}</span></p>
            {!status.configured && (
              <div className="mt-2 rounded-xl bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-300 ring-1 ring-amber-500/30 border border-amber-500/20">
                To enable real AI, add your key to <code className="font-mono font-semibold">server/.env</code>:<br />
                <code className="font-mono font-semibold">AI_API_KEY=your-key-here</code><br />
                then restart the server. The key stays on the backend and is never sent to the browser.
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-[var(--color-text-muted)]">Could not reach the server.</p>
        )}
      </section>

      <section className={card}>
        <SectionTitle icon="🗄️" title="Your data" subtitle="Stored locally in SQLite (server/todo.db)" />
        {stats && (
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { label: 'Total', value: stats.total, color: 'text-[var(--color-accent-secondary)]' },
              { label: 'Pending', value: stats.pending, color: 'text-amber-400' },
              { label: 'Completed', value: stats.completed, color: 'text-emerald-400' },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-[var(--color-bg-card-secondary)] p-3 ring-1 ring-[var(--color-border)]">
                <p className={`text-xl font-extrabold ${s.color}`}>{s.value}</p>
                <p className="mt-0.5 text-xs font-medium text-[var(--color-text-muted)]">{s.label}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
