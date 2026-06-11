import React from 'react'
import { Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'

export default function App() {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* 404 fallback */}
        <Route
          path="*"
          element={
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-6">
              <div className="text-6xl font-bold text-gradient">404</div>
              <h2 className="text-xl font-semibold text-white">Page not found</h2>
              <p className="text-slate-400 text-sm">The page you're looking for doesn't exist.</p>
              <a href="/" className="btn-primary mt-2">Go Home</a>
            </div>
          }
        />
      </Routes>
    </MainLayout>
  )
}
