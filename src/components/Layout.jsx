import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className={`app-shell ${menuOpen ? 'menu-open' : ''}`}>
      <aside className={`sidebar ${menuOpen ? 'is-open' : ''}`}>
        <div className="sidebar-brand">Genius</div>
        <nav>
          <NavLink to="/" end onClick={closeMenu}>Dashboard</NavLink>
          <NavLink to="/campaigns" onClick={closeMenu}>Campañas</NavLink>
          <NavLink to="/landings" onClick={closeMenu}>Landings</NavLink>
        </nav>
        <button
          type="button"
          className="sidebar-close-btn"
          aria-label="Cerrar menú"
          onClick={closeMenu}
        >
          ×
        </button>
      </aside>

      {menuOpen && <div className="sidebar-backdrop" onClick={closeMenu} />}

      <div className="main-area">
        <header className="topbar">
          <span className="topbar-title">Genius Agency — Panel interno</span>
          <button
            type="button"
            className="menu-toggle-btn"
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            ☰
          </button>
        </header>
        <Outlet />
      </div>
    </div>
  )
}