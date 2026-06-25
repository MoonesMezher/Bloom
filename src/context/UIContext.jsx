import { createContext, useContext, useState, useCallback, useEffect, useId } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { playTap } from '../utils/sounds'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const UIContext = createContext(null)

const toastIcons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
}

const toastStyles = {
  success: 'border-primary/30 bg-surface',
  error: 'border-red-400/40 bg-surface',
  info: 'border-secondary/30 bg-surface',
}

export const UIProvider = ({ children }) => {
  const [toasts, setToasts] = useState([])
  const [modal, setModal] = useState(null)
  const [modalBusy, setModalBusy] = useState(false)
  const titleId = useId()

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now()
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id))
    }, 3200)
  }, [])

  const showModal = useCallback((config) => {
    setModal({ ...config, id: Date.now() })
  }, [])

  const closeModal = useCallback(() => {
    setModal(null)
    setModalBusy(false)
  }, [])

  const confirm = useCallback(
    ({
      title,
      message,
      confirmLabel = 'Confirm',
      cancelLabel = 'Cancel',
      destructive = false,
      onConfirm,
    }) => {
      showModal({
        title,
        message,
        confirmLabel,
        cancelLabel,
        destructive,
        onConfirm: async () => {
          setModalBusy(true)
          try {
            await onConfirm?.()
            closeModal()
          } catch {
            setModalBusy(false)
          }
        },
      })
    },
    [showModal, closeModal]
  )

  useEffect(() => {
    if (!modal) return
    const handleKey = (e) => {
      if (e.key === 'Escape') closeModal()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKey)
    }
  }, [modal, closeModal])

  return (
    <UIContext.Provider value={{ showToast, showModal, closeModal, confirm }}>
      {children}

      {/* Toast stack */}
      <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-[400] flex flex-col gap-2 w-[min(100%,360px)] px-4 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => {
            const Icon = toastIcons[t.type] || Info
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-lg text-sm font-medium text-foreground pointer-events-auto ${toastStyles[t.type]}`}
              >
                <Icon size={18} className={t.type === 'error' ? 'text-red-500' : 'text-primary'} />
                <span className="flex-1">{t.message}</span>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Confirm / custom modal */}
      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[500] flex items-end sm:items-center justify-center p-4 sm:p-6"
            onClick={closeModal}
            role="presentation"
          >
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" aria-hidden="true" />
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative z-10 w-full max-w-md max-h-[min(90vh,640px)] overflow-y-auto bg-surface border border-outline-variant/50 rounded-t-2xl sm:rounded-2xl p-6 shadow-2xl"
            >
              <div className="flex justify-between items-start gap-4 mb-4">
                <h2 id={titleId} className="font-display text-xl text-foreground pr-2">
                  {modal.title}
                </h2>
                <button
                  type="button"
                  onClick={() => { playTap(); closeModal() }}
                  className="p-1.5 rounded-lg text-muted hover:bg-surface-container-low shrink-0"
                  aria-label="Close dialog"
                >
                  <X size={18} />
                </button>
              </div>
              {modal.message && (
                <p className="text-sm text-muted mb-6 leading-relaxed">{modal.message}</p>
              )}
              {modal.children}
              {(modal.onConfirm || modal.cancelLabel !== false) && (
                <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end mt-6">
                  <button
                    type="button"
                    onClick={() => { playTap(); closeModal() }}
                    disabled={modalBusy}
                    className="px-4 py-2.5 rounded-xl border border-outline-variant text-sm font-medium text-muted hover:bg-surface-container-low disabled:opacity-50"
                  >
                    {modal.cancelLabel ?? 'Cancel'}
                  </button>
                  {modal.onConfirm && (
                    <button
                      type="button"
                      onClick={modal.onConfirm}
                      disabled={modalBusy}
                      className={`px-4 py-2.5 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-70 ${
                        modal.destructive
                          ? 'bg-red-500 hover:bg-red-600'
                          : 'gradient-romance'
                      }`}
                    >
                      {modalBusy ? (
                        <>
                          <LoadingSpinner size="sm" className="border-white/30 border-t-white border-r-white/70" />
                          Working…
                        </>
                      ) : (
                        modal.confirmLabel || 'Confirm'
                      )}
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </UIContext.Provider>
  )
}

export const useUI = () => {
  const ctx = useContext(UIContext)
  if (!ctx) throw new Error('useUI must be used within UIProvider')
  return ctx
}
