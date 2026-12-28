// ECDH key pair for end-to-end encryption.
const ECDH = { name: 'ECDH', namedCurve: 'P-256' }

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('e2ee-chat', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('keys')
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

// The private key is non-extractable: it can be used but not exported.
export async function createKeyPair() {
  const { publicKey, privateKey } = await crypto.subtle.generateKey(ECDH, false, ['deriveBits'])
  const bytes = new Uint8Array(await crypto.subtle.exportKey('spki', publicKey))
  return { publicKey: btoa(String.fromCharCode(...bytes)), privateKey }
}

export async function savePrivateKey(username, key) {
  const db = await openDb()
  await new Promise((resolve, reject) => {
    const tx = db.transaction('keys', 'readwrite')
    tx.objectStore('keys').put(key, username)
    tx.oncomplete = resolve
    tx.onabort = () => reject(tx.error)
  })
  db.close()
}

export async function loadPrivateKey(username) {
  const db = await openDb()
  const key = await new Promise((resolve, reject) => {
    const req = db.transaction('keys').objectStore('keys').get(username)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  db.close()
  return key
}