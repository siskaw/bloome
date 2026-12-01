export const calmMotion = () => document.documentElement.dataset.calm === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches

// Foto produk terbang ke ikon keranjang.
export function flyToCart(img) {
  const cart = document.querySelector('[data-cart]')
  if (!img || !cart || calmMotion()) return
  const a = img.getBoundingClientRect()
  const b = cart.getBoundingClientRect()
  if (!a.width || !b.width) return
  const el = img.cloneNode()
  Object.assign(el.style, { position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, zIndex: 100, borderRadius: '24px', objectFit: 'cover', pointerEvents: 'none' })
  el.setAttribute('aria-hidden', 'true')
  document.body.append(el)
  const dx = b.left + b.width / 2 - a.left - a.width / 2
  const dy = b.top + b.height / 2 - a.top - a.height / 2
  const go = el.animate([
    { transform: 'none', opacity: 1 },
    { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 60}px) scale(.45)`, opacity: 1, offset: 0.55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.08)`, opacity: 0.6 },
  ], { duration: 650, easing: 'cubic-bezier(.4,0,.3,1)' })
  go.onfinish = go.oncancel = () => el.remove()
}

// Redup sekejap saat disentuh, supaya ketukan cepat pun terasa.
export function installPressEffect() {
  const press = (e) => {
    const el = e.target.closest?.('button, a, [role="button"]')
    if (!el || el.disabled || el.dataset.stem) return
    el.animate([{ opacity: 0.7 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' })
  }
  document.addEventListener('pointerdown', press)
  document.addEventListener('click', (e) => { if (e.detail === 0) press(e) }) // keyboard
}
