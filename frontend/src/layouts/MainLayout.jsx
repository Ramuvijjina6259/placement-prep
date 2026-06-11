import React, { useState, useRef, useEffect } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { auth } from '../config/firebase'
import { signOut, onAuthStateChanged } from 'firebase/auth'

// ─── Icons ────────────────────────────────────────────────────────────────────
const HomeIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} style={{ width: '1.125rem', height: '1.125rem' }}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
)
const ChartIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} style={{ width: '1.125rem', height: '1.125rem' }}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
)
const AssessmentIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} style={{ width: '1.125rem', height: '1.125rem' }}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
  </svg>
)
const FeedbackIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} style={{ width: '1.125rem', height: '1.125rem' }}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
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
const QuizIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} style={{ width: '1.125rem', height: '1.125rem' }}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
)

const NAV_LINKS = [
  { to: '/', label: 'AI Coach', icon: <HomeIcon />, end: true },
  { to: '/assessment', label: 'Assessment', icon: <AssessmentIcon />, end: false },
  { to: '/dashboard', label: 'Dashboard', icon: <ChartIcon />, end: false },
  { to: '/quiz', label: 'Practice Quiz', icon: <QuizIcon />, end: false },
  { to: '/feedback', label: 'Feedback', icon: <FeedbackIcon />, end: false },
]

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function Sidebar({ onClose, isMobile = false }) {
  return (
    <aside className={`sidebar ${isMobile ? 'mobile' : 'desktop'}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-info-wrapper">
          <div className="logomark">
            <svg className="logomark-svg" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
            </svg>
          </div>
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
        {NAV_LINKS.map(({ to, label, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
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

// ─── Profile Dropdown ─────────────────────────────────────────────────────────
function ProfileDropdown({ onClose }) {
  const navigate = useNavigate()
  const studentName = localStorage.getItem('studentName') || 'Student'
  const email = auth.currentUser?.email || ''

  const handleLogout = async () => {
    try {
      await signOut(auth)
    } catch {}
    localStorage.removeItem('token')
    localStorage.removeItem('studentId')
    localStorage.removeItem('studentName')
    navigate('/login')
  }

  return (
    <div style={{
      position: 'absolute', top: 'calc(100% + 0.75rem)', right: 0,
      width: '220px', background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem',
      boxShadow: '0 20px 40px rgba(0,0,0,0.4)', zIndex: 200,
      overflow: 'hidden', animation: 'fadeIn 0.15s ease'
    }}>
      <div style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <p style={{ fontSize: '0.875rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.125rem' }}>{studentName}</p>
        <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{email}</p>
      </div>
      <div style={{ padding: '0.5rem' }}>
        {[
          { label: '👤  My Profile', path: '/profile' },
          { label: '📋  Assessment', path: '/assessment' },
          { label: '💬  Feedback', path: '/feedback' },
        ].map(item => (
          <button
            key={item.path}
            onClick={() => { navigate(item.path); onClose() }}
            style={{
              width: '100%', textAlign: 'left', padding: '0.625rem 0.75rem',
              borderRadius: '0.625rem', border: 'none', cursor: 'pointer',
              background: 'transparent', color: '#cbd5e1', fontSize: '0.875rem',
              fontWeight: 500, transition: 'all 0.15s', fontFamily: 'inherit',
              display: 'flex', alignItems: 'center', gap: '0.5rem'
            }}
            onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.06)'}
            onMouseLeave={e => e.target.style.background = 'transparent'}
          >
            {item.label}
          </button>
        ))}
        <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '0.5rem 0' }} />
        <button
          onClick={handleLogout}
          style={{
            width: '100%', textAlign: 'left', padding: '0.625rem 0.75rem',
            borderRadius: '0.625rem', border: 'none', cursor: 'pointer',
            background: 'transparent', color: '#f87171', fontSize: '0.875rem',
            fontWeight: 500, transition: 'all 0.15s', fontFamily: 'inherit',
          }}
          onMouseEnter={e => e.target.style.background = 'rgba(239,68,68,0.08)'}
          onMouseLeave={e => e.target.style.background = 'transparent'}
        >
          🚪  Sign Out
        </button>
      </div>
    </div>
  )
}

// ─── Top Navbar ───────────────────────────────────────────────────────────────
function Navbar({ onMenuToggle }) {
  const location = useLocation()
  const [showDropdown, setShowDropdown] = useState(false)
  const [firebaseUser, setFirebaseUser] = useState(null)
  const dropdownRef = useRef(null)

  const pageTitles = {
    '/': 'AI Coach',
    '/dashboard': 'Dashboard',
    '/assessment': 'Assessment',
    '/profile': 'My Profile',
    '/feedback': 'Feedback',
  }
  const pageTitle = pageTitles[location.pathname] || 'Placement Prep'
  const studentName = localStorage.getItem('studentName') || 'Student'
  const initials = studentName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, setFirebaseUser)
    return unsub
  }, [])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button onClick={onMenuToggle} className="btn-ghost navbar-toggle-btn" aria-label="Toggle menu">
          <MenuIcon />
        </button>
        <div>
          <h1 className="navbar-page-title">{pageTitle}</h1>
          <p className="navbar-page-subtitle">Placement Preparation Tracker</p>
        </div>
      </div>

      <div className="navbar-right">
        <div className="navbar-status-badge" style={{ display: 'flex' }}>
          <div className="status-dot animate-pulse-slow"></div>
          <span className="status-text">AI Active</span>
        </div>

        {/* Profile Button */}
        <div ref={dropdownRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setShowDropdown(d => !d)}
            style={{
              width: '2.25rem', height: '2.25rem', borderRadius: '50%',
              border: '2px solid rgba(16,185,129,0.4)', cursor: 'pointer',
              overflow: 'hidden', background: 'linear-gradient(135deg, #10b981, #14b8a6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.8rem', fontWeight: 700, color: '#fff',
              transition: 'all 0.2s',
              boxShadow: showDropdown ? '0 0 0 3px rgba(16,185,129,0.25)' : 'none'
            }}
            title="Profile"
          >
            {firebaseUser?.photoURL ? (
              <img src={firebaseUser.photoURL} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : initials}
          </button>
          {showDropdown && <ProfileDropdown onClose={() => setShowDropdown(false)} />}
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
          <div className="mobile-overlay-backdrop" onClick={() => setSidebarOpen(false)} />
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
