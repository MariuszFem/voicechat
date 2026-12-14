import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import AuthPage from './pages/AuthPage'
import AppPage from './pages/AppPage'
import Toast from './components/common/Toast'

export default function App() {
  const token = useAuthStore(s => s.token)
  return (
    <>
      <Routes>
        <Route path="/auth" element={!token ? <AuthPage /> : <Navigate to="/" />} />
        <Route path="/*" element={token ? <AppPage /> : <Navigate to="/auth" />} />
      </Routes>
      <Toast />
    </>
  )
}
