import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Profile from './pages/Profile'
import Feedback from './pages/Feedback'
import AssessmentPage from './pages/AssessmentPage'
import Quiz from './pages/Quiz'

function RequireAuth({ children }) {
  const token = localStorage.getItem('token')
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/*"
        element={
          <RequireAuth>
            <MainLayout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/assessment" element={<AssessmentPage />} />
                <Route path="/feedback" element={<Feedback />} />
                <Route path="/quiz" element={<Quiz />} />
                {/* 404 fallback */}
                <Route
                  path="*"
                  element={
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '1rem', textAlign: 'center', padding: '2rem' }}>
                      <div style={{ fontSize: '4rem', fontWeight: 800, background: 'linear-gradient(135deg, #10b981, #14b8a6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>404</div>
                      <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#f8fafc' }}>Page not found</h2>
                      <p style={{ color: '#64748b', fontSize: '0.875rem' }}>The page you're looking for doesn't exist.</p>
                      <a href="/" style={{ marginTop: '0.5rem', padding: '0.625rem 1.5rem', background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', borderRadius: '0.75rem', fontWeight: 600, textDecoration: 'none', fontSize: '0.875rem' }}>Go Home</a>
                    </div>
                  }
                />
              </Routes>
            </MainLayout>
          </RequireAuth>
        }
      />
    </Routes>
  )
}
