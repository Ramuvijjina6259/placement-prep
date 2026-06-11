import React, { useState, useEffect } from 'react'
import AssessmentForm from '../components/Assessment/AssessmentForm'
import ChatWindow from '../components/Chat/ChatWindow'
import { getWeeklyPlan } from '../services/api'

// Skeleton loader for the chat panel
function ChatSkeleton() {
  return (
    <div className="chat-skeleton">
      {[...Array(4)].map((_, i) => (
        <div key={i} className={`skeleton-item ${i % 2 === 1 ? 'reverse' : ''}`}>
          <div className="skeleton-avatar" />
          <div className="skeleton-bubble" />
        </div>
      ))}
    </div>
  )
}

// Empty state for chat (before assessment)
function ChatEmptyState() {
  return (
    <div className="chat-empty-state">
      <div className="coach-illustration-container">
        {/* Concentric rings */}
        <div className="illustration-ring ring-3">
          <div className="ring-icon top-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div className="ring-icon bottom-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.907c.969 0 1.371 1.24.588 1.81l-3.97 2.883a1 1 0 00-.364 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.971-2.883a1 1 0 00-1.178 0l-3.97 2.883c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.364-1.118L2.98 10.1c-.783-.57-.38-1.81.588-1.81h4.906a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          </div>
        </div>
        
        <div className="illustration-ring ring-2">
          <div className="ring-icon left-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div className="ring-icon right-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
        </div>
        
        <div className="illustration-ring ring-1"></div>
        
        <div className="chat-empty-icon-wrapper">
          <svg className="chat-empty-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        </div>
      </div>
      <div>
        <h3 className="chat-empty-title">Your AI Coach Awaits</h3>
        <p className="chat-empty-desc">
          Complete the assessment on the left to unlock your personalized placement preparation chatbot.
        </p>
      </div>
    </div>
  )
}

export default function Home() {
  const [chatReady, setChatReady] = useState(false)
  const [activeTab, setActiveTab] = useState('assessment')

  useEffect(() => {
    const checkUserPlan = async () => {
      const studentId = localStorage.getItem('studentId')
      if (studentId) {
        try {
          const res = await getWeeklyPlan(studentId)
          if (res && res.success && res.data && res.data.length > 0) {
            setChatReady(true)
            setActiveTab('chat')
            if (!localStorage.getItem('placement_assessment')) {
              localStorage.setItem('placement_assessment', JSON.stringify({
                name: localStorage.getItem('studentName') || 'Student',
                branch: 'Computer Science',
                year: '3rd Year',
                targetCompany: 'Google',
                skills: [],
                weakAreas: [],
                studyHours: '4',
                roadmapDuration: '3 Months'
              }))
            }
          }
        } catch (e) {
          console.log('No plan found for user yet', e)
        }
      }
    }

    const saved = localStorage.getItem('placement_assessment')
    if (saved) {
      setChatReady(true)
      setActiveTab('chat')
    } else {
      checkUserPlan()
    }
  }, [])

  const handleAssessmentSubmit = (formData) => {
    if (formData) {
      localStorage.setItem('placement_assessment', JSON.stringify(formData))
      localStorage.removeItem('placement_weekly_plan')
    }
    setChatReady(true)
    setActiveTab('chat')
  }

  const handleAssessmentReset = () => {
    setChatReady(false)
    setActiveTab('assessment')
  }

  // Called by ChatWindow when user clears the chat — collapses the coach panel
  const handleChatCleared = () => {
    setChatReady(false)
    setActiveTab('assessment')
    localStorage.removeItem('placement_assessment')
    localStorage.removeItem('placement_weekly_plan')
  }

  return (
    <div className={`home-container ${activeTab}-active`}>
      {/* Mobile Tab Navigation */}
      <div className="mobile-tabs-bar">
        <button
          type="button"
          onClick={() => setActiveTab('assessment')}
          className={`mobile-tab-btn ${activeTab === 'assessment' ? 'active' : ''}`}
        >
          <span>Step 1: Assessment</span>
        </button>
        <button
          type="button"
          onClick={() => chatReady && setActiveTab('chat')}
          disabled={!chatReady}
          className={`mobile-tab-btn ${activeTab === 'chat' ? 'active' : ''} ${!chatReady ? 'disabled' : ''}`}
          style={{ opacity: chatReady ? 1 : 0.4, cursor: chatReady ? 'pointer' : 'not-allowed' }}
        >
          <span>Step 2: AI Coach</span>
          {chatReady && <span className="tab-status-dot-active" />}
        </button>
      </div>

      {/* ── Left Panel: Assessment Form ─────────────────────────────── */}
      <div className="assessment-panel">
        <div className="assessment-inner">
          {/* Section header */}
          <div className="panel-section-header">
            <div className="panel-step-row">
              <span className="panel-step-label">Step 1</span>
            </div>
            <h2 className="panel-title">Student Assessment</h2>
            <p className="panel-subtitle">
              Tell us about yourself so we can build the perfect placement roadmap for you.
            </p>
          </div>

          <AssessmentForm onSubmit={handleAssessmentSubmit} onReset={handleAssessmentReset} />
        </div>
      </div>

      {/* ── Right Panel: Chat Interface ──────────────────────────────── */}
      <div className="chat-panel">
        {/* Panel header */}
        <div className="chat-panel-header">
          <div className="chat-step-row">
            <span className="chat-step-label">Step 2</span>
          </div>
          <h2 className="chat-panel-title">AI Placement Coach</h2>
        </div>

        {/* Chat content — only rendered after assessment */}
        <div className="chat-panel-content">
          {chatReady ? (
            <ChatWindow onChatCleared={handleChatCleared} />
          ) : (
            <ChatEmptyState />
          )}
        </div>
      </div>
    </div>
  )
}
