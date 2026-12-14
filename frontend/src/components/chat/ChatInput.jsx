import { useState } from 'react'

export default function ChatInput({ onSend, placeholder = 'Napisz wiadomość...' }) {
  const [text, setText] = useState('')

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  const submit = () => {
    const trimmed = text.trim()
    if (!trimmed) return
    onSend(trimmed)
    setText('')
  }

  return (
    <div className="px-4 py-3 border-t border-gray-200 bg-white">
      <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1 bg-transparent text-sm text-gray-800 outline-none placeholder-gray-400"
        />
        <button
          onClick={submit}
          disabled={!text.trim()}
          className="text-primary disabled:text-gray-300 transition-colors p-1"
          title="Wyślij"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M2 21l21-9L2 3v7l15 2-15 2z" />
          </svg>
        </button>
      </div>
    </div>
  )
}
