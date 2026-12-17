import { useEffect, useState, useRef } from 'react'
import { useWsStore } from '../../store/wsStore'
import { useWebSocket } from '../../hooks/useWebSocket'
import { getDmHistory } from '../../api/users'
import Avatar from '../common/Avatar'
import ChatInput from '../chat/ChatInput'

function formatTime(ts) {
  if (!ts) return ''
  const d = new Date(ts)
  return d.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })
}

export default function DmConversation({ otherUser, myUsername, onBack }) {
  const { dmMessages, addDmMessage, clearDmUnread } = useWsStore()
  const ws = useWebSocket()
  const bottomRef = useRef(null)
  const messages = dmMessages[otherUser] || []

  useEffect(() => {
    clearDmUnread(otherUser)
    // Load history
    getDmHistory(otherUser)
      .then((history) => {
        // podmieniamy, a nie dopisujemy - inaczej historia się dubluje
        useWsStore.setState((s) => ({ dmMessages: { ...s.dmMessages, [otherUser]: history } }))
      })
      .catch(() => {})

    // Connect DM WebSocket
    ws.connectDm(myUsername, (msg) => {
      if (msg.sender === otherUser || msg.recipient === otherUser) {
        addDmMessage(otherUser, msg)
      }
    })
  }, [otherUser])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = (text) => {
    const msg = {
      targetUser: otherUser,
      content: text,
      sender: myUsername,
      type: 'DM',
      timestamp: new Date().toISOString(),
    }
    ws.sendDm(msg)
    addDmMessage(otherUser, msg)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 px-3 py-2.5 border-b border-gray-200 bg-white">
        <button
          className="text-gray-500 hover:text-gray-700 transition-colors"
          onClick={onBack}
        >
          ←
        </button>
        <Avatar name={otherUser} size="sm" />
        <span className="text-sm font-medium text-gray-800">{otherUser}</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-gray-400">Zacznij rozmowę</p>
          </div>
        )}
        {messages.map((msg, i) => {
          const isMine = msg.sender === myUsername
          return (
            <div
              key={i}
              className={`flex gap-2 mt-2 ${isMine ? 'flex-row-reverse' : ''}`}
            >
              <Avatar name={msg.sender} size="sm" />
              <div className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                <div className={`px-3 py-2 rounded-2xl text-sm break-words max-w-xs ${
                  isMine ? 'bg-primary text-white rounded-tr-sm' : 'bg-gray-100 text-gray-800 rounded-tl-sm'
                }`}>
                  {msg.content}
                </div>
                <span className="text-xs text-gray-400 mt-0.5">{formatTime(msg.timestamp)}</span>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <ChatInput onSend={handleSend} placeholder={`Napisz do ${otherUser}...`} />
    </div>
  )
}
