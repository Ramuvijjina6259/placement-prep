import React from 'react'

/**
 * Animated three-dot typing indicator for the chatbot.
 */
export default function TypingIndicator() {
  return (
    <div className="typing-row animate-fade-in">
      {/* Bot avatar */}
      <div className="typing-avatar">
        <svg style={{ width: '1rem', height: '1rem', color: '#ffffff' }} fill="currentColor" viewBox="0 0 20 20">
          <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3z" />
        </svg>
      </div>

      {/* Bubble with bouncing dots */}
      <div className="typing-bubble">
        <div className="typing-dots-wrapper">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="typing-dot"
              style={{ animationDelay: `${i * 0.22}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
