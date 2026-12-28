import { useState } from 'react'
import AuthPage from './pages/AuthPage'
import { logout } from './api'
import { createKeyPair } from './crypto/keys'
import { deriveChatKey, encryptMessage, decryptMessage } from './crypto/messages'

export default function App() {
  const [user, setUser] = useState(null)
  const [text, setText] = useState('Hello World! from Vevinho')
  const [result, setResult] = useState(null)

  // Temporary test: two pretend users in one browser.
  async function testEncryption() {
    const me = await createKeyPair()
    const friend = await createKeyPair()
    const myKey = await deriveChatKey(me.privateKey, friend.publicKey)
    const friendKey = await deriveChatKey(friend.privateKey, me.publicKey)
    const sent = await encryptMessage(myKey, text)
    setResult({ sent: sent.ciphertext, received: await decryptMessage(friendKey, sent) })
  }

  if (!user) return <AuthPage onLogin={setUser} />

  return (
    <main className="card">
      <h1>Hello, {user.username}</h1>
      <p>Encryption test</p>
      <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Test message" />
      <button onClick={testEncryption}>Encrypt and decrypt</button>
      {result && (
        <div style={{ overflowWrap: 'anywhere' }}>
          <p>Server would see: {result.sent}</p>
          <p>Friend reads: {result.received}</p>
        </div>
      )}
      <button className="link" onClick={async () => { await logout(); setUser(null) }}>Log out</button>
    </main>
  )
}