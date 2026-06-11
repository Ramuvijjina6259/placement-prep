import React, { useState } from 'react'

/**
 * Visual progress tracker with labelled progress bars per topic area.
 * Clicking a topic expands it to show subtopics coverage.
 */
const DEFAULT_TOPICS = [
  {
    name: 'Data Structures & Algorithms',
    color: 'brand',
    subtopics: [
      { name: 'Arrays & Strings (Two-Pointer, Sliding Window)', done: true },
      { name: 'Linked Lists & Cyclic Detection', done: true },
      { name: 'Stacks, Queues & Monotonic Patterns', done: true },
      { name: 'Trees & BSTs Traversals (BFS/DFS)', done: true },
      { name: 'Graph BFS/DFS & Topological Sort', done: false },
      { name: 'Recursion & Dynamic Programming Patterns', done: false }
    ]
  },
  {
    name: 'Database Management (DBMS)',
    color: 'purple',
    subtopics: [
      { name: 'SQL Queries, Joins & Subqueries', done: true },
      { name: 'Normalization Heuristics (1NF-3NF)', done: true },
      { name: 'Transactions, Concurrency & ACID Rules', done: false },
      { name: 'Database Indexing & B-Trees structures', done: false }
    ]
  },
  {
    name: 'Operating Systems',
    color: 'yellow',
    subtopics: [
      { name: 'Process Scheduling Algorithms', done: true },
      { name: 'Memory Management & Paging systems', done: true },
      { name: 'Deadlocks, Semaphores & Mutexes', done: false },
      { name: 'System Threads & Concurrency limits', done: false }
    ]
  },
  {
    name: 'Computer Networks',
    color: 'red',
    subtopics: [
      { name: 'OSI & TCP/IP Layer protocol stacks', done: true },
      { name: 'IP Addressing, Routing & DNS lookups', done: false },
      { name: 'TCP vs UDP Transport handshakes', done: false }
    ]
  },
  {
    name: 'Aptitude & Reasoning',
    color: 'green',
    subtopics: [
      { name: 'Quantitative Time & Work algebra', done: true },
      { name: 'Logical Deduction & Puzzle grids', done: true },
      { name: 'Data Interpretation Charts', done: true },
      { name: 'Verbal Aptitude & Sentence fixes', done: false }
    ]
  },
  {
    name: 'System Design',
    color: 'red',
    subtopics: [
      { name: 'Horizontal vs Vertical Scale designs', done: false },
      { name: 'Caching layers (Redis) & CDN nodes', done: false },
      { name: 'Database Sharding & Microservice links', done: false }
    ]
  }
]

const BAR_COLOR = {
  brand:  'bg-brand-500',
  green:  'bg-accent-500',
  yellow: 'bg-yellow-500',
  red:    'bg-red-500',
  purple: 'bg-purple-500',
}

function ProgressBar({ progress, color }) {
  return (
    <div className="progress-bar-container">
      <div
        className={`progress-bar-fill ${color || 'brand'}`}
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}

export default function ProgressTracker({ topics = DEFAULT_TOPICS }) {
  const [expandedIndex, setExpandedIndex] = useState(null)

  const handleToggle = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index)
  }

  // Compute mathematically exact overall readiness percentage
  const totalSubtopics = topics.reduce((a, t) => a + t.subtopics.length, 0)
  const totalDoneSubtopics = topics.reduce((a, t) => a + t.subtopics.filter(s => s.done).length, 0)
  const overall = Math.round((totalDoneSubtopics / totalSubtopics) * 100)

  return (
    <div className="card progress-tracker-card animate-fade-in">
      {/* Header */}
      <div className="progress-tracker-header">
        <div>
          <h3 className="progress-tracker-title">Topic Progress</h3>
          <p className="progress-tracker-subtitle">Overall readiness</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span className="progress-tracker-percent text-gradient">{overall}%</span>
          <p className="progress-tracker-subtitle">Complete</p>
        </div>
      </div>

      {/* Overall bar */}
      <div className="overall-progress-bar-well">
        <div
          className="overall-progress-bar-fill"
          style={{ width: `${overall}%` }}
        />
      </div>

      {/* Per-topic expandable cards */}
      <div className="topic-accordion-list">
        {topics.map((topic, index) => {
          const subTotal = topic.subtopics.length
          const subDone = topic.subtopics.filter(s => s.done).length
          const progress = Math.round((subDone / subTotal) * 100)
          const isExpanded = expandedIndex === index

          return (
            <div 
              key={topic.name} 
              className={`topic-accordion-item ${isExpanded ? 'expanded' : 'collapsed'}`}
            >
              <button
                type="button"
                onClick={() => handleToggle(index)}
                className="topic-header-btn"
              >
                <div className="topic-title-row">
                  <span className="topic-title-text">
                    {topic.name}
                  </span>
                  <div className="topic-header-badge-col">
                    <span className="topic-percent-badge">
                      {progress}%
                    </span>
                    <svg
                      className={`topic-expand-arrow-svg ${isExpanded ? 'expanded' : ''}`}
                      fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                <ProgressBar progress={progress} color={topic.color} />
              </button>

              {/* Subtopic breakdown accordion */}
              {isExpanded && (
                <div className="topic-details-panel animate-slide-up">
                  <div className="topic-details-meta">
                    <span>COVERAGE BREAKDOWN</span>
                    <span>{subDone} of {subTotal} completed</span>
                  </div>
                  <div className="topic-subtopics-grid">
                    {topic.subtopics.map((sub, i) => (
                      <div 
                        key={i} 
                        className="subtopic-item-row"
                      >
                        <span className={`subtopic-name ${sub.done ? 'completed' : 'pending'}`}>
                          {sub.name}
                        </span>
                        {sub.done ? (
                          <span className="subtopic-status-tag completed">
                            <svg className="subtopic-status-tag-svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                            Covered
                          </span>
                        ) : (
                          <span className="subtopic-status-tag pending">
                            <span className="subtopic-status-pulse-dot" />
                            Pending
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
