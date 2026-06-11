import React, { useState, useEffect } from 'react'
import { auth } from '../config/firebase'
import { onAuthStateChanged } from 'firebase/auth'

export default function Profile() {
  const [user, setUser] = useState(null)
  const [studentName, setStudentName] = useState('')
  const [studentId, setStudentId] = useState('')
  const [joined, setJoined] = useState('')
  const [assessment, setAssessment] = useState(null)

  useEffect(() => {
    setStudentName(localStorage.getItem('studentName') || 'Student')
    setStudentId(localStorage.getItem('studentId') || '')

    const saved = localStorage.getItem('placement_assessment')
    if (saved) {
      try { setAssessment(JSON.parse(saved)) } catch {}
    }

    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
      if (firebaseUser?.metadata?.creationTime) {
        setJoined(new Date(firebaseUser.metadata.creationTime).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }))
      }
    })
    return () => unsub()
  }, [])

  const avatar = user?.photoURL
  const email = user?.email || localStorage.getItem('studentName') || ''
  const initials = studentName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'

  const stats = [
    { label: 'Skills Listed', value: assessment?.skills?.length || 0, color: '#10b981' },
    { label: 'Study Hours/Day', value: assessment?.studyHours || 0, color: '#6366f1' },
    { label: 'Roadmap Duration', value: assessment?.roadmapDuration || 'N/A', color: '#f59e0b' },
    { label: 'Target Company', value: assessment?.targetCompany || 'Not Set', color: '#ec4899' },
  ]

  return (
    <div style={{ minHeight: '100%', padding: '2rem', background: 'transparent' }}>
      <div style={{ maxWidth: '860px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', marginBottom: '0.25rem' }}>My Profile</h1>
          <p style={{ color: '#64748b', fontSize: '0.875rem' }}>View and manage your placement preparation profile</p>
        </div>

        {/* Profile Card */}
        <div style={{
          background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.07)', borderRadius: '1.5rem',
          padding: '2rem', marginBottom: '1.5rem',
          display: 'flex', alignItems: 'center', gap: '2rem',
          flexWrap: 'wrap'
        }}>
          <div style={{ position: 'relative' }}>
            {avatar ? (
              <img src={avatar} alt="avatar" style={{ width: '5rem', height: '5rem', borderRadius: '50%', border: '3px solid #10b981', objectFit: 'cover' }} />
            ) : (
              <div style={{
                width: '5rem', height: '5rem', borderRadius: '50%',
                background: 'linear-gradient(135deg, #10b981, #14b8a6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.5rem', fontWeight: 800, color: '#fff',
                border: '3px solid rgba(16,185,129,0.4)'
              }}>
                {initials}
              </div>
            )}
            <div style={{
              position: 'absolute', bottom: 4, right: 4,
              width: '1rem', height: '1rem', borderRadius: '50%',
              background: '#10b981', border: '2px solid #020617'
            }} />
          </div>

          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.25rem' }}>{studentName}</h2>
            <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{email}</p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981', fontWeight: 600 }}>
                🎓 Student
              </span>
              {assessment?.branch && (
                <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.3)', color: '#818cf8', fontWeight: 600 }}>
                  {assessment.branch}
                </span>
              )}
              {assessment?.year && (
                <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem', borderRadius: '9999px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', color: '#fbbf24', fontWeight: 600 }}>
                  {assessment.year}
                </span>
              )}
            </div>
            {joined && <p style={{ color: '#475569', fontSize: '0.75rem', marginTop: '0.75rem' }}>Joined {joined}</p>}
          </div>
        </div>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          {stats.map((s) => (
            <div key={s.label} style={{
              background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255,255,255,0.06)', borderRadius: '1rem',
              padding: '1.25rem', textAlign: 'center'
            }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: s.color, marginBottom: '0.25rem' }}>
                {s.value}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Skills section */}
        {assessment?.skills?.length > 0 && (
          <div style={{
            background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.06)', borderRadius: '1.25rem',
            padding: '1.5rem', marginBottom: '1.5rem'
          }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '1rem' }}>Technical Skills</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {assessment.skills.map(skill => (
                <span key={skill} style={{
                  fontSize: '0.8rem', padding: '0.375rem 0.75rem', borderRadius: '0.5rem',
                  background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)',
                  color: '#6ee7b7', fontWeight: 500
                }}>{skill}</span>
              ))}
            </div>
          </div>
        )}

        {/* Weak Areas */}
        {assessment?.weakAreas?.length > 0 && (
          <div style={{
            background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.06)', borderRadius: '1.25rem',
            padding: '1.5rem', marginBottom: '1.5rem'
          }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '1rem' }}>Areas to Improve</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {assessment.weakAreas.map(area => (
                <span key={area} style={{
                  fontSize: '0.8rem', padding: '0.375rem 0.75rem', borderRadius: '0.5rem',
                  background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)',
                  color: '#fcd34d', fontWeight: 500
                }}>{area}</span>
              ))}
            </div>
          </div>
        )}

        {/* Account Info */}
        <div style={{
          background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.06)', borderRadius: '1.25rem',
          padding: '1.5rem'
        }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '1rem' }}>Account Details</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { label: 'Display Name', value: studentName },
              { label: 'Email', value: email },
              { label: 'Auth Provider', value: user?.providerData?.[0]?.providerId === 'google.com' ? 'Google OAuth' : 'Email & Password' },
              { label: 'Firebase UID', value: user?.uid ? `${user.uid.slice(0, 12)}...` : 'N/A' },
            ].map(row => (
              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ fontSize: '0.875rem', color: '#64748b' }}>{row.label}</span>
                <span style={{ fontSize: '0.875rem', color: '#cbd5e1', fontWeight: 500 }}>{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
