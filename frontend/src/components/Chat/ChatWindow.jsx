import React, { useState, useEffect, useRef } from 'react'
import MessageBubble from './MessageBubble'
import ChatInput from './ChatInput'
import TypingIndicator from './TypingIndicator'
import { sendMessage, getHistory, deleteSession, updateTaskStatus } from '../../services/api'

const getDynamicWelcome = () => {
  const assessmentRaw = localStorage.getItem('placement_assessment')
  if (assessmentRaw) {
    try {
      const assessment = JSON.parse(assessmentRaw)
      const name = assessment.name || 'Student'
      const company = assessment.targetCompany || ''
      const weakAreas = assessment.weakAreas || []
      
      let introText = `👋 Welcome back, ${name}! I'm your AI placement coach.`
      if (company && company !== 'Other') {
        introText += ` I'm fully tuned to help you prepare for **${company}**.`
      }
      
      let topicsText = ""
      if (weakAreas.length > 0) {
        topicsText = `\n\nBased on your selected focus areas, I am ready to coach you in:\n`
        weakAreas.forEach(area => {
          if (area === 'Coding' || area === 'Problem Solving') {
            topicsText += `• **DSA & Coding Problems** (LeetCode patterns, recursion, trees, graphs)\n`
          } else if (area === 'Aptitude' || area === 'Logical Reasoning' || area === 'Verbal') {
            topicsText += `• **Aptitude & Reasoning** (quant, puzzles, logical deductions)\n`
          } else if (area === 'Core CS') {
            topicsText += `• **Core CS Subjects** (DBMS, Operating Systems, Computer Networks)\n`
          } else if (area === 'Communication') {
            topicsText += `• **Communication & HR Prep** (STAR behavioral method, HR mock rounds, resume guidance)\n`
          } else {
            topicsText += `• **${area}** practice\n`
          }
        })
      } else {
        topicsText = `\n\nI can help you with DSA practice, mock interviews, Core CS subjects, aptitude, or resume feedback.`
      }
      
      return {
        id: 'welcome',
        role: 'bot',
        text: `${introText}${topicsText}\nWhat would you like to work on today?`,
        timestamp: new Date().toISOString(),
      }
    } catch (e) {
      console.error(e)
    }
  }
  return {
    id: 'welcome',
    role: 'bot',
    text: "👋 Welcome to Placement Preparation! I'm your AI placement coach.\n\nI can help you with:\n• Personalized study plans\n• DSA practice & code review\n• Mock interview prep\n• Aptitude & reasoning\n\nWhat would you like to work on today?",
    timestamp: new Date().toISOString(),
  }
}

