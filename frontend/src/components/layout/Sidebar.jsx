import { useState } from 'react'
import { useRoomStore } from '../../store/roomStore'
import { useAuthStore } from '../../store/authStore'
import RoomIcon from '../rooms/RoomIcon'
import CreateRoomModal from '../rooms/CreateRoomModal'
import { getRooms } from '../../api/rooms'

export default function Sidebar({ mobile, onJoinVoice }) {
  const { rooms, selectedRoom, setSelectedRoom, setRooms } = useRoomStore()
  const role = useAuthStore((s) => s.role)
  const [showCreate, setShowCreate] = useState(false)

  const handleRoomCreated = () => {
    getRooms().then(setRooms)
    setShowCreate(false)
  }

  const width = mobile ? 'w-14' : 'w-16'

  return (
    <div className={`${width} bg-navy flex flex-col items-center py-3 gap-2 overflow-y-auto flex-shrink-0`}>
      {/* Logo */}
      <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-base mb-1 flex-shrink-0">
        🎓
      </div>
      <div className="w-7 border-b border-white/10 mb-1 flex-shrink-0" />

      {/* Room list */}
      {rooms.map((room) => (
        <RoomIcon
          key={room.roomId}
          room={room}
          selected={selectedRoom?.roomId === room.roomId}
          onClick={() => setSelectedRoom(room)}
        />
      ))}

      <div className="flex-1" />

      {/* Add room — teacher only */}
      {role === 'TEACHER' && (
        <button
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-primary text-white flex items-center justify-center text-xl transition-all mb-2 flex-shrink-0"
          onClick={() => setShowCreate(true)}
          title="Utwórz pokój"
        >
          +
        </button>
      )}

      {showCreate && (
        <CreateRoomModal onClose={() => setShowCreate(false)} onCreated={handleRoomCreated} />
      )}
    </div>
  )
}
