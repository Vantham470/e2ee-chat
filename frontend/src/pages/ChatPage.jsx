import { useEffect, useState } from 'react'
import { getUsers, getMessages, sendMessage } from '../chatApi'
import { loadPrivateKey } from '../crypto/keys'
import { deriveChatKey, encryptMessage, decryptMessage } from '../crypto/messages'

export default function ChatPage({ user, onLogout }) {
  const [users, setUsers] = useState([])
  const [chat, setChat] = useState(null) // { user, key, messages }
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  useEffect(() => { getUsers().then(setUsers) }, [])

  async function readMessages(userId, key) {
    const list = await getMessages(userId)
    return Promise.all(list.map(async (m) => ({ id: m.id, text: await decryptMessage(key, m) })))
  }

  async function openChat(other) {
    setError('')
    const privateKey = await loadPrivateKey(user.username)
    if (!privateKey) return setError('No private key in this browser. Register a new account here.')
    const key = await deriveChatKey(privateKey, other.public_key)
    setChat({ user: other, key, messages: await readMessages(other.id, key) })
  }

  async function send(e) {
    e.preventDefault()
    if (!text.trim()) return
    await sendMessage(chat.user.id, await encryptMessage(chat.key, text))
    setText('')
    const messages = await readMessages(chat.user.id, chat.key)
    setChat((current) => (current.user.id === chat.user.id ? { ...current, messages } : current))
  }

  return (
    <main className="card">
      <style>{`
        .people { display: flex; flex-wrap: wrap; gap: .5rem; margin: 1rem 0; }
        .log { height: 16rem; overflow-y: auto; display: flex; flex-direction: column; gap: .4rem; }
        .bubble { align-self: flex-end; max-width: 80%; margin: 0; padding: .5rem .8rem;
          background: #d5efec; border-radius: 12px 12px 2px 12px; overflow-wrap: anywhere; }
        .send { display: flex; margin: 1rem 0 0; } .send input { flex: 1; min-width: 0; }
      `}</style>
      <h1>Hello, {user.username}</h1>
      <div className="people">
        {users.map((u) => (
          <button key={u.id} aria-pressed={chat?.user.id === u.id} onClick={() => openChat(u)}>{u.username}</button>
        ))}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {chat ? (
        <>
          <h2>{chat.user.username}</h2>
          <div className="log">
            {chat.messages.map((m) => <p className="bubble" key={m.id}>{m.text}</p>)}
          </div>
          <form className="send" onSubmit={send}>
            <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Message" placeholder="Message" />
            <button>Send</button>
          </form>
        </>
      ) : <p>Choose someone to chat with.</p>}
      <button className="link" onClick={onLogout}>Log out</button>
    </main>
  )
}