export default function ChatWindow({ onChatCleared }) {
  const [messages, setMessages] = useState(() => [getDynamicWelcome()])
  const [isTyping, setIsTyping] = useState(false)
  const [sessionId, setSessionId] = useState(() => {
    let id = localStorage.getItem('placement_chat_session_id')
    if (!id) {
      id = 'session-' + Math.random().toString(36).substring(2, 9)
      localStorage.setItem('placement_chat_session_id', id)
    }
    return id
  })
  const scrollRef = useRef(null)

  // Auto-scroll to latest message within the container
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      })
    }
  }, [messages, isTyping])

  // Load chat history from backend
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const res = await getHistory(sessionId)
        if (res && res.success && res.data && res.data.messages) {
          const loaded = res.data.messages.map((m, idx) => ({
            id: m._id || idx,
            role: m.role === 'assistant' ? 'bot' : 'user',
            text: m.content,
            timestamp: m.createdAt || new Date().toISOString()
          }))
          if (loaded.length > 0) {
            setMessages(loaded)
          } else {
            setMessages([getDynamicWelcome()])
          }
        }
      } catch (err) {
        console.log('No history found for session, starting fresh')
        setMessages([getDynamicWelcome()])
      }
    }
    loadHistory()
  }, [sessionId])

  const handleSend = async (text) => {
    if (!text || !text.trim()) return

    const userMsg = {
      id: Date.now(),
      role: 'user',
      text: text.trim(),
      timestamp: new Date().toISOString(),
    }
    setMessages(prev => [...prev, userMsg])
    setIsTyping(true)

    try {
      const assessmentRaw = localStorage.getItem('placement_assessment')
      let assessment = null
      if (assessmentRaw) {
        try {
          assessment = JSON.parse(assessmentRaw)
        } catch (e) {}
      }
      const res = await sendMessage({ message: text.trim(), sessionId, assessment })
      if (res && res.success && res.data) {
        let botReplyText = res.data.reply

        // Process [COMPLETE_TASK: taskId] tags in botReplyText
        const completeRegex = /\[COMPLETE_TASK:\s*(\w+)\]/g
        let match
        const completedTaskIds = []
        while ((match = completeRegex.exec(botReplyText)) !== null) {
          completedTaskIds.push(match[1])
        }

        if (completedTaskIds.length > 0) {
          botReplyText = botReplyText.replace(/\[COMPLETE_TASK:\s*\w+\]/g, '').trim()

          // Send updates to backend for each task ID
          for (const taskId of completedTaskIds) {
            try {
              await updateTaskStatus(taskId, true)
            } catch (err) {
              console.error(`Failed to update task ${taskId} status on backend:`, err)
            }
          }
          // Notify dashboard to refresh weekly plan tasks
          window.dispatchEvent(new Event('weekly_plan_updated'))
        }

        // Check if the reply completes a quiz (has "Quiz Completed!" or similar text)
        if (botReplyText.includes('Quiz Completed!') || botReplyText.includes('Quiz Complete!')) {
          // Notify dashboard to refresh quiz scores
          window.dispatchEvent(new Event('quiz_updated'))
        }

        const botMsg = {
          id: Date.now() + 1,
          role: 'bot',
          text: botReplyText,
          timestamp: new Date().toISOString(),
        }
        setMessages(prev => [...prev, botMsg])
      }
    } catch (err) {
      console.error('Failed to send chat message:', err)
      const errorMsg = {
        id: Date.now() + 1,
        role: 'bot',
        text: '⚠️ Sorry, I encountered an issue sending your message. Please check your connection and try again.',
        timestamp: new Date().toISOString(),
      }
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setIsTyping(false)
    }
  }

  const clearChat = async () => {
    try {
      await deleteSession(sessionId)
    } catch (e) {
      console.error('Failed to delete session on backend:', e)
    }
    const newSessionId = 'session-' + Math.random().toString(36).substring(2, 9)
    localStorage.setItem('placement_chat_session_id', newSessionId)
    setSessionId(newSessionId)
    setMessages([getDynamicWelcome()])
    // Notify parent to collapse the AI coach panel
    if (onChatCleared) onChatCleared()
  }

  return (
    <div className="chat-window">
      {/* Chat header */}
      <div className="chat-window-header">
        <div className="chat-header-profile">
          <div className="chat-header-avatar">
            <svg className="chat-header-avatar-svg animate-float" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3z" />
            </svg>
          </div>
          <div>
            <p className="chat-header-name">Placement Prep AI Coach</p>
            <div className="chat-header-status-row">
              <div className="chat-status-dot animate-pulse-slow"></div>
              <span className="chat-status-text">Active Coach · Online</span>
            </div>
          </div>
        </div>
        <button
          onClick={clearChat}
          className="btn-ghost chat-clear-btn"
          title="Clear chat"
        >
          Clear Chat
        </button>
      </div>

      {/* Messages area */}
      <div className="chat-messages-scroll" ref={scrollRef}>
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isTyping && <TypingIndicator />}
      </div>

      {/* Input */}
      <ChatInput onSend={handleSend} disabled={isTyping} />
    </div>
  )
}
