import { useState, useEffect } from 'react'
import { useRoomStore } from '../../store/roomStore'
import { useAuthStore } from '../../store/authStore'
import { useWsStore } from '../../store/wsStore'
import { getRoomAttendance } from '../../api/rooms'
import { getAllUsers } from '../../api/users'
import DmPanel from '../dm/DmPanel'
import Avatar from '../common/Avatar'
import AttendanceModal from '../modals/AttendanceModal'

export default function MembersPanel() {
  const { selectedRoom } = useRoomStore()
  const { participants, isInVoice } = useWsStore()
  const { username: myUsername } = useAuthStore()
  const [tab, setTab] = useState('members')
  const [attendance, setAttendance] = useState([])
  const [users, setUsers] = useState([])
  const [showAttendance, setShowAttendance] = useState(false)

  useEffect(() => {
    getAllUsers().then(setUsers).catch(() => {})
  }, [])

  useEffect(() => {
    if (!selectedRoom) return
    getRoomAttendance(selectedRoom.roomId)
      .then(setAttendance)
      .catch(() => {})
  }, [selectedRoom?.roomId])

  return (
    <div className="w-60 bg-gray-50 border-l border-gray-200 flex flex-col" style={{ minWidth: '240px', maxWidth: '240px' }}>
      {/* Tab switcher */}
      <div className="flex border-b border-gray-200">
        <button
          className={`flex-1 py-2.5 text-xs font-medium transition-colors ${
            tab === 'members' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setTab('members')}
        >
          Uczestnicy
        </button>
        <button
          className={`flex-1 py-2.5 text-xs font-medium transition-colors ${
            tab === 'dm' ? 'text-primary border-b-2 border-primary' : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setTab('dm')}
        >
          Wiadomości
        </button>
      </div>

      {tab === 'members' && (
        <div className="flex-1 overflow-y-auto p-3">
          {isInVoice && participants.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Na kanale głosowym — {participants.length}
              </p>
              {participants.map((p) => (
                <div key={p.peerId} className="flex items-center gap-2 py-1.5">
                  <div className="relative">
                    <Avatar name={p.username} size="sm" />
                    {p.isMuted && (
                      <span className="absolute -bottom-0.5 -right-0.5 text-xs">🔇</span>
                    )}
                    {p.isHandRaised && (
                      <span className="absolute -top-1 -right-1 text-xs">✋</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800 truncate">
                      {p.username}
                      {p.isSelf && <span className="text-xs text-gray-400 ml-1">(Ty)</span>}
                    </p>
                    <p className="text-xs text-gray-500">
                      {p.role === 'TEACHER' ? '👨‍🏫' : '🎒'} {p.role === 'TEACHER' ? 'Nauczyciel' : 'Student'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedRoom && (
            <>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Obecni — {attendance.length}
                </p>
                {selectedRoom.ownerUsername === myUsername && (
                  <button
                    className="text-xs text-primary hover:underline"
                    onClick={() => setShowAttendance(true)}
                  >
                    Lista
                  </button>
                )}
              </div>
              {attendance.map((a, i) => (
                <div key={i} className="flex items-center gap-2 py-1">
                  <Avatar name={a.username || a} size="sm" />
                  <span className="text-sm text-gray-700 truncate">{a.username || a}</span>
                </div>
              ))}
              {attendance.length === 0 && (
                <p className="text-xs text-gray-400 text-center py-4">Brak uczestników</p>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'dm' && (
        <div className="flex-1 overflow-hidden">
          <DmPanel users={users} myUsername={myUsername} />
        </div>
      )}

      {showAttendance && (
        <AttendanceModal
          roomId={selectedRoom?.roomId}
          onClose={() => setShowAttendance(false)}
        />
      )}
    </div>
  )
}
