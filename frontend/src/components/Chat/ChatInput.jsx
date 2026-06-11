import React, { useState, useRef } from 'react'

/**
 * Chat input bar with quick-prompt chips.
 *
 * Props:
 *   onSend: (text: string) => void
 *   disabled: boolean
 */
export default function ChatInput({ onSend, disabled = false }) {
  const [value, setValue] = useState('')
  const textareaRef = useRef(null)

  // Retrieve assessment choices to generate dynamic chips
  const assessmentRaw = localStorage.getItem('placement_assessment')
  let weakAreas = []
  let targetCompany = ''
  if (assessmentRaw) {
    try {
      const parsed = JSON.parse(assessmentRaw)
      weakAreas = parsed.weakAreas || []
      targetCompany = parsed.targetCompany || ''
    } catch (e) {}
  }

  const dynamicPrompts = [
    { text: 'What should I study today?', label: '📚 Study Plan' },
  ]

  // Add quiz chips for all selected weak areas
  let addedQuiz = false
  if (weakAreas.includes('Coding') || weakAreas.includes('Problem Solving')) {
    dynamicPrompts.push({ text: 'Quiz me on DSA', label: '✍️ DSA Quiz' })
    addedQuiz = true
  }
  if (weakAreas.includes('Aptitude') || weakAreas.includes('Logical Reasoning') || weakAreas.includes('Verbal')) {
    dynamicPrompts.push({ text: 'Quiz me on Aptitude', label: '✍️ Aptitude Quiz' })
    addedQuiz = true
  }
  if (weakAreas.includes('Communication')) {
    dynamicPrompts.push({ text: 'Quiz me on Communication', label: '✍️ Comm Quiz' })
    addedQuiz = true
  }
  if (weakAreas.includes('Core CS')) {
    dynamicPrompts.push({ text: 'Quiz me on Core CS', label: '✍️ Core CS Quiz' })
    addedQuiz = true
  }
  if (!addedQuiz) {
    dynamicPrompts.push({ text: 'Quiz me on DSA', label: '✍️ DSA Quiz' })
  }

  // Add company target chip
  if (targetCompany && targetCompany !== 'Other') {
    dynamicPrompts.push({ text: `What is the typical interview process at ${targetCompany}?`, label: `🏢 ${targetCompany} Guide` })
  } else {
    dynamicPrompts.push({ text: 'Mock interview tips', label: '💡 Interview Tips' })
  }

  dynamicPrompts.push({ text: 'Review my weak areas', label: '🔍 Weak Areas' })

  const handleSend = () => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // Auto-resize textarea
  const handleInput = (e) => {
    const el = e.target
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 140) + 'px'
    setValue(el.value)
  }

  return (
    <div className="chat-input-bar">
      {/* Quick prompt chips */}
      <div className="quick-prompts-scroll">
        {dynamicPrompts.map((p) => (
          <button
            key={p.text}
            type="button"
            disabled={disabled}
            onClick={() => { onSend(p.text) }}
            className="quick-prompt-pill"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Input row */}
      <div className="chat-input-row">
        <div className="chat-input-wrapper">
          <svg className="chat-input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 21l-.813-5.096L3 15l5.096-.813L9 9l.813 5.096L15 15l-5.188.904zM19.006 5.005L18.5 8l-.5-2.995L15 4.5l2.995-.5.5-2.995.5 2.995L22 4.5l-2.994.505z" />
          </svg>
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Ask your AI coach anything…"
            disabled={disabled}
            className="chat-input-textarea"
            style={{ maxHeight: 140 }}
          />
        </div>

        {/* Send button */}
        <button
          type="button"
          onClick={handleSend}
          disabled={disabled || !value.trim()}
          className="chat-send-button"
          aria-label="Send message"
        >
          <svg className="chat-send-button-svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </div>

      <div className="chat-footer-note-row">
        <span>Enter to send · Shift+Enter for new line</span>
        <span>AI Assisted</span>
      </div>
    </div>
  )
}
