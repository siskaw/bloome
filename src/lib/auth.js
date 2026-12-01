// Akun lokal untuk prototype. Password hanya disimpan sebagai hash PBKDF2 di browser ini.
// Untuk aplikasi sungguhan, pemeriksaan password harus pindah ke server.
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')

export const newSalt = () => hex(crypto.getRandomValues(new Uint8Array(16)))

export async function hashPassword(password, salt) {
  if (!crypto.subtle) throw new Error('Login perlu dibuka lewat localhost atau HTTPS')
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 210000 }, key, 256))
}

export const normalizeEmail = (e) => e.trim().toLowerCase()
export const emailError = (e) => (/^\S+@\S+\.\S+$/.test(e) ? undefined : 'Format email belum benar')
export const passwordError = (p) => (p.length >= 8 && /[a-z]/i.test(p) && /\d/.test(p) ? undefined : 'Minimal 8 karakter, ada huruf dan angka')
