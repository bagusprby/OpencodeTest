import { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext(null)

let toastId = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = ++toastId
    setToasts(prev => [...prev, { id, message, type, exiting: false }])
    
    setTimeout(() => {
      setToasts(prev => prev.map(t => 
        t.id === id ? { ...t, exiting: true } : t
      ))
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id))
      }, 300)
    }, duration)
  }, [])

  const toast = {
    success: (msg) => addToast(msg, 'success'),
    error: (msg) => addToast(msg, 'error'),
    info: (msg) => addToast(msg, 'info'),
    warning: (msg) => addToast(msg, 'warning')
  }

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`
              px-4 py-3 rounded-lg shadow-lg text-white font-medium
              ${t.type === 'success' ? 'bg-emerald-500' : ''}
              ${t.type === 'error' ? 'bg-red-500' : ''}
              ${t.type === 'info' ? 'bg-blue-500' : ''}
              ${t.type === 'warning' ? 'bg-amber-500' : ''}
              ${t.exiting ? 'toast-exit' : 'toast-enter'}
            `}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}
