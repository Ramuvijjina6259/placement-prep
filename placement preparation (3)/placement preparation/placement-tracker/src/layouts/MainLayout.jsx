import React, { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

// ─── Icons (inline SVG to avoid extra deps) ──────────────────────────────────
const HomeIcon = () => (
  <svg className="sidebar-link-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} style={{ width: '1.25rem', height: '1.25rem' }}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
)
const ChartIcon = () => (
  <svg className="sidebar-link-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} style={{ width: '1.25rem', height: '1.25rem' }}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
)
const MenuIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: '1.25rem', height: '1.25rem' }}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
  </svg>
)
const CloseIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: '1.25rem', height: '1.25rem' }}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
)
const LogoMark = () => (
  <div className="logomark">
    <svg className="logomark-svg" fill="currentColor" viewBox="0 0 20 20">
      <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
    </svg>
  </div>
)

const NAV_LINKS = [
  { to: '/', label: 'Assessment', icon: <HomeIcon /> },
  { to: '/dashboard', label: 'Dashboard', icon: <ChartIcon /> },
]

// ─── Sidebar (desktop) ────────────────────────────────────────────────────────
function Sidebar({ onClose, isMobile = false }) {
  return (
    <aside className={`sidebar ${isMobile ? 'mobile' : 'desktop'}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-info-wrapper">
          <LogoMark />
          <div>
            <div className="logo-title">Placement Prep</div>
            <div className="logo-subtitle">AI Tracker</div>
          </div>
        </div>
        {isMobile && (
          <button onClick={onClose} className="btn-ghost">
            <CloseIcon />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <p className="sidebar-nav-title">Navigation</p>
        {NAV_LINKS.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={isMobile ? onClose : undefined}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : 'inactive'}`
            }
          >
            {icon}
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-footer-card">
          <p className="sidebar-footer-title">Placement Season</p>
          <p className="sidebar-footer-subtitle">2025 – 2026</p>
        </div>
      </div>
    </aside>
  )
}

// ─── Top Navbar ───────────────────────────────────────────────────────────────
function Navbar({ onMenuToggle }) {
  const location = useLocation()
  const pageTitle = location.pathname === '/' ? 'Assessment' : 'Dashboard'

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          onClick={onMenuToggle}
          className="btn-ghost navbar-toggle-btn"
          aria-label="Toggle menu"
        >
          <MenuIcon />
        </button>
        <div>
          <h1 className="navbar-page-title">{pageTitle}</h1>
          <p className="navbar-page-subtitle">Placement Preparation Tracker</p>
        </div>
      </div>

      <div className="navbar-right">
        <div className="navbar-status-badge">
          <div className="status-dot animate-pulse-slow"></div>
          <span className="status-text">AI Active</span>
        </div>
        <div className="navbar-avatar">
          S
        </div>
      </div>
    </header>
  )
}

// ─── Main Layout ──────────────────────────────────────────────────────────────
export default function MainLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="app-layout">
      {/* Ambient Background Glows */}
      <div className="ambient-glow-left animate-spin-slow" />
      <div className="ambient-glow-right animate-spin-slow" />

      {/* Desktop sidebar */}
      <div className="sidebar-desktop-wrapper">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="mobile-sidebar-overlay">
          <div
            className="mobile-overlay-backdrop"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="mobile-sidebar-pane animate-slide-up">
            <Sidebar isMobile onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="content-pane">
        <Navbar onMenuToggle={() => setSidebarOpen(true)} />
        <main className="main-viewport">
          {children}
        </main>
      </div>
    </div>
  )
}
