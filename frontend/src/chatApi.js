// Fake server. Replace these two areas with API/WebSocket calls later.
import { createKeyPair } from './crypto/keys'

const messages = {} // stores only iv + ciphertext, like the real database
let users

export async function getUsers() {
  users ??= Promise.all(['Rosany', 'Taehyung'].map(async (username, i) =>
    ({ id: i + 2, username, public_key: (await createKeyPair()).publicKey })))
  return users
}

export async function getMessages(userId) {
  return [...(messages[userId] ?? [])]
}

export async function sendMessage(userId, { iv, ciphertext }) {
  const list = (messages[userId] ??= [])
  list.push({ id: list.length + 1, iv, ciphertext })
}