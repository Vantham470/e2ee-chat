import { useState } from 'react'
import { login, register } from '../api'
import { createKeyPair, savePrivateKey } from '../crypto/keys'

export default function AuthPage({ onLogin }) {
  const [isNew, setIsNew] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (isNew) {
        const { publicKey, privateKey } = await createKeyPair()
        await register(username, password, publicKey)
        // Saved only after the server accepts, so a taken username
        // can't overwrite an existing key.
        await savePrivateKey(username, privateKey)
      }
      onLogin(await login(username, password))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="card">
      <h1>{isNew ? 'Create your account' : 'Log in'}</h1>
      <p>Private chat between you and your friends.</p>
      <form onSubmit={submit}>
        <label>
          Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            autoComplete={isNew ? 'new-password' : 'current-password'} minLength={8} required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{isNew ? 'Create account' : 'Log in'}</button>
      </form>
      <button className="link" onClick={() => { setIsNew(!isNew); setError('') }}>
        {isNew ? 'I already have an account' : 'Create an account'}
      </button>
    </main>
  )
}