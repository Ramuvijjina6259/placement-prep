import React, { useState, useEffect } from 'react'
import { submitAssessment } from '../../services/api'

const BRANCHES = ['Computer Science', 'Information Technology', 'ECE', 'EEE', 'Mechanical', 'Civil', 'Chemical', 'Other']
const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year']
const TARGET_COMPANIES = ['Google', 'Microsoft', 'Amazon', 'Infosys', 'TCS', 'Wipro', 'Accenture', 'Cognizant', 'Other']
const SKILLS_LIST = ['Data Structures', 'Algorithms', 'OOP', 'DBMS', 'OS', 'CN', 'React', 'Node.js', 'Python', 'Java', 'SQL', 'System Design', 'Git', 'Linux', 'Other']
const WEAK_AREAS = ['Aptitude', 'Logical Reasoning', 'Verbal', 'Coding', 'Core CS', 'Communication', 'Problem Solving']

const SKILL_ICONS = {
  'Data Structures': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
    </svg>
  ),
  'Algorithms': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
  'OOP': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  ),
  'DBMS': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75" />
    </svg>
  ),
  'OS': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12v10.5a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15.75V5.25A2.25 2.25 0 015.25 3h13.5A2.25 2.25 0 0121 5.25z" />
    </svg>
  ),
  'CN': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-.778.099-1.533.284-2.253" />
    </svg>
  ),
  'React': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 12h18M12 12m-9 0a9 9 0 1118 0 9 9 0 01-18 0zm9-9a9 9 0 110 18 9 9 0 010-18zm-9 9a9 9 0 1118 0 9 9 0 01-18 0z" />
    </svg>
  ),
  'Node.js': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 9.75L16.5 12l-2.25 2.25m-4.5 0L7.5 12l2.25-2.25M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z" />
    </svg>
  ),
  'Python': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25" />
    </svg>
  ),
  'Java': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
    </svg>
  ),
  'SQL': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
    </svg>
  ),
  'System Design': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m.94-3.197a5.971 5.971 0 00-.94 3.197M15 10c0 1.657-1.343 3-3 3s-3-1.343-3-3 1.343-3 3-3 3 1.343 3 3zm9 10c0-2.21-3.582-4-8-4s-8 1.79-8 4m0-6c0-2.21 3.582-4 8-4s8 1.79 8 4" />
    </svg>
  ),
  'Git': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6a3 3 0 110-6 3 3 0 010 6zm0 0v12m0 0a3 3 0 100 6 3 3 0 000-6zm0-6h6a3 3 0 110 6h-6m0-6H6a3 3 0 100 6h6" />
    </svg>
  ),
  'Linux': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
  'Other': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
    </svg>
  ),
}

const WEAK_AREA_ICONS = {
  'Aptitude': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  ),
  'Logical Reasoning': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
    </svg>
  ),
  'Verbal': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  ),
  'Coding': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    </svg>
  ),
  'Core CS': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
    </svg>
  ),
  'Communication': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  ),
  'Problem Solving': (
    <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  ),
}

const ALL_ICONS = { ...SKILL_ICONS, ...WEAK_AREA_ICONS }

const INITIAL = {
  name: '', branch: '', year: '', targetCompany: '',
  skills: [], otherSkills: '', weakAreas: [], studyHours: '2',
  roadmapDuration: '4 Months',
}

// Toggle a value in an array
function toggleItem(arr, item) {
  return arr.includes(item) ? arr.filter(x => x !== item) : [...arr, item]
}

