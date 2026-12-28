import { useState } from 'react'
import AuthPage from './pages/AuthPage'
import { logout } from './api'

export default function App() {
  const [user, setUser] = useState(null)

  if (!user) return <AuthPage onLogin={setUser} />

  return (
    <main className="card">
      <h1>Hello, {user.username}</h1>
      <p>Your chats will appear here.</p>
      <button onClick={async () => { await logout(); setUser(null) }}>Log out</button>
    </main>
  )
}
