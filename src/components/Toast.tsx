import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'

type ToastTone = 'default' | 'success' | 'error'
type Notify = (message: string, tone?: ToastTone) => void

interface ToastState {
  id: number
  message: string
  tone: ToastTone
}

const ToastContext = createContext<Notify>(() => undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const counter = useRef(0)

  const notify = useCallback<Notify>((message, tone = 'default') => {
    counter.current += 1
    setToast({ id: counter.current, message, tone })
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 2400)
  }, [])

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  return (
    <ToastContext.Provider value={notify}>
      {children}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 z-[60] w-max max-w-[90vw] -translate-x-1/2 rounded-full px-4 py-2 text-sm shadow-lg ${
            toast.tone === 'success'
              ? 'bg-good text-white'
              : toast.tone === 'error'
                ? 'bg-danger text-white'
                : 'bg-ink text-paper'
          }`}
          style={{ bottom: 'calc(6.5rem + env(safe-area-inset-bottom))' }}
        >
          {toast.message}
        </div>
      )}
    </ToastContext.Provider>
  )
}

export function useToast(): Notify {
  return useContext(ToastContext)
}
