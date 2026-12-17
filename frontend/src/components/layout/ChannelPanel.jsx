import { useState } from 'react'
import { useRoomStore } from '../../store/roomStore'
import { useAuthStore } from '../../store/authStore'
import { useWsStore } from '../../store/wsStore'
import ChannelList from '../channels/ChannelList'
import CreateChannelModal from '../channels/CreateChannelModal'
import SettingsModal from '../modals/SettingsModal'
import { getChannels } from '../../api/rooms'
import Avatar from '../common/Avatar'

export default function ChannelPanel({ onJoinVoice, mobile, fullWidth }) {
  const { selectedRoom, channels, setChannels, selectedChannel, setSelectedChannel } = useRoomStore()
  const { username, role, logout } = useAuthStore()
  const { isInVoice, currentChannelId } = useWsStore()
  const [showCreate, setShowCreate]   = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  const handleChannelCreated = () => {
    if (selectedRoom) getChannels(selectedRoom.roomId).then(setChannels)
    setShowCreate(false)
  }

  const textChannels  = channels.filter(c => c.type === 'TEXT')
  const voiceChannels = channels.filter(c => c.type === 'VOICE')
  const canManage     = selectedRoom?.ownerUsername === username

  // Width classes
  const widthClass = fullWidth
    ? 'flex-1'
    : mobile
      ? 'flex-1'          // fills remaining space next to sidebar
      : 'w-60 flex-shrink-0'

  if (!selectedRoom) {
    return (
      <div className={`${widthClass} bg-navy-light flex items-center justify-center`}>
        <p className="text-gray-400 text-sm text-center px-4">Wybierz pokój z lewego panelu</p>
      </div>
    )
  }

  return (
    <div className={`${widthClass} bg-navy-light flex flex-col min-w-0`}>
      {/* Room header */}
      <div className="px-3 py-3 border-b border-white/10 flex-shrink-0">
        <h2 className="text-white font-semibold text-sm truncate">{selectedRoom.name}</h2>
        <span className={`inline-block text-xs px-1.5 py-0.5 rounded font-medium mt-0.5 ${
          selectedRoom.roomType === 'EXAM' ? 'bg-yellow-600 text-white' : 'bg-blue-600 text-white'
        }`}>
          {selectedRoom.roomType === 'EXAM' ? '📝 Egzamin' : '📚 Wykład'}
        </span>
      </div>

      {/* Channels */}
      <div className="flex-1 overflow-y-auto py-2">
        <ChannelList
          label="TEKSTOWE"
          channels={textChannels}
          selectedId={selectedChannel?.id}
          onSelect={ch => setSelectedChannel(ch)}
          canManage={canManage}
          onAddChannel={() => setShowCreate(true)}
          type="TEXT"
        />
        <ChannelList
          label="GŁOSOWE"
          channels={voiceChannels}
          selectedId={selectedChannel?.id}
          onSelect={ch => onJoinVoice?.(ch)}
          canManage={canManage}
          onAddChannel={() => setShowCreate(true)}
          type="VOICE"
          isInVoice={isInVoice}
          currentChannelId={currentChannelId}
        />
      </div>

      {/* User panel */}
      <div className="bg-navy px-3 py-2 flex items-center gap-2 flex-shrink-0 border-t border-white/10">
        <Avatar name={username} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-medium truncate">{username}</p>
          <p className="text-gray-400 text-xs">{role === 'TEACHER' ? '👨‍🏫 Nauczyciel' : '🎒 Student'}</p>
        </div>
        <button
          className="text-gray-400 hover:text-white p-2 rounded-lg transition-colors touch-manipulation"
          onClick={() => setShowSettings(true)}
          title="Ustawienia"
        >
          ⚙️
        </button>
        <button
          className="text-gray-400 hover:text-red-400 p-2 rounded-lg transition-colors touch-manipulation"
          onClick={logout}
          title="Wyloguj"
        >
          🚪
        </button>
      </div>

      {showCreate && (
        <CreateChannelModal
          roomId={selectedRoom.roomId}
          onClose={() => setShowCreate(false)}
          onCreated={handleChannelCreated}
        />
      )}
      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} />
      )}
    </div>
  )
}
