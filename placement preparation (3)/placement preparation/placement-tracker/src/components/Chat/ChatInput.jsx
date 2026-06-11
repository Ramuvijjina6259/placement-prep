import React, { useState, useRef } from 'react'

const QUICK_PROMPTS = [
  { text: 'What should I study today?', label: '📚 Study Plan' },
  { text: 'Quiz me on DSA', label: '✍️ DSA Quiz' },
  { text: 'Review my weak areas', label: '🔍 Weak Areas' },
  { text: 'Mock interview tips', label: '💡 Interview Tips' },
]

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
        {QUICK_PROMPTS.map((p) => (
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
