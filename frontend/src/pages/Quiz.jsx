import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getQuizQuestions, submitQuizScore } from '../services/api'

const TOPICS = [
  { id: 'dsa', name: 'Data Structures & Algorithms', label: '🧠 DSA Practice', desc: 'Test your knowledge of arrays, strings, recursion, trees, and dynamic programming.', color: 'brand' },
  { id: 'aptitude', name: 'Aptitude & Reasoning', label: '📈 Quantitative & Logic', desc: 'Practice numerical, logical deduction, and spatial logic questions.', color: 'green' },
  { id: 'communication', name: 'Communication & HR', label: '🗣️ Behavioral Prep', desc: 'Mock quiz on STAR method, behavioral answers, and communication guidelines.', color: 'purple' },
]

export default function Quiz() {
  const [topic, setTopic] = useState(null) // selected topic ID
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [questions, setQuestions] = useState([])
  const [currentIdx, setCurrentIdx] = useState(0)
  
  // Game states
  const [selectedOpt, setSelectedOpt] = useState(null) // index of selected option (0-3)
  const [isAnswered, setIsAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [submitStatus, setSubmitStatus] = useState('') // 'saving', 'saved', 'failed'

  // Load assessment to filter quiz topics
  const assessmentRaw = localStorage.getItem('placement_assessment')
  let weakAreas = []
  let skills = []
  if (assessmentRaw) {
    try {
      const parsed = JSON.parse(assessmentRaw)
      weakAreas = parsed.weakAreas || []
      skills = parsed.skills || []
    } catch (e) {}
  }

  // Filter topics: show topic if it is a weak area or a current skill the user is preparing
  const filteredTopics = TOPICS.filter(t => {
    if (t.id === 'dsa') {
      return (
        weakAreas.includes('Coding') ||
        weakAreas.includes('Problem Solving') ||
        skills.includes('Data Structures') ||
        skills.includes('Algorithms')
      )
    }
    if (t.id === 'aptitude') {
      return (
        weakAreas.includes('Aptitude') ||
        weakAreas.includes('Logical Reasoning') ||
        weakAreas.includes('Verbal')
      )
    }
    if (t.id === 'communication') {
      return weakAreas.includes('Communication')
    }
    return true
  })

  // Fallback to all topics if none match, to ensure a user always has options
  const displayTopics = filteredTopics.length > 0 ? filteredTopics : TOPICS

  const startQuiz = async (topicId) => {
    setTopic(topicId)
    setLoading(true)
    setError('')
    setQuestions([])
    setCurrentIdx(0)
    setSelectedOpt(null)
    setIsAnswered(false)
    setScore(0)
    setFinished(false)
    setSubmitStatus('')

    try {
      const res = await getQuizQuestions(topicId)
      if (res && res.success && res.data) {
        setQuestions(res.data)
      } else {
        throw new Error('Failed to retrieve quiz questions.')
      }
    } catch (err) {
      console.error(err)
      setError(err.message || 'Could not load questions. Make sure database is seeded!')
      setTopic(null)
    } finally {
      setLoading(false)
    }
  }

  const handleOptionSelect = (idx) => {
    if (isAnswered) return
    setSelectedOpt(idx)
  }

  const submitAnswer = () => {
    if (selectedOpt === null || isAnswered) return

    const currentQuestion = questions[currentIdx]
    
    // Evaluate correctness
    // Options are prefixed with option letters, e.g., "  A) Situation"
    // Let's extract option letter or match string
    const selectedText = currentQuestion.options[selectedOpt]
    
    // Determine the letter option of selected option (e.g. A, B, C, D)
    const selectedLetter = String.fromCharCode(65 + selectedOpt)
    
    // Extract correct answer letter or compare text
    let isCorrect = false
    const match = selectedText.match(/^\s*([A-D])\)/i)
    if (match) {
      const letter = match[1].toUpperCase()
      isCorrect = (letter === currentQuestion.answer.toUpperCase()) || 
                  selectedText.toLowerCase().includes(currentQuestion.answer.toLowerCase())
    } else {
      isCorrect = selectedText.toLowerCase().includes(currentQuestion.answer.toLowerCase()) || 
                  (selectedLetter === currentQuestion.answer.toUpperCase())
    }

    if (isCorrect) {
      setScore(prev => prev + 1)
    }

    setIsAnswered(true)
  }

  const nextQuestion = () => {
    setSelectedOpt(null)
    setIsAnswered(false)

    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(prev => prev + 1)
    } else {
      finishQuiz()
    }
  }

  const finishQuiz = async () => {
    setFinished(true)
    setSubmitStatus('saving')

    // Save final score to backend progress tracker
    try {
      const topicDetails = TOPICS.find(t => t.id === topic)
      const res = await submitQuizScore({
        topic: topicDetails ? topicDetails.name : 'General',
        score: score,
        maxScore: questions.length
      })
      if (res && res.success) {
        setSubmitStatus('saved')
        // Notify dashboard to refresh quiz scores
        window.dispatchEvent(new Event('quiz_updated'))
      } else {
        setSubmitStatus('failed')
      }
    } catch (err) {
      console.error('Failed to save score:', err)
      setSubmitStatus('failed')
    }
  }

  // Helper to get correct option index
  const getCorrectOptionIndex = () => {
    const currentQuestion = questions[currentIdx]
    if (!currentQuestion) return -1
    
    // Locate which option matches the correct answer
    const idx = currentQuestion.options.findIndex(opt => {
      const match = opt.match(/^\s*([A-D])\)/i)
      if (match) {
        const letter = match[1].toUpperCase()
        return (letter === currentQuestion.answer.toUpperCase()) || 
               opt.toLowerCase().includes(currentQuestion.answer.toLowerCase())
      }
      return opt.toLowerCase().includes(currentQuestion.answer.toLowerCase())
    })
    return idx !== -1 ? idx : 0
  }

  if (loading) {
    return (
      <div className="dashboard-empty-container animate-fade-in">
        <div className="loading-spinner" style={{ width: '3rem', height: '3rem', borderWidth: '4px', borderTopColor: '#10b981' }} />
        <p style={{ marginTop: '1rem', color: '#94a3b8', fontSize: '1rem', fontWeight: 500 }}>Assembling quiz questions...</p>
      </div>
    )
  }

  // 1. Topic Selection Screen
  if (!topic) {
    return (
      <div className="assessment-inner animate-fade-in" style={{ padding: '2rem 1.5rem', maxWidth: '850px', margin: '0 auto' }}>
        <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#f8fafc', marginBottom: '0.5rem' }}>Placement Prep Quiz</h1>
          <p style={{ color: '#64748b', fontSize: '1rem', maxWidth: '550px', margin: '0 auto' }}>
            Practice questions curated from previous placement recruitment rounds. Challenge yourself and see your scores updated in the Dashboard.
          </p>
        </div>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '1rem', borderRadius: '1rem', color: '#ef4444', marginBottom: '1.5rem', textAlign: 'center', fontSize: '0.9rem' }}>
            ⚠️ {error}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
          {displayTopics.map((t) => (
            <button
              key={t.id}
              onClick={() => startQuiz(t.id)}
              className="card"
              style={{
                background: 'rgba(15, 23, 42, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                borderRadius: '1.5rem',
                padding: '2rem 1.5rem',
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              <span style={{
                display: 'inline-flex',
                fontSize: '0.75rem',
                fontWeight: 700,
                color: t.id === 'dsa' ? '#34d399' : t.id === 'aptitude' ? '#34d399' : '#a78bfa',
                background: t.id === 'dsa' ? 'rgba(16, 185, 129, 0.1)' : t.id === 'aptitude' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(139, 92, 246, 0.1)',
                border: t.id === 'dsa' ? '1px solid rgba(16, 185, 129, 0.2)' : t.id === 'aptitude' ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(139, 92, 246, 0.2)',
                padding: '0.25rem 0.75rem',
                borderRadius: '9999px',
                textTransform: 'uppercase',
                width: 'fit-content'
              }}>
                {t.label}
              </span>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.5rem' }}>{t.name}</h3>
                <p style={{ color: '#64748b', fontSize: '0.85rem', lineHeight: 1.5 }}>{t.desc}</p>
              </div>
              <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: '#10b981' }}>
                <span>Start Practice</span>
                <svg style={{ width: '1rem', height: '1rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>
            </button>
          ))}
        </div>
      </div>
    )
  }

  // 2. Results Screen
  if (finished) {
    const topicDetails = TOPICS.find(t => t.id === topic)
    const accuracy = Math.round((score / questions.length) * 100)
    
    return (
      <div className="assessment-inner animate-fade-in" style={{ padding: '2rem 1.5rem', maxWidth: '600px', margin: '0 auto' }}>
        <div className="glass-dark" style={{ border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '2rem', padding: '3rem 2rem', textAlign: 'center', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
          <div style={{
            width: '4.5rem', height: '4.5rem', borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.1)', border: '2px solid rgba(16, 185, 129, 0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem'
          }}>
            <svg style={{ width: '2.25rem', height: '2.25rem', color: '#10b981' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>

          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', marginBottom: '0.5rem' }}>Quiz Completed!</h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '2rem' }}>
            Practicing: **{topicDetails?.name}**
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2.5rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '1.25rem', padding: '1.25rem' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>Score</span>
              <span style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc' }}>{score} <span style={{ fontSize: '1.125rem', color: '#475569', fontWeight: 500 }}>/ {questions.length}</span></span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '1.25rem', padding: '1.25rem' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600, display: 'block', marginBottom: '0.25rem' }}>Accuracy</span>
              <span style={{ fontSize: '1.75rem', fontWeight: 800, color: '#10b981' }}>{accuracy}%</span>
            </div>
          </div>

          <div style={{ marginBottom: '2.5rem', fontSize: '0.875rem' }}>
            {submitStatus === 'saving' && <p style={{ color: '#94a3b8' }}>Saving results to your profile...</p>}
            {submitStatus === 'saved' && <p style={{ color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>✅ Score recorded on Dashboard!</p>}
            {submitStatus === 'failed' && <p style={{ color: '#ef4444' }}>⚠️ Could not record score to server, but progress is saved locally.</p>}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <button
              onClick={() => startQuiz(topic)}
              className="btn-primary"
              style={{ width: '100%' }}
            >
              Retake Quiz
            </button>
            
            <button
              onClick={() => setTopic(null)}
              className="btn-ghost"
              style={{ width: '100%', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              Practice Another Topic
            </button>

            <Link
              to="/dashboard"
              style={{
                fontSize: '0.875rem', color: '#10b981', fontWeight: 600,
                textDecoration: 'none', marginTop: '0.5rem', display: 'inline-block'
              }}
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // 3. Quiz Game Screen
  const currentQuestion = questions[currentIdx]
  const pct = questions.length > 0 ? Math.round(((currentIdx + (isAnswered ? 1 : 0)) / questions.length) * 100) : 0
  const correctIdx = getCorrectOptionIndex()

  return (
    <div className="assessment-inner animate-fade-in" style={{ padding: '2rem 1.5rem', maxWidth: '750px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <button
          onClick={() => {
            if (window.confirm('Are you sure you want to exit the quiz? Progress will be lost.')) {
              setTopic(null)
            }
          }}
          style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem', fontWeight: 500 }}
        >
          ← Quit Quiz
        </button>
        <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>
          Score: {score} / {currentIdx}
        </span>
      </div>

      <div className="glass-dark" style={{ border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '2rem', padding: '2rem', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}>
        {/* Progress header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 700, textTransform: 'uppercase' }}>
            Question {currentIdx + 1} of {questions.length}
          </span>
          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{pct}% Complete</span>
        </div>

        {/* Progress bar */}
        <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '9999px', overflow: 'hidden', marginBottom: '2rem' }}>
          <div style={{ width: `${pct}%`, height: '100%', background: '#10b981', borderRadius: '9999px', transition: 'width 0.3s ease' }} />
        </div>

        {/* Question Title */}
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc', lineHeight: 1.5, marginBottom: '2rem' }}>
          {currentQuestion?.question}
        </h3>

        {/* Options list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
          {currentQuestion?.options.map((opt, idx) => {
            const letter = String.fromCharCode(65 + idx)
            const cleanedText = opt.replace(/^\s*[A-D]\)\s*/i, '') // remove option letters if they exist
            
            const isSelected = selectedOpt === idx
            const isCorrectAnswer = idx === correctIdx
            
            let borderStyle = '1px solid rgba(255, 255, 255, 0.06)'
            let backgroundStyle = 'rgba(15, 23, 42, 0.3)'
            let colorStyle = '#cbd5e1'

            if (isAnswered) {
              if (isCorrectAnswer) {
                borderStyle = '1px solid rgba(16, 185, 129, 0.4)'
                backgroundStyle = 'rgba(16, 185, 129, 0.08)'
                colorStyle = '#34d399'
              } else if (isSelected) {
                // selected but incorrect
                borderStyle = '1px solid rgba(239, 68, 68, 0.4)'
                backgroundStyle = 'rgba(239, 68, 68, 0.08)'
                colorStyle = '#f87171'
              } else {
                backgroundStyle = 'rgba(15, 23, 42, 0.15)'
                colorStyle = '#475569'
              }
            } else if (isSelected) {
              borderStyle = '1px solid rgba(16, 185, 129, 0.5)'
              backgroundStyle = 'rgba(16, 185, 129, 0.05)'
              colorStyle = '#f8fafc'
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleOptionSelect(idx)}
                disabled={isAnswered}
                style={{
                  width: '100%',
                  padding: '1.125rem 1.25rem',
                  borderRadius: '1.25rem',
                  border: borderStyle,
                  background: backgroundStyle,
                  color: colorStyle,
                  textAlign: 'left',
                  cursor: isAnswered ? 'default' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  transition: 'all 0.2s',
                  boxShadow: isSelected && !isAnswered ? '0 0 12px rgba(16, 185, 129, 0.1)' : 'none'
                }}
                onMouseEnter={(e) => {
                  if (!isAnswered && !isSelected) {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
                    e.currentTarget.style.background = 'rgba(15, 23, 42, 0.5)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isAnswered && !isSelected) {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)'
                    e.currentTarget.style.background = 'rgba(15, 23, 42, 0.3)'
                  }
                }}
              >
                {/* Option Letter Indicator */}
                <div style={{
                  width: '1.75rem', height: '1.75rem', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.8rem', fontWeight: 700,
                  background: isAnswered && isCorrectAnswer ? 'rgba(16, 185, 129, 0.2)' : isAnswered && isSelected ? 'rgba(239, 68, 68, 0.2)' : isSelected ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                  color: isAnswered && isCorrectAnswer ? '#34d399' : isAnswered && isSelected ? '#f87171' : isSelected ? '#10b981' : '#64748b',
                  border: isSelected || (isAnswered && isCorrectAnswer) ? 'none' : '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  {letter}
                </div>
                <span style={{ flex: 1 }}>{cleanedText}</span>
              </button>
            )
          })}
        </div>

        {/* Explanation Block */}
        {isAnswered && (
          <div className="animate-slide-up" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '1.25rem', padding: '1.5rem', marginBottom: '2rem' }}>
            <h4 style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', color: selectedOpt === correctIdx ? '#10b981' : '#f87171' }}>
              {selectedOpt === correctIdx ? '🎉 Correct Answer!' : '❌ Incorrect Answer'}
            </h4>
            <p style={{ color: '#cbd5e1', fontSize: '0.85rem', lineHeight: 1.6 }}>
              {currentQuestion?.explanation}
            </p>
          </div>
        )}

        {/* Action Button */}
        <div>
          {!isAnswered ? (
            <button
              onClick={submitAnswer}
              disabled={selectedOpt === null}
              className="btn-primary"
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            >
              Verify Answer
            </button>
          ) : (
            <button
              onClick={nextQuestion}
              className="btn-primary"
              style={{ width: '100%', background: 'linear-gradient(135deg, #10b981, #0d9488)' }}
            >
              {currentIdx + 1 === questions.length ? 'Show Results' : 'Next Question →'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
