// Set to false when the Django API is ready.
const USE_FAKE = true

const fakeUsers = new Map() // cleared when the page reloads

async function fake(path, body) {
  if (path === 'register') {
    if (fakeUsers.has(body.username)) throw new Error('That username is taken. Try another one.')
    fakeUsers.set(body.username, body.password)
  }
  if (path === 'login' && fakeUsers.get(body.username) !== body.password) {
    throw new Error('Wrong username or password.')
  }
  return { id: 1, username: body?.username }
}

const cookie = (name) => document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1]

async function post(path, body) {
  if (USE_FAKE) return fake(path, body)
  await fetch('/api/csrf/')
  const res = await fetch(`/api/${path}/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': cookie('csrftoken') },
    body: JSON.stringify(body ?? {}),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.detail ?? 'The request failed. Try again.')
  return data
}

export const register = (username, password, publicKey) =>
  post('register', { username, password, public_key: publicKey })
export const login = (username, password) => post('login', { username, password })
export const logout = () => post('logout')
