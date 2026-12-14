import { useState } from 'react'
import Modal from '../common/Modal'
import { changePassword } from '../../api/users'
import { useAuthStore } from '../../store/authStore'
import { useToastStore } from '../../store/toastStore'

export default function SettingsModal({ onClose }) {
  const { username, role } = useAuthStore()
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState('profile')

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      useToastStore.getState().show('Nowe hasła nie są zgodne', 'error')
      return
    }
    if (newPassword.length < 4) {
      useToastStore.getState().show('Hasło musi mieć co najmniej 4 znaki', 'error')
      return
    }
    setLoading(true)
    try {
      await changePassword(oldPassword, newPassword)
      useToastStore.getState().show('Hasło zmienione pomyślnie', 'success')
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
      onClose()
    } catch (err) {
      useToastStore.getState().show(err.response?.data?.message || 'Błąd zmiany hasła', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Ustawienia" onClose={onClose}>
      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-5 -mx-6 px-6">
        <button
          className={`py-2 px-4 text-sm font-medium transition-colors ${
            tab === 'profile' ? 'text-primary border-b-2 border-primary' : 'text-gray-500'
          }`}
          onClick={() => setTab('profile')}
        >
          Profil
        </button>
        <button
          className={`py-2 px-4 text-sm font-medium transition-colors ${
            tab === 'password' ? 'text-primary border-b-2 border-primary' : 'text-gray-500'
          }`}
          onClick={() => setTab('password')}
        >
          Hasło
        </button>
      </div>

      {tab === 'profile' && (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xl">
              {username?.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-lg">{username}</p>
              <p className="text-sm text-gray-500">
                {role === 'TEACHER' ? '👨‍🏫 Nauczyciel' : '🎒 Student'}
              </p>
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Nazwa użytkownika</span>
              <span className="font-medium text-gray-800">{username}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Rola</span>
              <span className="font-medium text-gray-800">
                {role === 'TEACHER' ? 'Nauczyciel' : 'Student'}
              </span>
            </div>
          </div>
        </div>
      )}

      {tab === 'password' && (
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Obecne hasło</label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Wprowadź obecne hasło"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nowe hasło</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Minimum 4 znaki"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Potwierdź nowe hasło</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Powtórz nowe hasło"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !oldPassword || !newPassword || !confirmPassword}
            className="w-full bg-primary hover:bg-primary-dark text-white py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-60"
          >
            {loading ? 'Zmiana...' : 'Zmień hasło'}
          </button>
        </form>
      )}
    </Modal>
  )
}
