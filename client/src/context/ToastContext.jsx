import { createContext, useCallback, useContext, useState } from 'react'

const ToastContext = createContext()
let nextId = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const push = useCallback((message, type) => {
    const id = ++nextId
    setToasts((ts) => [...ts, { id, message, type }])
    setTimeout(() => setToasts((ts) => ts.filter((t) => t.id !== id)), 3500)
  }, [])

  const toast = {
    success: (m) => push(m, 'success'),
    error: (m) => push(m, 'error'),
  }

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-2xl shadow-[var(--color-shadow-xl)] text-sm font-medium text-white max-w-xs animate-slide-up border border-[var(--color-border)] backdrop-blur-sm ${t.type === 'error' ? 'bg-rose-600/90 text-rose-50 ring-1 ring-rose-500/30' : 'bg-emerald-600/90 text-emerald-50 ring-1 ring-emerald-500/30'}`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
