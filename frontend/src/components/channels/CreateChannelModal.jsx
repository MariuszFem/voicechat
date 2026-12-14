import { useState } from 'react'
import { createChannel } from '../../api/rooms'
import Modal from '../common/Modal'
import { useToastStore } from '../../store/toastStore'

export default function CreateChannelModal({ roomId, onClose, onCreated }) {
  const [name, setName] = useState('')
  const [type, setType] = useState('TEXT')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    try {
      await createChannel(roomId, name.trim(), type)
      useToastStore.getState().show('Kanał utworzony', 'success')
      onCreated()
    } catch (err) {
      useToastStore.getState().show(err.response?.data?.message || 'Błąd tworzenia kanału', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Utwórz kanał" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nazwa kanału</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="np. ogólny"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Typ kanału</label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setType('TEXT')}
              className={`flex-1 border-2 rounded-lg p-3 text-center transition-all ${
                type === 'TEXT'
                  ? 'border-primary bg-red-50 text-primary'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <div className="text-xl mb-1">#</div>
              <div className="text-sm font-medium">Tekstowy</div>
            </button>
            <button
              type="button"
              onClick={() => setType('VOICE')}
              className={`flex-1 border-2 rounded-lg p-3 text-center transition-all ${
                type === 'VOICE'
                  ? 'border-primary bg-red-50 text-primary'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}
            >
              <div className="text-xl mb-1">🔊</div>
              <div className="text-sm font-medium">Głosowy</div>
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
