import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import TaskForm from './TaskForm.jsx'
import { useTheme } from '../context/ThemeContext.jsx'

export default function Layout() {
  const { dark, toggle } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [savedStamp, setSavedStamp] = useState(0) // pages reload when this changes

  const openForm = (task = null) => {
    setEditingTask(task)
    setFormOpen(true)
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg-main)] text-[var(--color-text-primary)] antialiased">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile / tablet drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-[var(--color-bg-overlay)] backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 shadow-2xl bg-[var(--color-bg-sidebar)]">
            <Sidebar onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main column */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-bg-main)] backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
            <button
              className="grid h-10 w-10 place-items-center rounded-xl border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card-secondary)] lg:hidden"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div className="flex items-center gap-2 lg:hidden">
              <div className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] text-sm font-bold text-white shadow-[var(--color-shadow-glow)]">
                ✓
              </div>
              <span className="font-bold text-gradient">AI To-Do</span>
            </div>

            <div className="flex-1" />

            <button
              onClick={toggle}
              className="grid h-10 w-10 place-items-center rounded-xl border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card-secondary)]"
              aria-label="Toggle dark mode"
            >
              {dark ? '☀️' : '🌙'}
            </button>
            <button
              onClick={() => openForm()}
              className="hidden items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] px-4 py-2.5 text-sm font-semibold text-white shadow-[var(--color-shadow-glow)] transition-all hover:shadow-[var(--color-shadow-focus)] sm:inline-flex"
            >
              <span className="leading-none">＋</span> New Task
            </button>
          </div>
        </header>

        {/* Extra bottom padding on small screens so the floating + button never covers content */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 pb-24 sm:px-6 sm:pb-10">
          <Outlet context={{ openForm, savedStamp }} />
        </main>
      </div>

      {/* Floating action button (mobile only) */}
      <button
        onClick={() => openForm()}
        aria-label="Add task"
        className="fixed bottom-6 right-6 z-30 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] text-2xl text-white shadow-[var(--color-shadow-glow)] sm:hidden animate-pulse-glow"
      >
        ＋
      </button>

      {formOpen && (
        <TaskForm
          task={editingTask}
          onClose={() => setFormOpen(false)}
          onSaved={() => setSavedStamp((s) => s + 1)}
        />
      )}
    </div>
  )
}
