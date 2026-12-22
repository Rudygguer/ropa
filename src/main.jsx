import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Ropa from './Ropa.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <header className="topbar">
      <a href="https://rudygguer.github.io/" className="home-btn" title="Volver a Mis apps">🏠 Mis apps</a>
      <span className="brand">👔 Ropa</span>
    </header>
    <main>
      <Ropa />
    </main>
  </StrictMode>,
)
