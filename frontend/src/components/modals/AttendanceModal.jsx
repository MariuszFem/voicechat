import { useEffect, useState } from 'react'
import Modal from '../common/Modal'
import { getRoomAttendance } from '../../api/rooms'
import Avatar from '../common/Avatar'

function formatTime(ts) {
  if (!ts) return '-'
  return new Date(ts).toLocaleString('pl-PL', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

export default function AttendanceModal({ roomId, onClose }) {
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!roomId) return
    getRoomAttendance(roomId)
      .then((data) => { setAttendance(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [roomId])

  return (
    <Modal title="Lista obecności" onClose={onClose} wide>
      {loading ? (
        <div className="text-center py-8 text-gray-500">Ładowanie...</div>
      ) : attendance.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-4xl mb-2">📋</div>
          <p className="text-gray-500">Brak danych o obecności</p>
        </div>
      ) : (
        <div className="space-y-1">
          <div className="grid grid-cols-3 gap-4 px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100">
            <span>Użytkownik</span>
            <span>Dołączył</span>
            <span>Opuścił</span>
          </div>
          {attendance.map((a, i) => (
            <div key={i} className="grid grid-cols-3 gap-4 px-3 py-2.5 hover:bg-gray-50 rounded-lg items-center">
              <div className="flex items-center gap-2">
                <Avatar name={a.username} size="sm" />
                <span className="text-sm font-medium text-gray-800">{a.username}</span>
              </div>
              <span className="text-sm text-gray-600">{formatTime(a.joinedAt)}</span>
              <span className="text-sm text-gray-600">{a.leftAt ? formatTime(a.leftAt) : <span className="text-green-600 font-medium">Obecny</span>}</span>
            </div>
          ))}
        </div>
      )}
    </Modal>
  )
}
