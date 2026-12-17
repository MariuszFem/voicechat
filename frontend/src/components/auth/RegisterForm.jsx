import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { register } from '../../api/auth'

export default function RegisterForm() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [role, setRole] = useState('STUDENT')
  const [teacherCode, setTeacherCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const setAuth = useAuthStore((s) => s.setAuth)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!username.trim() || !password.trim()) {
      setError('Wypełnij wszystkie pola')
      return
    }
    if (password !== confirm) {
      setError('Hasła nie są zgodne')
      return
    }
    if (password.length < 4) {
      setError('Hasło musi mieć co najmniej 4 znaki')
      return
    }
    setLoading(true)
    try {
      const data = await register(username.trim(), password, role, teacherCode)
      setAuth(data.token, data.username, data.role)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Błąd rejestracji. Spróbuj ponownie.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Role picker */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Rola</label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole('STUDENT')}
            className={`border-2 rounded-lg p-3 text-center transition-all ${
              role === 'STUDENT'
                ? 'border-primary bg-red-50 text-primary'
                : 'border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            <div className="text-2xl mb-1">🎒</div>
            <div className="text-sm font-medium">Student</div>
          </button>
          <button
            type="button"
            onClick={() => setRole('TEACHER')}
            className={`border-2 rounded-lg p-3 text-center transition-all ${
              role === 'TEACHER'
                ? 'border-primary bg-red-50 text-primary'
                : 'border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            <div className="text-2xl mb-1">👨‍🏫</div>
            <div className="text-sm font-medium">Nauczyciel</div>
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Nazwa użytkownika</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          placeholder="Wybierz nazwę użytkownika"
          autoComplete="username"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Hasło</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          placeholder="Minimum 4 znaki"
          autoComplete="new-password"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Potwierdź hasło</label>
        <input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          placeholder="Powtórz hasło"
          autoComplete="new-password"
        />
      </div>
      {role === 'TEACHER' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Kod wykładowcy</label>
          <input
            type="password"
            value={teacherCode}
            onChange={(e) => setTeacherCode(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            placeholder="Kod od administratora"
          />
        </div>
      )}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary hover:bg-primary-dark text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? 'Rejestracja...' : 'Zarejestruj się'}
      </button>
    </form>
  )
}
