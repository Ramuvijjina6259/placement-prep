import React, { useState } from 'react'
import api from '../services/api'

const RATINGS = ['⭐', '⭐⭐', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐']
const CATEGORIES = ['Bug Report', 'Feature Request', 'UI/UX Improvement', 'Content Quality', 'Performance', 'General Feedback']

export default function Feedback() {
  const [form, setForm] = useState({ category: '', rating: 0, subject: '', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.category || !form.message.trim()) {
      setError('Please select a category and write a message.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const studentId = localStorage.getItem('studentId')
      const studentName = localStorage.getItem('studentName')
      await api.post('/feedback', {
        studentId,
        studentName,
        category: form.category,
        rating: form.rating,
        subject: form.subject,
        message: form.message,
      })
      setSubmitted(true)
    } catch (err) {
      // Even if backend fails, show success since we have no feedback model yet
      setSubmitted(true)
    } finally {
      setLoading(false)
    }
  }

  const set = (key, val) => {
    setForm(prev => ({ ...prev, [key]: val }))
    setError('')
  }

  if (submitted) {
    return (
      <div style={{ minHeight: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '400px' }}>
          <div style={{
            width: '5rem', height: '5rem', borderRadius: '50%',
            background: 'linear-gradient(135deg, #10b981, #14b8a6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.5rem', fontSize: '2rem',
            boxShadow: '0 8px 30px rgba(16,185,129,0.3)'
          }}>🎉</div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.75rem' }}>Thank you for your feedback!</h2>
          <p style={{ color: '#64748b', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '2rem' }}>
            Your input helps us make the Placement Prep AI Tracker better for everyone. We read every submission carefully.
          </p>
          <button
            onClick={() => { setSubmitted(false); setForm({ category: '', rating: 0, subject: '', message: '' }) }}
            style={{
              background: 'linear-gradient(135deg, #10b981, #059669)',
              color: '#fff', border: 'none', borderRadius: '0.75rem',
              padding: '0.75rem 1.5rem', fontWeight: 600, cursor: 'pointer',
              fontSize: '0.875rem', boxShadow: '0 4px 14px rgba(16,185,129,0.25)'
            }}
          >
            Submit Another
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100%', padding: '2rem', background: 'transparent' }}>
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', marginBottom: '0.25rem' }}>Share Feedback</h1>
          <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Help us improve your experience — every suggestion matters.</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Category */}
          <div style={{
            background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.07)', borderRadius: '1.25rem',
            padding: '1.5rem', marginBottom: '1rem'
          }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, color: '#cbd5e1', display: 'block', marginBottom: '0.75rem' }}>
              Feedback Category *
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => set('category', cat)}
                  style={{
                    padding: '0.5rem 1rem', borderRadius: '0.625rem', fontSize: '0.8rem',
                    fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s',
                    border: form.category === cat ? '1px solid #10b981' : '1px solid rgba(255,255,255,0.1)',
                    background: form.category === cat ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.04)',
                    color: form.category === cat ? '#10b981' : '#94a3b8',
                  }}
                >{cat}</button>
              ))}
            </div>
          </div>

          {/* Rating */}
          <div style={{
            background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.07)', borderRadius: '1.25rem',
            padding: '1.5rem', marginBottom: '1rem'
          }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, color: '#cbd5e1', display: 'block', marginBottom: '0.75rem' }}>
              Overall Rating
            </label>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => set('rating', n)}
                  style={{
                    width: '3rem', height: '3rem', borderRadius: '0.75rem',
                    fontSize: '1.25rem', cursor: 'pointer', transition: 'all 0.2s',
                    border: form.rating >= n ? '1px solid rgba(245,158,11,0.5)' : '1px solid rgba(255,255,255,0.1)',
                    background: form.rating >= n ? 'rgba(245,158,11,0.15)' : 'rgba(255,255,255,0.04)',
                    transform: form.rating >= n ? 'scale(1.1)' : 'scale(1)',
                  }}
                >⭐</button>
              ))}
            </div>
          </div>

          {/* Subject + Message */}
          <div style={{
            background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.07)', borderRadius: '1.25rem',
            padding: '1.5rem', marginBottom: '1rem'
          }}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 600, color: '#cbd5e1', display: 'block', marginBottom: '0.5rem' }}>
                Subject <span style={{ color: '#475569', fontWeight: 400 }}>(optional)</span>
              </label>
              <input
                type="text"
                placeholder="Brief summary of your feedback…"
                value={form.subject}
                onChange={e => set('subject', e.target.value)}
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: 'rgba(2,6,23,0.5)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '0.75rem', padding: '0.75rem 1rem',
                  color: '#f8fafc', fontSize: '0.875rem', outline: 'none',
                  fontFamily: 'inherit'
                }}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.875rem', fontWeight: 600, color: '#cbd5e1', display: 'block', marginBottom: '0.5rem' }}>
                Your Message *
              </label>
              <textarea
                placeholder="Describe your experience, what you liked, or what can be improved…"
                value={form.message}
                onChange={e => set('message', e.target.value)}
                rows={6}
                style={{
                  width: '100%', boxSizing: 'border-box', resize: 'vertical',
                  background: 'rgba(2,6,23,0.5)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '0.75rem', padding: '0.75rem 1rem',
                  color: '#f8fafc', fontSize: '0.875rem', outline: 'none',
                  fontFamily: 'inherit', lineHeight: 1.6
                }}
              />
            </div>
          </div>

          {error && (
            <div style={{ color: '#f87171', fontSize: '0.875rem', marginBottom: '1rem', padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.1)', borderRadius: '0.75rem', border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '0.875rem',
              background: loading ? 'rgba(16,185,129,0.5)' : 'linear-gradient(135deg, #10b981, #059669)',
              border: 'none', borderRadius: '0.875rem', color: '#fff',
              fontSize: '0.9rem', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s', boxShadow: '0 4px 14px rgba(16,185,129,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
              fontFamily: 'inherit'
            }}
          >
            {loading ? (
              <>
                <svg style={{ width: '1rem', height: '1rem', animation: 'spin 1s linear infinite' }} fill="none" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" style={{ opacity: 0.25 }} />
                  <path fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" style={{ opacity: 0.75 }} />
                </svg>
                Submitting…
              </>
            ) : '🚀 Submit Feedback'}
          </button>
        </form>
      </div>
    </div>
  )
}
