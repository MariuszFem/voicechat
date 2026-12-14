import { useState } from 'react'
import LoginForm from '../components/auth/LoginForm'
import RegisterForm from '../components/auth/RegisterForm'

export default function AuthPage() {
  const [tab, setTab] = useState('login')

  return (
    <div className="min-h-screen bg-primary flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 my-4">
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🎓</div>
          <h1 className="text-2xl font-bold text-navy">EduConnect</h1>
          <p className="text-gray-500 text-sm mt-1">Platforma edukacyjna</p>
        </div>

        {/* Tab switcher */}
        <div className="flex rounded-lg bg-gray-100 p-1 mb-5">
          {['login', 'register'].map((t) => (
            <button
              key={t}
              className={`flex-1 py-2.5 rounded-md text-sm font-medium transition-all touch-manipulation ${
                tab === t ? 'bg-white text-primary shadow-sm' : 'text-gray-500'
              }`}
              onClick={() => setTab(t)}
            >
              {t === 'login' ? 'Logowanie' : 'Rejestracja'}
            </button>
          ))}
        </div>

        {tab === 'login' ? <LoginForm /> : <RegisterForm />}
      </div>
    </div>
  )
}
