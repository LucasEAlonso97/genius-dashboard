import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useState } from 'react'

export default function Layout() {

  const [isMenuOpen, setIsMenuOpen] = useState(false) // Estado para la visualizacion del menu lateral responsive en anchos pequeños

  const openLateralMenu = () => {
    setIsMenuOpen(true)
  }

  const closeLateralMenu = () => {
    setIsMenuOpen(false)
  }


  return (
    <div className="app-shell">
      <aside className={`sidebar ${isMenuOpen ? 'is-open' : ''}`}>
        <div className="sidebar-brand">Genius</div>
        <nav>
          <NavLink to="/" end onClick={closeMenu}>Dashboard</NavLink>
          <NavLink to="/campaigns" onClick={closeMenu}>Campañas</NavLink>
          <NavLink to="/landings" onClick={closeMenu}>Landings</NavLink>
        </nav>
        <div className='menu-close'>
        <button type="button" onClick={closeLateralMenu}  className="menu-close-btn">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
        </div>
      </aside>

      {menuOpen && <div className="sidebar-backdrop" onClick={closeMenu} />}

      <div className="main-area">
        <div className="header-genius">
          <header className="topbar">Genius Agency — Panel interno</header>
          <button type="button" onClick={openLateralMenu} className="menu-toggle">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>
        <Outlet />
      </div>
    </div>
  )
}