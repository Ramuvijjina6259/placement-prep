import React, { useState } from 'react'

export const MOCK_PLAN = [
  {
    week: 1,
    theme: 'Foundations',
    status: 'completed',
    tasks: [
      {
        id: 't1',
        text: 'HTML & CSS Revision',
        done: true,
        description: 'Revise core web standards including semantic elements, modern CSS layouts (Flexbox and Grid), CSS custom variables, and responsive media queries.',
        objectives: [
          'Master CSS Flexbox and Grid layout systems for multi-device styling',
          'Understand HTML5 semantic elements to ensure clean accessibility',
          'Implement fluid layouts using CSS custom variables and media queries'
        ],
        links: [
          { name: 'MDN Web Docs: CSS Layout', url: 'https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout' },
          { name: 'CSS Tricks: Flexbox Guide', url: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/' }
        ]
      },
      {
        id: 't2',
        text: 'JavaScript ES6+ Features',
        done: true,
        description: 'Master modern JavaScript syntax updates, asynchronous mechanics (promises, async/await), array methods, and ES module patterns.',
        objectives: [
          'Master async/await, Promise chaining, and concurrency patterns',
          'Leverage ES6+ syntax like destructuring, rest/spread parameters, and imports',
          'Apply high-order array utilities (map, filter, reduce)'
        ],
        links: [
          { name: 'JavaScript.info: Promises', url: 'https://javascript.info/promise-basics' },
          { name: 'MDN: ES6 Destructuring', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment' }
        ]
      },
      {
        id: 't3',
        text: 'Arrays & Strings in DSA',
        done: true,
        description: 'Master classic array and string algorithmic patterns frequently asked in technical coding screens.',
        objectives: [
          'Understand Sliding Window and Two-Pointer design patterns',
          'Solve complexity constraints under O(N) time and O(1) space limits',
          'Practice common interview problems: Anagrams, subarray sum, and string rotation'
        ],
        links: [
          { name: 'LeetCode Explore: Arrays', url: 'https://leetcode.com/explore/interview/card/top-interview-questions-easy/92/array/' },
          { name: 'GeeksforGeeks DSA Guide', url: 'https://www.geeksforgeeks.org/array-data-structure/' }
        ]
      },
      {
        id: 't4',
        text: 'Aptitude: Time & Work',
        done: false,
        description: 'Solve arithmetic quantitative questions covering rates of work, joint/group projects, pipes, and cistern capacities.',
        objectives: [
          'Calculate rate equations and relative labor efficiencies',
          'Master split-rate equations for alternating shifts',
          'Solve advanced inlet/outlet drainage equations'
        ],
        links: [
          { name: 'Indiabix: Time and Work Practice', url: 'https://www.indiabix.com/quantitative-aptitude/time-and-work/' }
        ]
      }
    ]
  },
  {
    week: 2,
    theme: 'Core CS',
    status: 'active',
    tasks: [
      {
        id: 't5',
        text: 'DBMS: Normalization (1NF–3NF)',
        done: true,
        description: 'Study relational database constraints, functional dependencies, schema anomalies, and normalization techniques.',
        objectives: [
          'Analyze structural database redundancies and update anomalies',
          'Decompose schemas successfully up to Third Normal Form (3NF)',
          'Learn the constraints and advantages of Boyce-Codd Normal Form (BCNF)'
        ],
        links: [
          { name: 'GeeksforGeeks Normalization', url: 'https://www.geeksforgeeks.org/dbms-normalization/' }
        ]
      },
      {
        id: 't6',
        text: 'OS: Process Scheduling',
        done: false,
        description: 'Learn operating system scheduler heuristics and run calculations for Gantt charts and timing statistics.',
        objectives: [
          'Contrast Preemptive vs. Non-preemptive scheduling styles',
          'Run calculations for FCFS, SJF, Priority, and Round Robin scheduling',
          'Compute wait times and turnaround metrics'
        ],
        links: [
          { name: 'OS Scheduling Algorithms', url: 'https://www.geeksforgeeks.org/cpu-scheduling-in-operating-systems/' }
        ]
      },
      {
        id: 't7',
        text: 'Linked Lists & Trees',
        done: false,
        description: 'Study essential data structures like linked list nodes, binary search trees (BST), and structural traversals.',
        objectives: [
          'Detect list loops using Floyd\'s Cycle Detection',
          'Perform Tree traversals (Inorder, Preorder, Postorder) iteratively and recursively',
          'Construct balanced search trees and resolve height constraints'
        ],
        links: [
          { name: 'LeetCode Tree Cards', url: 'https://leetcode.com/explore/learn/card/data-structure-binary-tree/' }
        ]
      },
      {
        id: 't8',
        text: 'Mock Aptitude Test',
        done: false,
        description: 'Run timed mock assessments focusing on analytical ability, logical deduction, and verbal intelligence.',
        objectives: [
          'Enhance rapid problem solving under simulated pressure',
          'Identify personal quantitative weak points for revisions',
          'Improve target execution speeds'
        ],
        links: [
          { name: 'Aptitude Practice Portal', url: 'https://www.indiabix.com/online-test/aptitude-test/' }
        ]
      }
    ]
  },
  {
    week: 3,
    theme: 'Problem Solving',
    status: 'upcoming',
    tasks: [
      {
        id: 't9',
        text: 'Dynamic Programming Basics',
        done: false,
        description: 'Learn the foundations of dynamic programming, including memoization (top-down) and tabulation (bottom-up).',
        objectives: [
          'Identify optimal substructure and overlapping subproblems',
          'Design states and transition rules for DP formulas',
          'Solve classic DP challenges (Grid Traveler, Knapsack, Climb Stairs)'
        ],
        links: [
          { name: 'GeeksforGeeks DP Guide', url: 'https://www.geeksforgeeks.org/dynamic-programming/' }
        ]
      },
      {
        id: 't10',
        text: 'Graphs: BFS & DFS',
        done: false,
        description: 'Understand graph configurations (matrix/list) and explore full Depth-First and Breadth-First search traversal methods.',
        objectives: [
          'Implement queue-based BFS and stack-based/recursive DFS traversals',
          'Perform cycle checking and topological sorting on DAGs',
          'Solve connected components and flood-fill style challenges'
        ],
        links: [
          { name: 'Visualgo Graph Traversals', url: 'https://visualgo.net/en/dfsbfs' }
        ]
      },
      {
        id: 't11',
        text: 'Computer Networks: OSI Model',
        done: false,
        description: 'Review standard OSI and TCP/IP stack layers, addressing, key transport protocols (TCP/UDP), and network routing rules.',
        objectives: [
          'Differentiate TCP and UDP network transport models',
          'Learn IP addressing (IPv4/IPv6), subnet calculations, and protocols (DNS, HTTP, ARP)',
          'Trace client-server requests through networking protocols'
        ],
        links: [
          { name: 'OSI Model Deep Dive', url: 'https://www.geeksforgeeks.org/layers-of-osi-model/' }
        ]
      },
      {
        id: 't12',
        text: 'Resume Review & Mock Interview',
        done: false,
        description: 'Review technical resume layouts, project presentations, and behavior interview mechanics (STAR method).',
        objectives: [
          'Structure technical resume elements to pass parsing filters',
          'Practice the STAR format for behavioral problem-solving responses',
          'Conduct comprehensive live peer reviews'
        ],
        links: [
          { name: 'Tech Resume Writing Guide', url: 'https://www.freecodecamp.org/news/how-to-write-a-tech-resume-that-will-get-you-interviews/' }
        ]
      }
    ]
  },
  {
    week: 4,
    theme: 'Interview Prep',
    status: 'upcoming',
    tasks: [
      {
        id: 't13',
        text: 'System Design Fundamentals',
        done: false,
        description: 'Learn high-level system design topics, scale strategies, database types, caching, load balancers, and CDNs.',
        objectives: [
          'Design scalable architectures for high-traffic apps',
          'Apply caching patterns (Redis/Memcached) and CDNs',
          'Understand vertical/horizontal scaling trade-offs'
        ],
        links: [
          { name: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' }
        ]
      },
      {
        id: 't14',
        text: 'Advanced DP Patterns',
        done: false,
        description: 'Practice advanced dynamic programming models, strings, LCS, matrix intervals, and tree structures.',
        objectives: [
          'Solve LCS and LIS challenges with O(N log N) optimizations',
          'Design interval DP state transitions (MCM, Matrix Multiplication)',
          'Handle DP constraints on trees and grid layouts'
        ],
        links: [
          { name: 'LeetCode DP Patterns List', url: 'https://leetcode.com/discuss/general-discussion/458695/Dynamic-Programming-Patterns' }
        ]
      },
      {
        id: 't15',
        text: 'Full Mock Interviews × 3',
        done: false,
        description: 'Participate in detailed mock technical interviews replicating company coding assessments.',
        objectives: [
          'Explain coding solutions step-by-step under time constraints',
          'Apply active code optimizations and complexity checks',
          'Handle behavioral interview elements confidently'
        ],
        links: [
          { name: 'Pramp Mock Platform', url: 'https://www.pramp.com/' }
        ]
      },
      {
        id: 't16',
        text: 'Company-specific preparation',
        done: false,
        description: 'Study high-frequency query lists, coding problems, and interview archives for targeted hiring firms.',
        objectives: [
          'Practice past interview problems for Google, Amazon, etc.',
          'Review custom behavioral principles for specific corporations',
          'Run simulated final-stage interview rounds'
        ],
        links: [
          { name: 'GeeksforGeeks Company Archive', url: 'https://www.geeksforgeeks.org/company-preparation/' }
        ]
      }
    ]
  }
]

const STATUS = {
  completed: { label: 'Completed', cls: 'bg-accent-500/15 text-accent-400 ring-1 ring-accent-500/30' },
  active:    { label: 'In Progress', cls: 'bg-brand-500/15 text-brand-400 ring-1 ring-brand-500/30' },
  upcoming:  { label: 'Upcoming', cls: 'bg-white/8 text-slate-500 ring-1 ring-white/10' },
}

const CloseIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
)

function CourseModal({ selected, onToggle, onClose }) {
  if (!selected) return null
  const { week, theme, task } = selected

  return (
    <div className="modal-backdrop">
      <div 
        className="modal-content animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="modal-close-btn"
          aria-label="Close modal"
        >
          <CloseIcon />
        </button>

        {/* Header */}
        <div>
          <span className="modal-header-meta">
            Week {week} · {theme}
          </span>
          <h3 className="modal-title">
            {task.text}
          </h3>
        </div>

        {/* Status indicator */}
        <div className="modal-status-pill-row">
          <span className="modal-status-label">Status:</span>
          <span className={`modal-status-tag ${task.done ? 'completed' : 'pending'}`}>
            {task.done ? 'Completed' : 'Pending Review'}
          </span>
        </div>

        {/* Overview Description */}
        <div className="modal-section">
          <h4 className="modal-section-title">Overview</h4>
          <p className="modal-overview-desc">
            {task.description}
          </p>
        </div>

        {/* Learning Goals */}
        <div className="modal-section">
          <h4 className="modal-section-title">Objectives</h4>
          <ul className="modal-objectives-list">
            {task.objectives.map((obj, i) => (
              <li key={i} className="modal-objective-item">
                <span className="modal-objective-bullet" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Resources */}
        <div className="modal-section">
          <h4 className="modal-section-title">Resources</h4>
          <div className="modal-resources-row">
            {task.links.map((link, i) => (
              <a
                key={i}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="modal-resource-link"
              >
                <svg className="modal-resource-svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ width: '0.875rem', height: '0.875rem' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                {link.name}
              </a>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="modal-footer">
          <button
            type="button"
            onClick={() => {
              onToggle(week, task.id)
            }}
            className={`modal-toggle-state-btn ${task.done ? 'mark-incomplete' : 'btn-primary mark-complete'}`}
          >
            {task.done ? 'Mark as Incomplete' : 'Mark as Completed'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="modal-footer-close-btn"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

function WeekCard({ week, onTaskClick, onTaskDelete }) {
  const [open, setOpen] = useState(week.status === 'active')
  const done = week.tasks.filter(t => t.done).length
  const total = week.tasks.length
  const pct = Math.round((done / total) * 100)
 
  return (
    <div className={`card week-card ${week.status === 'active' ? 'active' : ''}`}>
      {/* Header */}
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="week-header-btn"
      >
        <div className="week-header-left">
          <div className={`week-badge-num ${week.status}`}>
            {week.status === 'completed' ? (
              <svg className="week-badge-svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            ) : week.week}
          </div>
          <div>
            <p className="week-title">Week {week.week} — {week.theme}</p>
            <p className="week-stats-desc">{done}/{total} tasks · {pct}% complete</p>
          </div>
        </div>
 
        <div className="week-header-right">
          <span className={`week-status-tag ${week.status}`}>{STATUS[week.status].label}</span>
          <svg
            className={`week-toggle-arrow-svg ${open ? 'open' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>
 
      {/* Progress strip */}
      <div className="week-progress-strip">
        <div
          className={`week-progress-fill ${week.status === 'completed' ? 'completed' : 'active'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
 
      {/* Expandable tasks */}
      {open && (
        <div className="week-tasks-list animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {week.tasks.map((task) => (
            <div key={task.id} className="task-row-wrapper animate-fade-in" style={{ display: 'flex', alignItems: 'center', width: '100%', paddingRight: '0.5rem' }}>
              <button
                type="button"
                onClick={() => onTaskClick?.(week.week, week.theme, task)}
                className="task-row-btn"
                style={{ flex: 1, textAlign: 'left', display: 'flex', alignItems: 'center' }}
              >
                {/* Checkbox indicator */}
                <div className={`task-checkbox-box ${task.done ? 'checked' : 'unchecked'}`}>
                  {task.done && (
                    <svg className="task-checkbox-svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <div className="task-text-info">
                  <span className={`task-text ${task.done ? 'completed' : 'pending'}`}>
                    {task.text}
                  </span>
                  <p className="task-action-tip">Click to view course details & progress</p>
                </div>
              </button>
              
              {/* Delete Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  if (window.confirm(`Are you sure you want to remove "${task.text}" from your plan?`)) {
                    onTaskDelete?.(task.id)
                  }
                }}
                title="Remove task"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'rgba(239, 68, 68, 0.5)',
                  padding: '0.375rem',
                  cursor: 'pointer',
                  borderRadius: '0.375rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginLeft: '0.5rem',
                  transition: 'all 0.2s',
                  height: '2rem',
                  width: '2rem'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#ef4444'
                  e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'rgba(239, 68, 68, 0.5)'
                  e.currentTarget.style.background = 'transparent'
                }}
              >
                <svg style={{ width: '1rem', height: '1rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
 
export default function WeeklyPlan({ weeks, onWeeksChange, onTaskDelete }) {
  const [selectedTask, setSelectedTask] = useState(null)
 
  const handleToggle = (weekNum, taskId) => {
    let newStatus = false
    const updated = weeks.map(w => {
      if (w.week === weekNum) {
        return {
          ...w,
          tasks: w.tasks.map(t => {
            if (t.id === taskId) {
              newStatus = !t.done
              return { ...t, done: newStatus }
            }
            return t
          })
        }
      }
      return w
    })
    onWeeksChange(updated, taskId, newStatus)
 
    setSelectedTask(prev => {
      if (prev && prev.task.id === taskId) {
        return {
          ...prev,
          task: { ...prev.task, done: !prev.task.done }
        }
      }
      return prev
    })
  }
 
  const handleTaskClick = (weekNum, theme, task) => {
    setSelectedTask({ week: weekNum, theme, task })
  }
 
  return (
    <div className="weekly-plan-container animate-fade-in">
      <div className="weekly-plan-header">
        <h3 className="weekly-plan-title">Weekly Study Plan</h3>
        <span className="weekly-plan-weeks-count">{weeks.length} weeks</span>
      </div>
      {weeks.map(w => (
        <WeekCard 
          key={w.week} 
          week={w} 
          onTaskClick={handleTaskClick} 
          onTaskDelete={onTaskDelete}
        />
      ))}
 
      {/* Interactive course modal */}
      <CourseModal 
        selected={selectedTask}
        onToggle={handleToggle}
        onClose={() => setSelectedTask(null)}
      />
    </div>
  )
}
