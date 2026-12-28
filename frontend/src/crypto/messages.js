// ECDH -> HKDF -> AES-GCM for one-to-one messages.
const toBase64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
const fromBase64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0))

export async function deriveChatKey(myPrivateKey, theirPublicKey) {
  const publicKey = await crypto.subtle.importKey(
    'spki', fromBase64(theirPublicKey), { name: 'ECDH', namedCurve: 'P-256' }, false, [])
  const secret = await crypto.subtle.deriveBits({ name: 'ECDH', public: publicKey }, myPrivateKey, 256)
  const material = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(), info: new TextEncoder().encode('e2ee-chat message v1') },
    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
}

export async function encryptMessage(chatKey, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12)) // new for every message
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chatKey, new TextEncoder().encode(text))
  return { iv: toBase64(iv), ciphertext: toBase64(data) }
}

export async function decryptMessage(chatKey, { iv, ciphertext }) {
  const data = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromBase64(iv) }, chatKey, fromBase64(ciphertext))
  return new TextDecoder().decode(data)
}