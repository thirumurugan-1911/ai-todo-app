import { useEffect, useState, useRef, useCallback } from 'react'
import { ai } from '../api/client.js'
import { useToast } from '../context/ToastContext.jsx'
import PageHeader from '../components/PageHeader.jsx'

const SUGGESTIONS = ['Plan my tasks for today', 'What should I work on first?', 'How should I organize my work?']

export default function AIPlanner() {
  const toast = useToast()
  const [status, setStatus] = useState(null)

  const [plan, setPlan] = useState('')
  const [planLoading, setPlanLoading] = useState(false)

  const [question, setQuestion] = useState('')
  const [chat, setChat] = useState([])
  const [askLoading, setAskLoading] = useState(false)

  const chatEndRef = useRef(null)
  const messagesContainerRef = useRef(null)

  // Auto-scroll to the latest message whenever chat or loading state changes
  const scrollToBottom = useCallback(() => {
    const container = messagesContainerRef.current
    if (!container) return
    const endMarker = chatEndRef.current
    if (endMarker) {
      endMarker.scrollIntoView({ behavior: 'smooth', block: 'end' })
    } else {
      container.scrollTop = container.scrollHeight
    }
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [chat, askLoading, planLoading, scrollToBottom])

  useEffect(() => {
    ai.status().then(setStatus).catch(() => setStatus(null))
  }, [])

  async function generatePlan() {
    setPlanLoading(true)
    try {
      const res = await ai.dailyPlan()
      setPlan(res.plan)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setPlanLoading(false)
    }
  }

  async function ask(q = question) {
    if (!q.trim()) return
    setAskLoading(true)
    setChat((c) => [...c, { q, a: null, id: Date.now() }])
    setQuestion('')
    try {
      const res = await ai.ask(q)
      setChat((c) => c.map((m) => (m.q === q && m.a === null ? { ...m, a: res.answer } : m)))
    } catch (err) {
      toast.error(err.message)
      setChat((c) => c.slice(0, -1))
    } finally {
      setAskLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      ask()
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-in">
      <PageHeader
        icon="✨"
        title="AI Planner"
        subtitle="Your smart assistant for planning and prioritizing."
        action={
          status && (
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${status.configured
                ? 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/30'
                : 'bg-amber-500/10 text-amber-400 ring-amber-500/30'}`}
            >
              {status.configured ? `🤖 AI connected · ${status.model}` : '💡 Demo mode — set AI_API_KEY for real AI'}
            </span>
          )
        }
      />

      {/* Daily plan */}
      <section className="rounded-2xl border border-[var(--color-border)] p-5 shadow-[var(--color-shadow-xl)] glass sm:p-6 animate-slide-up">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] text-xl text-white shadow-[var(--color-shadow-glow)]">
              🗓️
            </div>
            <div>
              <h2 className="font-bold text-[var(--color-text-primary)]">Daily plan</h2>
              <p className="text-xs text-[var(--color-text-secondary)]">A realistic schedule from your pending tasks</p>
            </div>
          </div>
          <button
            onClick={generatePlan}
            disabled={planLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] px-4 py-2.5 text-sm font-semibold text-white shadow-[var(--color-shadow-glow)] transition-all duration-200 hover:shadow-[var(--color-shadow-focus)] disabled:opacity-50"
          >
            {planLoading ? '⏳ Generating…' : '✨ Generate my plan'}
          </button>
        </div>
        {plan ? (
          <div className="rounded-xl bg-[var(--color-bg-card-secondary)] p-4 font-sans text-sm leading-relaxed ring-1 ring-[var(--color-border)] text-[var(--color-text-primary)]">
            {plan}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-[var(--color-border)] px-4 py-6 text-center text-sm text-[var(--color-text-muted)] bg-[var(--color-bg-card-secondary)]">
            I'll order urgent and due-today tasks first, then group the rest sensibly.
          </p>
        )}
      </section>

      {/* Ask AI — chat interface */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-card)] p-5 shadow-[var(--color-shadow-xl)] glass sm:p-6 flex flex-col h-[600px]">
        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[var(--color-accent-secondary)] to-[var(--color-accent-primary)] text-xl text-white shadow-[var(--color-shadow-glow)]">
            ✨
          </div>
          <div>
            <h2 className="font-bold text-[var(--color-text-primary)]">Ask AI</h2>
            <p className="text-xs text-[var(--color-text-secondary)]">Chat about your tasks in plain language</p>
          </div>
        </div>

        {/* Quick suggestion chips */}
        <div className="mb-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => ask(s)}
              disabled={askLoading}
              className="rounded-full border border-[var(--color-border)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] transition-all duration-200 hover:border-[var(--color-accent-secondary)] hover:bg-[color-mix(in_srgb,var(--color-accent-secondary),transparent_90%)] hover:text-[var(--color-text-primary)] disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Messages area */}
        <div ref={messagesContainerRef} className="flex-1 overflow-y-auto space-y-4 pb-2">
          {chat.map((m, i) => (
            <div key={m.id ?? i} className="flex flex-col animate-message-enter anim-delay-1" style={{ animationDelay: `${i * 0.05}s` }}>
              {/* User message */}
              <div className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-br from-[var(--color-accent-primary)] to-[var(--color-accent-highlight)] px-4 py-3 text-sm text-white shadow-[var(--color-shadow-glow)]">
                  {m.q}
                </p>
              </div>
              {/* AI message */}
              <div className="flex items-start gap-2.5 mt-1">
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[var(--color-accent-secondary)] to-[var(--color-accent-primary)] text-xs text-white shadow-[var(--color-shadow-glow)] flex-shrink-0 mt-0.5">
                  ✨
                </div>
                <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tl-md bg-[var(--color-bg-card)] px-4 py-3 text-sm leading-relaxed ring-1 ring-[var(--color-border)] text-[var(--color-text-primary)] shadow-[var(--color-shadow-xl)]">
                  {m.a ?? (
                    <span className="inline-flex items-center gap-2 text-[var(--color-text-muted)] animate-pulse">
                      <span className="flex gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-text-secondary)] animate-typing-dot" style={{ animationDelay: '0s' }} />
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-text-secondary)] animate-typing-dot" style={{ animationDelay: '0.2s' }} />
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-text-secondary)] animate-typing-dot" style={{ animationDelay: '0.4s' }} />
                      </span>
                    </span>
                  )}
                </p>
              </div>
            </div>
          ))}
          {chat.length === 0 && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <p className="rounded-xl border border-dashed border-[var(--color-border)] px-6 py-4 text-sm text-[var(--color-text-muted)] bg-[var(--color-bg-card-secondary)] max-w-md">
                Try: "Plan my tasks for today" · "What should I work on first?" · "Break this project into smaller tasks."
              </p>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Chat input area */}
        <form onSubmit={(e) => { e.preventDefault(); ask() }} className="mt-4 flex gap-2">
          <div className="relative flex-1 glow-border">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about your tasks…"
              className="h-12 w-full rounded-2xl border-transparent bg-[var(--color-input-bg)] px-4 text-sm text-[var(--color-input-text)] outline-none transition-all duration-200 placeholder-[var(--color-input-placeholder)]"
            />
          </div>
          <button
            type="submit"
            disabled={askLoading}
            className="h-12 rounded-2xl bg-gradient-to-r from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] px-5 text-sm font-semibold text-white shadow-[var(--color-shadow-glow)] transition-all duration-200 hover:shadow-[var(--color-shadow-focus)] hover:-translate-y-0.5 disabled:opacity-50 disabled:saturate-50 flex items-center"
          >
            {askLoading ? '⏳' : 'Send'}
          </button>
        </form>
      </section>
    </div>
  )
}
