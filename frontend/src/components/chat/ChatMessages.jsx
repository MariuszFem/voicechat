import { useEffect, useRef } from 'react'
import Avatar from '../common/Avatar'

function formatTime(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  return d.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })
}

function SystemMessage({ msg }) {
  const icons = {
    RAISE_HAND: '✋',
    MIC_STATUS: '🎤',
    WHITEBOARD: '🖊',
    MUTE: '🔇',
    KICK: '👢',
  }
  const labels = {
    RAISE_HAND: 'podniósł rękę',
    MIC_STATUS: msg.content,
    WHITEBOARD: 'udostępnił tablicę',
    MUTE: 'został wyciszony',
    KICK: 'został wyrzucony',
  }
  return (
    <div className="flex items-center justify-center py-1">
      <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
        {icons[msg.type]} {msg.sender} {labels[msg.type] || msg.content}
      </span>
    </div>
  )
}

export default function ChatMessages({ messages, myUsername }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center text-gray-400">
          <div className="text-4xl mb-2">💬</div>
          <p className="text-sm">Brak wiadomości. Napisz pierwszą!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
      {messages.map((msg, i) => {
        if (msg.type !== 'CHAT' && msg.type !== undefined && msg.type !== null) {
          return <SystemMessage key={i} msg={msg} />
        }

        const isMine = msg.sender === myUsername
        const prevMsg = messages[i - 1]
        const isGrouped = prevMsg?.sender === msg.sender && prevMsg?.type === 'CHAT'

        return (
          <div
            key={i}
            className={`flex gap-3 ${isMine ? 'flex-row-reverse' : ''} ${isGrouped ? 'mt-0.5' : 'mt-3'}`}
          >
            {!isGrouped ? (
              <Avatar name={msg.sender} size="sm" />
            ) : (
              <div className="w-8 flex-shrink-0" />
            )}
            <div className={`max-w-xs lg:max-w-md ${isMine ? 'items-end' : 'items-start'} flex flex-col`}>
              {!isGrouped && (
                <div className={`flex items-baseline gap-2 mb-0.5 ${isMine ? 'flex-row-reverse' : ''}`}>
                  <span className="text-sm font-medium text-gray-800">{msg.sender}</span>
                  <span className="text-xs text-gray-400">{formatTime(msg.timestamp)}</span>
                </div>
              )}
              <div
                className={`px-3 py-2 rounded-2xl text-sm break-words ${
                  isMine
                    ? 'bg-primary text-white rounded-tr-sm'
                    : 'bg-gray-100 text-gray-800 rounded-tl-sm'
                }`}
              >
                {msg.content}
              </div>
            </div>
          </div>
        )
      })}
      <div ref={bottomRef} />
    </div>
  )
}
