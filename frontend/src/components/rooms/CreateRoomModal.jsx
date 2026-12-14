import { useState } from 'react'
import { createRoom } from '../../api/rooms'
import Modal from '../common/Modal'
import { useToastStore } from '../../store/toastStore'

export default function CreateRoomModal({ onClose, onCreated }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [roomType, setRoomType] = useState('LECTURE')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    try {
      await createRoom(name.trim(), description.trim(), roomType)
      useToastStore.getState().show('Pokój utworzony', 'success')
      onCreated()
    } catch (err) {
      useToastStore.getState().show(err.response?.data?.message || 'Błąd tworzenia pokoju', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Utwórz pokój" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nazwa pokoju</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="np. Matematyka"
            autoFocus
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Opis (opcjonalny)</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Opis pokoju"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Typ pokoju</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRoomType('LECTURE')}
              className={`border-2 rounded-lg p-4 text-center transition-all ${
                roomType === 'LECTURE'
                  ? 'border-primary bg-red-50 text-primary'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <div className="text-3xl mb-1">📚</div>
              <div className="font-medium text-sm">Wykład</div>
              <div className="text-xs text-gray-500 mt-0.5">Nauczyciel prowadzi</div>
            </button>
            <button
              type="button"
              onClick={() => setRoomType('EXAM')}
              className={`border-2 rounded-lg p-4 text-center transition-all ${
                roomType === 'EXAM'
                  ? 'border-primary bg-red-50 text-primary'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <div className="text-3xl mb-1">📝</div>
              <div className="font-medium text-sm">Egzamin</div>
              <div className="text-xs text-gray-500 mt-0.5">Kontrolowany dostęp</div>
            </button>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors"
          >
            Anuluj
          </button>
          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="flex-1 bg-primary hover:bg-primary-dark text-white py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-60"
          >
            {loading ? 'Tworzenie...' : 'Utwórz'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
