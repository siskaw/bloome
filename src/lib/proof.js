// Foto hasil buket: florist mengirim, pelanggan menyetujui atau minta revisi satu kali.
export const PROOF_LIMIT = 30 * 60 * 1000

export const needsProof = (o) => o.items.some((i) => i.custom)
export const proofLeft = (o, now = Date.now()) => Math.max(0, Math.ceil((new Date(o.proof.at).getTime() + PROOF_LIMIT - now) / 1000))

// none: belum ada foto · wait: menunggu pelanggan · revise: diminta ulang · ok: boleh dikirim
export function proofState(o, now = Date.now()) {
  if (!needsProof(o)) return 'ok'
  if (!o.proof) return 'none'
  if (o.proof.status === 'wait') return proofLeft(o, now) ? 'wait' : 'ok' // diam = setuju
  return o.proof.status
}

// Perkecil foto di browser supaya muat di penyimpanan lokal.
export async function shrink(file) {
  const img = await createImageBitmap(file)
  const c = document.createElement('canvas')
  const k = Math.min(1, 520 / Math.max(img.width, img.height))
  c.width = Math.round(img.width * k)
  c.height = Math.round(img.height * k)
  const g = c.getContext('2d')
  g.fillStyle = '#fff'
  g.fillRect(0, 0, c.width, c.height)
  g.drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.75)
}
