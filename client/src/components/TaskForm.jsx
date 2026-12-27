import { useState } from 'react'
import { api, ai, PRIORITIES, CATEGORIES } from '../api/client.js'
import { useToast } from '../context/ToastContext.jsx'

const EMPTY = { title: '', description: '', priority: 'Medium', category: 'Personal', due_date: '' }

const inputCls =
  'w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-input-bg)] px-3.5 py-2.5 text-sm text-[var(--color-input-text)] placeholder-[var(--color-input-placeholder)] outline-none transition-all duration-200 focus:border-[var(--color-accent-primary)] focus:ring-4 focus:ring-[color-mix(in_srgb,var(--color-accent-primary),transparent_80%)]'

const aiBtnCls =
  'rounded-lg bg-gradient-to-r from-[var(--color-accent-secondary)] to-[var(--color-accent-primary)] px-3 py-1.5 text-[13px] font-semibold text-white shadow-[var(--color-shadow-glow)] transition-all duration-200 hover:brightness-110 hover:shadow-[var(--color-shadow-focus)] disabled:opacity-50 disabled:saturate-50'

export default function TaskForm({ task, onClose, onSaved }) {
  const toast = useToast()
  // TaskForm is only mounted while open, so initialize state directly from props.
  const [form, setForm] = useState(() =>
    task
      ? {
          title: task.title ?? '',
          description: task.description ?? '',
          priority: task.priority ?? 'Medium',
          category: task.category ?? 'Personal',
          due_date: task.due_date ?? '',
        }
      : EMPTY
  )
  const [saving, setSaving] = useState(false)
  const [aiLoading, setAiLoading] = useState(null) // 'suggest' | 'break'
  const [aiNote, setAiNote] = useState('')
  const [subtasks, setSubtasks] = useState(null)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  // ✨ AI: suggest priority + category based on the title/description
  async function handleSuggest() {
    if (!form.title.trim()) return toast.error('Enter a task title first, then ask AI.')
    setAiLoading('suggest')
    setAiNote('')
    try {
      const res = await ai.suggest(form.title, form.description)
      setForm((f) => ({ ...f, priority: res.priority, category: res.category }))
      setAiNote(`${res.aiPowered ? '🤖' : '💡'} ${res.reason}${res.aiPowered ? '' : ' (demo mode — add your AI_API_KEY for smarter suggestions)'}`)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setAiLoading(null)
    }
  }

  // ✨ AI: break the task into smaller subtasks
  async function handleBreakDown() {
    if (!form.title.trim()) return toast.error('Enter a task title first, then ask AI.')
    setAiLoading('break')
    setSubtasks(null)
    try {
      const res = await ai.breakDown(form.title, form.description)
      setSubtasks(res.subtasks.map((title) => ({ title, checked: true })))
    } catch (err) {
      toast.error(err.message)
    } finally {
      setAiLoading(null)
    }
  }

  async function addSelectedSubtasks() {
    const chosen = subtasks.filter((s) => s.checked)
    if (chosen.length === 0) return setSubtasks(null)
    setSaving(true)
    try {
      for (const s of chosen) {
        await api.createTask({ title: s.title, priority: form.priority, category: form.category, due_date: form.due_date || null })
      }
      toast.success(`Added ${chosen.length} subtask${chosen.length > 1 ? 's' : ''} ✨`)
      setSubtasks(null)
      onSaved()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, due_date: form.due_date || null }
      if (task) {
        await api.updateTask(task.id, payload)
        toast.success('Task updated ✅')
      } else {
        await api.createTask(payload)
        toast.success('Task created ✅')
      }
      onSaved()
      onClose()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-bg-overlay)] p-4 backdrop-blur-md" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        role="dialog"
        className="animate-slide-up max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-6 shadow-[var(--color-shadow-xl)] backdrop-blur-sm"
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] text-white shadow-[var(--color-shadow-glow)]">
              {task ? '✏️' : '＋'}
            </div>
            <h2 className="text-lg font-bold text-[var(--color-text-primary)]">{task ? 'Edit Task' : 'New Task'}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-8 w-8 place-items-center rounded-xl text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            ✕
          </button>
        </div>

        <label className="mb-3.5 block">
          <span className="mb-1.5 block text-[13px] font-semibold text-[var(--color-text-secondary)]">Title *</span>
          <input className={inputCls} value={form.title} onChange={set('title')} maxLength={200} placeholder="e.g. Finish the history essay" required />
        </label>

        <label className="mb-4 block">
          <span className="mb-1.5 block text-[13px] font-semibold text-[var(--color-text-secondary)]">Description</span>
          <textarea className={inputCls} rows={3} value={form.description} onChange={set('description')} placeholder="Optional details…" />
        </label>

        {/* AI helper buttons */}
        <div className="mb-3.5 flex flex-wrap gap-2">
          <button type="button" onClick={handleSuggest} disabled={!!aiLoading} className={aiBtnCls}>
            {aiLoading === 'suggest' ? '⏳ Thinking…' : '✨ Suggest priority & category'}
          </button>
          <button type="button" onClick={handleBreakDown} disabled={!!aiLoading} className={aiBtnCls}>
            {aiLoading === 'break' ? '⏳ Thinking…' : '✨ Break into subtasks'}
          </button>
        </div>

        {aiNote && (
          <p className="mb-3.5 rounded-xl bg-[#8B5CF6]/10 px-3.5 py-2.5 text-xs text-[#8B5CF6]/90 ring-1 ring-[#8B5CF6]/30 border border-[#8B5CF6]/20">
            {aiNote}
          </p>
        )}

        {subtasks && (
          <div className="mb-3.5 rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-4">
            <p className="mb-2 text-sm font-semibold text-[var(--color-text-primary)]">✨ Suggested subtasks</p>
            {subtasks.map((s, i) => (
              <label key={i} className="flex items-start gap-2.5 py-1.5 text-sm">
                <input
                  type="checkbox"
                  checked={s.checked}
                  className="mt-0.5 h-4 w-4 accent-[var(--color-accent-primary)] text-[var(--color-accent-secondary)]"
                  onChange={() => setSubtasks((st) => st.map((x, j) => (j === i ? { ...x, checked: !x.checked } : x)))}
                />
                <span className="text-[var(--color-text-primary)]">{s.title}</span>
              </label>
            ))}
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={addSelectedSubtasks}
                disabled={saving}
                className="rounded-lg bg-[var(--color-accent-secondary)] px-3 py-1.5 text-sm font-semibold text-white shadow-[var(--color-shadow-glow)] transition-all hover:bg-[var(--color-accent-primary)] disabled:opacity-50"
              >
                Add selected as tasks
              </button>
              <button
                type="button"
                onClick={() => setSubtasks(null)}
                className="rounded-lg px-3 py-1.5 text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <div className="mb-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-[var(--color-text-secondary)]">Priority</span>
            <select className={inputCls} value={form.priority} onChange={set('priority')}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-[var(--color-text-secondary)]">Category</span>
            <select className={inputCls} value={form.category} onChange={set('category')}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        </div>

        <label className="mb-6 block">
          <span className="mb-1.5 block text-[13px] font-semibold text-[var(--color-text-secondary)]">Due date &amp; time</span>
          <input type="datetime-local" className={inputCls} value={form.due_date} onChange={set('due_date')} />
        </label>

        <div className="flex justify-end gap-2 border-t border-[var(--color-border)] pt-4">
          <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card-secondary)] hover:text-[var(--color-text-primary)] transition-colors">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-gradient-to-r from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--color-shadow-glow)] transition-all duration-200 hover:shadow-[var(--color-shadow-focus)] disabled:opacity-50"
          >
            {saving ? 'Saving…' : task ? 'Save changes' : 'Create task'}
          </button>
        </div>
      </form>
    </div>
  )
}
