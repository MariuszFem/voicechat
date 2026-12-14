import { useEffect, useState } from 'react'
import { useRoomStore } from '../../store/roomStore'
import { useWsStore } from '../../store/wsStore'
import { useAuthStore } from '../../store/authStore'
import { getMessages } from '../../api/rooms'
import ChatMessages from './ChatMessages'
import ChatInput from './ChatInput'

export default function TextChannelView({ ws }) {
  const { selectedChannel } = useRoomStore()
  const { messages, setMessages } = useWsStore()
  const { username } = useAuthStore()

  useEffect(() => {
    if (!selectedChannel) return
    getMessages(selectedChannel.id)
      .then((msgs) => setMessages(msgs))
      .catch(() => {})
  }, [selectedChannel?.id, setMessages])

  const handleSend = (text) => {
    if (!text.trim() || !selectedChannel) return
    ws.sendChat(selectedChannel.id, {
      type: 'CHAT',
      content: text,
      sender: username,
    })
  }

  return (
    <div className="flex flex-col h-full">
      {/* Channel header */}
      <div className="px-4 py-3 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-2">
          <span className="text-gray-500 text-lg">#</span>
          <h2 className="font-semibold text-gray-800">{selectedChannel?.name}</h2>
        </div>
        <p className="text-xs text-gray-500 mt-0.5">Kanał tekstowy</p>
      </div>

      <ChatMessages messages={messages} myUsername={username} />
      <ChatInput onSend={handleSend} />
    </div>
  )
}
