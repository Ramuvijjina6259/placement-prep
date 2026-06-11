import React from 'react'

function parseInlineStyles(txt) {
  // Splits by backticks first for inline code
  const codeParts = txt.split(/(`[^`]+`)/g)
  return codeParts.map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      const codeContent = part.slice(1, -1)
      return (
        <code key={index}>
          {codeContent}
        </code>
      )
    }

    // Handle bold tags **bold** within the parts
    const boldParts = part.split(/(\*\*[^*]+\*\*)/g)
    return boldParts.map((bPart, bIndex) => {
      if (bPart.startsWith('**') && bPart.endsWith('**')) {
        return (
          <strong key={`${index}-${bIndex}`}>
            {bPart.slice(2, -2)}
          </strong>
        )
      }
      return bPart
    })
  })
}

function renderFormattedText(text) {
  if (!text) return null

  const lines = text.split('\n')
  const elements = []
  let currentList = null // { type: 'ul' | 'ol', items: [] }

  const flushList = (key) => {
    if (currentList) {
      const ListTag = currentList.type
      elements.push(
        <ListTag key={`list-${key}`} className={`message-bubble-list ${currentList.type === 'ul' ? 'bullet' : 'number'}`}>
          {currentList.items.map((item, idx) => (
            <li key={idx} className="message-bubble-list-item">
              {parseInlineStyles(item)}
            </li>
          ))}
        </ListTag>
      )
      currentList = null
    }
  }

  lines.forEach((line, index) => {
    const trimmed = line.trim()

    // Check if it's a section header with emojis
    const sectionMatch = trimmed.match(/^([📚🔴🟡✅❌])\s*\*\*(.*?)\*\*/)
    if (sectionMatch) {
      flushList(index)
      const [_, emoji, title] = sectionMatch
      elements.push(
        <div key={`section-${index}`} className="message-bubble-section">
          <span className="message-bubble-section-emoji">{emoji}</span>
          <span className="message-bubble-section-title">{title}</span>
        </div>
      )
      return
    }

    // Check for bullet lists
    if (trimmed.startsWith('•') || trimmed.startsWith('*') || trimmed.startsWith('-')) {
      const itemText = trimmed.replace(/^[•*\-]\s*/, '')
      if (!currentList || currentList.type !== 'ul') {
        flushList(index)
        currentList = { type: 'ul', items: [] }
      }
      currentList.items.push(itemText)
      return
    }

    // Check for numbered lists (like 1. 2.)
    if (/^\d+\.\s+/.test(trimmed)) {
      const itemText = trimmed.replace(/^\d+\.\s+/, '')
      if (!currentList || currentList.type !== 'ol') {
        flushList(index)
        currentList = { type: 'ol', items: [] }
      }
      currentList.items.push(itemText)
      return
    }

    // Normal empty line
    if (!trimmed) {
      flushList(index)
      elements.push(<div key={`empty-${index}`} className="message-bubble-empty-space" />)
      return
    }

    // Normal text line
    flushList(index)
    elements.push(
      <p key={`p-${index}`} className="message-bubble-paragraph">
        {parseInlineStyles(line)}
      </p>
    )
  })

  flushList(lines.length)
  return elements
}

/**
 * Renders a single chat message.
 *
 * Props:
 *   message: { id, role: 'user'|'bot', text, timestamp }
 */
export default function MessageBubble({ message }) {
  const isUser = message.role === 'user'

  const time = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : ''

  return (
    <div className={`message-row animate-slide-up ${isUser ? 'user' : 'bot'}`}>
      {/* Avatar */}
      {!isUser && (
        <div className="message-avatar bot">
          <svg style={{ width: '1rem', height: '1rem', color: '#ffffff' }} fill="currentColor" viewBox="0 0 20 20">
            <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3z" />
          </svg>
        </div>
      )}
      {isUser && (
        <div className="message-avatar user">
          S
        </div>
      )}

      {/* Bubble */}
      <div className={`message-bubble-wrapper ${isUser ? 'user' : 'bot'}`}>
        <div className={`message-bubble ${isUser ? 'user' : 'bot'}`}>
          {isUser ? message.text : renderFormattedText(message.text)}
        </div>
        {time && (
          <span className="message-time">
            {time}
          </span>
        )}
      </div>
    </div>
  )
}
