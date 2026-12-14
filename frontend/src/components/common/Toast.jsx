import { useToastStore } from '../../store/toastStore'

const typeStyles = {
  error: 'bg-red-600 text-white',
  success: 'bg-green-600 text-white',
  info: 'bg-navy text-white',
}

const typeIcons = {
  error: '❌',
  success: '✅',
  info: 'ℹ️',
}

export default function Toast() {
  const { toasts, remove } = useToastStore()

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start gap-3 px-4 py-3 rounded-xl shadow-lg pointer-events-auto transition-all ${typeStyles[toast.type] || typeStyles.info}`}
        >
          <span className="text-sm flex-shrink-0">{typeIcons[toast.type]}</span>
          <p className="text-sm flex-1">{toast.message}</p>
          <button
            onClick={() => remove(toast.id)}
            className="opacity-70 hover:opacity-100 transition-opacity text-lg leading-none flex-shrink-0"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
