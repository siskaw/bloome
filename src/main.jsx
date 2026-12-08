import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { installPressEffect } from './lib/motion'

installPressEffect()

// Browser HP sering membuka ulang halaman terakhir (mis. #/login).
// Saat aplikasi baru dibuka, mulai lagi dari layar pembuka.
if (!sessionStorage.getItem('bloome-opened')) {
  sessionStorage.setItem('bloome-opened', '1')
  if (/^#\/(login|onboarding)(\?|$)/.test(location.hash)) history.replaceState(null, '', location.pathname + '#/')
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
