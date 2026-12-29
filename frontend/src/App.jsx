import { useState } from 'react'
import AuthPage from './pages/AuthPage'
import ChatPage from './pages/ChatPage'
import { logout } from './api'

export default function App() {
  const [user, setUser] = useState(null)

  if (!user) return <AuthPage onLogin={setUser} />

  return <ChatPage user={user} onLogout={async () => { await logout(); setUser(null) }} />
}