const FALLBACK_ICON = (
  <svg style={{ width: '0.875rem', height: '0.875rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
  </svg>
)

// Multi-select pill grid
function PillSelect({ options, selected, onChange, colorClass = 'brand' }) {
  return (
    <div className="pill-select-grid">
      {options.map((opt) => {
        const active = selected.includes(opt)
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(toggleItem(selected, opt))}
            className={`pill-button ${active ? 'active' : 'inactive'}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}
          >
            {ALL_ICONS[opt] || FALLBACK_ICON}
            <span>{opt}</span>
          </button>
        )
      })}
    </div>
  )
}

// Field wrapper with label
function Field({ label, children, required }) {
  return (
    <div className="form-field-wrapper">
      <label className="form-field-label">
        {label} {required && <span className="form-field-required-star">*</span>}
      </label>
      {children}
    </div>
  )
}

// Inline validation
function validate(form) {
  const errors = {}
  if (!form.name.trim()) errors.name = 'Name is required'
  if (!form.branch) errors.branch = 'Select your branch'
  if (!form.year) errors.year = 'Select your year'
  if (!form.targetCompany) errors.targetCompany = 'Select a target company'
  if (form.skills.length === 0) errors.skills = 'Select at least one skill'
  return errors
}

export default function AssessmentForm({ onSubmit, onReset }) {
  const [form, setForm] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const customSkills = form.otherSkills
    ? form.otherSkills.split(',').map(s => s.trim()).filter(s => s.length > 0)
    : []

  useEffect(() => {
    const saved = localStorage.getItem('placement_assessment')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setForm(parsed)
        setSubmitted(true)
      } catch (e) {
        console.error('Error parsing assessment', e)
      }
    } else {
      const storedName = localStorage.getItem('studentName')
      if (storedName) {
        setForm(prev => ({ ...prev, name: storedName }))
      }
    }
  }, [])

  const set = (key, val) => {
    setForm(prev => ({ ...prev, [key]: val }))
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: undefined }))
  }

  const handleReset = () => {
    localStorage.removeItem('placement_assessment')
    localStorage.removeItem('placement_weekly_plan')
    setForm(INITIAL)
    setErrors({})
    setSubmitted(false)
    if (onReset) onReset()
  }

  const handleOtherSkillsChange = (text) => {
    const oldCustom = form.otherSkills
      ? form.otherSkills.split(',').map(s => s.trim()).filter(s => s.length > 0)
      : []
    const newCustom = text
      ? text.split(',').map(s => s.trim()).filter(s => s.length > 0)
      : []

    const added = newCustom.filter(s => !oldCustom.includes(s))
    const removed = oldCustom.filter(s => !newCustom.includes(s))

    let updatedSkills = [...form.skills]
    added.forEach(s => {
      if (!updatedSkills.includes(s) && !SKILLS_LIST.includes(s)) {
        updatedSkills.push(s)
      }
    })
    updatedSkills = updatedSkills.filter(s => !removed.includes(s))

    setForm(prev => ({
      ...prev,
      otherSkills: text,
      skills: updatedSkills
    }))
    if (errors.skills) {
      setErrors(prev => ({ ...prev, skills: undefined }))
    }
  }

  const handleSkillsChange = (val) => {
    if (!val.includes('Other')) {
      const updated = val.filter(s => SKILLS_LIST.includes(s) && s !== 'Other')
      setForm(prev => ({
        ...prev,
        skills: updated,
        otherSkills: ''
      }))
    } else {
      setForm(prev => ({
        ...prev,
        skills: val
      }))
    }
    if (errors.skills) {
      setErrors(prev => ({ ...prev, skills: undefined }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate(form)
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    setLoading(true)
    setSubmitError('')

    // Always save locally and unlock the coach panel immediately
    localStorage.setItem('placement_assessment', JSON.stringify(form))
    localStorage.removeItem('placement_weekly_plan')

    try {
      const durationMap = {
        '1 Month': '1',
        '3 Months': '3',
        '4 Months': '4',
        '6 Months': '6'
      }
      const durationVal = durationMap[form.roadmapDuration] || '3'

      const res = await submitAssessment({
        name: form.name,
        branch: form.branch,
        year: form.year,
        targetCompany: form.targetCompany,
        skills: form.skills,
        weakAreas: form.weakAreas,
        studyHours: form.studyHours,
        duration: durationVal
      })

      if (res && res.success) {
        // Update token and student info from backend
        localStorage.setItem('token', res.token)
        localStorage.setItem('studentId', res.data.id || res.data._id)
        localStorage.setItem('studentName', res.data.name)
      }
    } catch (err) {
      // Backend failed — that's ok, we already saved locally.
      // The AI Coach will still open with the local assessment data.
      console.warn('Backend assessment failed (plan generation may use local data):', err.message)
    } finally {
      setLoading(false)
    }

    // Always unlock the coach panel
    if (onSubmit) onSubmit(form)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="submitted-state-container animate-fade-in">
        <div className="submitted-icon-box">
          <svg className="submitted-icon-svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div style={{ textAlign: 'center' }}>
          <h3 className="submitted-heading">Assessment Submitted!</h3>
          <p className="submitted-paragraph">Your personalized plan is being generated.</p>
        </div>
        <div className="submitted-actions-row">
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="btn-primary submitted-edit-btn"
          >
            Edit Details
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="submitted-reset-btn"
          >
            Reset Form
          </button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="assessment-form animate-fade-in">
      {/* Row: Name + Branch */}
      <div className="form-grid">
        <Field label="Full Name" required>
          <input
            type="text"
            placeholder="e.g. Arjun Sharma"
            value={form.name}
            onChange={e => set('name', e.target.value)}
            className={`input-field ${errors.name ? 'error' : ''}`}
          />
          {errors.name && <p className="form-error-msg">{errors.name}</p>}
        </Field>

        <Field label="Branch" required>
          <select
            value={form.branch}
            onChange={e => set('branch', e.target.value)}
            className={`input-field ${errors.branch ? 'error' : ''}`}
          >
            <option value="">Select branch</option>
            {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          {errors.branch && <p className="form-error-msg">{errors.branch}</p>}
        </Field>
      </div>

      {/* Row: Year + Target Company */}
      <div className="form-grid">
        <Field label="Academic Year" required>
          <select
            value={form.year}
            onChange={e => set('year', e.target.value)}
            className={`input-field ${errors.year ? 'error' : ''}`}
          >
            <option value="">Select year</option>
            {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          {errors.year && <p className="form-error-msg">{errors.year}</p>}
        </Field>

        <Field label="Target Company" required>
          <select
            value={form.targetCompany}
            onChange={e => set('targetCompany', e.target.value)}
            className={`input-field ${errors.targetCompany ? 'error' : ''}`}
          >
            <option value="">Select company</option>
            {TARGET_COMPANIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {errors.targetCompany && <p className="form-error-msg">{errors.targetCompany}</p>}
        </Field>
      </div>

      {/* Current Skills */}
      <Field label="Current Skills" required>
        <PillSelect
          options={[...SKILLS_LIST.filter(s => s !== 'Other'), ...customSkills, 'Other']}
          selected={form.skills}
          onChange={handleSkillsChange}
        />
        {form.skills.includes('Other') && (
          <div className="animate-fade-in" style={{ marginTop: '1rem' }}>
            <label className="form-field-label" style={{ fontSize: '0.875rem', marginBottom: '0.5rem', display: 'block' }}>
              Specify other skill
            </label>
            <input
              type="text"
              placeholder="e.g. Go, AWS, Docker"
              value={form.otherSkills || ''}
              onChange={e => handleOtherSkillsChange(e.target.value)}
              className="input-field"
              style={{ width: '100%' }}
            />
          </div>
        )}
        {errors.skills && <p className="form-error-msg">{errors.skills}</p>}
      </Field>

      {/* Weak Areas */}
      <Field label="Weak Areas">
        <PillSelect
          options={WEAK_AREAS}
          selected={form.weakAreas}
          onChange={val => set('weakAreas', val)}
        />
      </Field>

      {/* Row: Study Hours + Roadmap Duration */}
      <div className="form-grid">
        <Field label={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
            <svg style={{ width: '0.875rem', height: '0.875rem', color: '#64748b' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Daily Study Hours: {form.studyHours}h</span>
          </span>
        }>
          <div className="study-hours-slider-row">
            <input
              type="range"
              min="1" max="12"
              value={form.studyHours}
              onChange={e => set('studyHours', e.target.value)}
              className="slider-range-bar"
            />
            <span className="slider-value-display">{form.studyHours}h</span>
          </div>
          <div className="slider-labels-row">
            <span>1h</span><span>12h</span>
          </div>
        </Field>

        <Field label={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
            <svg style={{ width: '0.875rem', height: '0.875rem', color: '#64748b' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Roadmap Duration</span>
          </span>
        }>
          <select
            value={form.roadmapDuration}
            onChange={e => set('roadmapDuration', e.target.value)}
            className="input-field"
          >
            <option value="1 Month">1 Month (Fast-Track Prep)</option>
            <option value="3 Months">3 Months (Accelerated Roadmap)</option>
            <option value="4 Months">4 Months (Standard Roadmap)</option>
            <option value="6 Months">6 Months (Deep-Dive Roadmap)</option>
          </select>
        </Field>
      </div>

      {/* Submit */}
      {submitError && (
        <div style={{ color: '#ef4444', fontSize: '0.875rem', marginBottom: '1rem', textAlign: 'center' }}>
          {submitError}
        </div>
      )}
      <div className="form-submit-row">
        <button type="submit" disabled={loading} className="btn-primary form-submit-btn">
          {loading ? (
            <>
              <div className="loading-spinner" />
              Generating Plan…
            </>
          ) : (
            <>
              Generate My Placement Plan
              <svg style={{ width: '1rem', height: '1rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </>
          )}
        </button>
      </div>
    </form>
  )
}
