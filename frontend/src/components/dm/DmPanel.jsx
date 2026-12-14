import { useState } from 'react'
import { useWsStore } from '../../store/wsStore'
import Avatar from '../common/Avatar'
import DmConversation from './DmConversation'

export default function DmPanel({ users, myUsername }) {
  const { dmUnread } = useWsStore()
  const [search, setSearch] = useState('')
  const [openUser, setOpenUser] = useState(null)

  const filtered = users
    .filter((u) => u.username !== myUsername)
    .filter((u) => u.username.toLowerCase().includes(search.toLowerCase()))

  if (openUser) {
    return (
      <DmConversation
        otherUser={openUser}
        myUsername={myUsername}
        onBack={() => setOpenUser(null)}
      />
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Szukaj użytkownika..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-white"
        />
      </div>
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 && (
          <p className="text-center text-xs text-gray-400 py-4">Brak użytkowników</p>
        )}
        {filtered.map((u) => {
          const unread = dmUnread[u.username] || 0
          return (
            <button
              key={u.username}
              className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-gray-100 transition-colors text-left"
              onClick={() => setOpenUser(u.username)}
            >
              <Avatar name={u.username} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800 font-medium truncate">{u.username}</p>
                <p className="text-xs text-gray-500 truncate">
                  {u.role === 'TEACHER' ? '👨‍🏫 Nauczyciel' : '🎒 Student'}
                </p>
              </div>
              {unread > 0 && (
                <span className="bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
