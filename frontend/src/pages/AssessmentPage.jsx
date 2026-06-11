import React from 'react'
import AssessmentForm from '../components/Assessment/AssessmentForm'

export default function AssessmentPage({ onSubmit, onReset }) {
  return (
    <div style={{ minHeight: '100%', padding: '2rem 1.5rem', background: 'transparent' }}>
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            fontSize: '0.75rem', fontWeight: 600, color: '#10b981',
            background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)',
            padding: '0.25rem 0.75rem', borderRadius: '9999px',
            textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem'
          }}>
            Step 1
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', marginBottom: '0.5rem' }}>Student Assessment</h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.6 }}>
            Tell us about yourself so we can build the perfect placement roadmap for you. This information personalizes your AI Coach experience.
          </p>
        </div>

        <div style={{
          background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.06)', borderRadius: '1.5rem',
          padding: '2rem'
        }}>
          <AssessmentForm onSubmit={onSubmit} onReset={onReset} />
        </div>
      </div>
    </div>
  )
}
