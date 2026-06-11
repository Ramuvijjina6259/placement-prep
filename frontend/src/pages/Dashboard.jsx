import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import StatsCard from '../components/Dashboard/StatsCard'
import ProgressTracker from '../components/Dashboard/ProgressTracker'
import WeeklyPlan, { MOCK_PLAN } from '../components/Dashboard/WeeklyPlan'
import { getWeeklyPlan, getProgress, updateTaskStatus, deleteTask } from '../services/api'

// ── Icons ──────────────────────────────────────────────────────────────────────
const CheckIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)
const ClockIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
)
const ListIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
  </svg>
)
const StarIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
  </svg>
)

// ── Skeleton card ──────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton-card-icon" />
      <div className="skeleton-card-value" />
      <div className="skeleton-card-title" />
    </div>
  )
}

// ── Weekly summary mini-chart (pure CSS bars) ──────────────────────────────────
function WeeklyChart({ data }) {
  const max = Math.max(...data.map(d => d.value))
  return (
    <div className="card weekly-chart-card animate-fade-in">
      <h3 className="weekly-chart-title">Weekly Completion</h3>
      <div className="weekly-chart-bars-row">
        {data.map((d) => (
          <div key={d.day} className="weekly-chart-column">
            <div className="weekly-chart-bar-well" style={{ height: 64 }}>
              <div
                className={`weekly-chart-bar-fill ${d.isToday ? 'active' : 'normal'}`}
                style={{ height: `${(d.value / max) * 64}px`, minHeight: 4 }}
              />
            </div>
            <span className={`weekly-chart-day-label ${d.isToday ? 'active' : 'normal'}`}>
              {d.day}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

const WEEKLY_DATA = [
  { day: 'Mon', value: 4, isToday: false },
  { day: 'Tue', value: 6, isToday: false },
  { day: 'Wed', value: 3, isToday: false },
  { day: 'Thu', value: 7, isToday: false },
  { day: 'Fri', value: 5, isToday: false },
  { day: 'Sat', value: 8, isToday: false },
  { day: 'Sun', value: 2, isToday: true },
]

// Helper to generate custom plan based on assessment
function generateCustomPlan(assessment) {
  const duration = assessment?.roadmapDuration || '4 Months';
  let numWeeks = 4;
  if (duration === '1 Month') numWeeks = 4;
  else if (duration === '3 Months') numWeeks = 8;
  else if (duration === '4 Months') numWeeks = 12;
  else if (duration === '6 Months') numWeeks = 16;

  const targetCompany = assessment?.targetCompany || 'Google';
  const weakAreas = assessment?.weakAreas || [];
  const skills = assessment?.skills || [];
  const studyHours = assessment?.studyHours || '2';

  const focusAreas = [];

  // Categorize by weak areas first (high priority)
  if (weakAreas.includes('Coding') || weakAreas.includes('Problem Solving')) {
    focusAreas.push({
      id: 'dsa',
      theme: 'DSA & Algorithmic Practice',
      tasks: [
        {
          id: 'dsa-1',
          text: `Practice Array & String tags on LeetCode (${studyHours}h/day)`,
          done: false,
          description: 'Practice classic array and string algorithmic patterns frequently asked in technical coding screens.',
          objectives: [
            'Understand Sliding Window and Two-Pointer design patterns',
            'Solve complexity constraints under O(N) time and O(1) space limits'
          ],
          links: [{ name: 'LeetCode Explore: Arrays', url: 'https://leetcode.com/' }]
        },
        {
          id: 'dsa-2',
          text: 'Understand Linked Lists and cycle detection algorithms',
          done: false,
          description: 'Study linked list configurations and pointer structures.',
          objectives: [
            'Detect list loops using Floyd\'s Cycle Detection',
            'Perform list manipulation and reversal algorithms'
          ],
          links: [{ name: 'GeeksforGeeks Linked List', url: 'https://www.geeksforgeeks.org/' }]
        },
        {
          id: 'dsa-3',
          text: 'Master Recursion & Backtracking foundations',
          done: false,
          description: 'Learn the fundamentals of call stacks, base cases, and state backtracking.',
          objectives: [
            'Solve subset generation and permutation puzzles',
            'Contrast recursion overhead vs iteration memory'
          ],
          links: [{ name: 'GeeksforGeeks Recursion', url: 'https://www.geeksforgeeks.org/' }]
        },
        {
          id: 'dsa-4',
          text: 'Solve Binary Tree BFS/DFS traversal problems',
          done: false,
          description: 'Understand binary search tree structures and tree traversals.',
          objectives: [
            'Perform tree traversals iteratively and recursively',
            'Compute maximum depths and check height balance parameters'
          ],
          links: [{ name: 'LeetCode Tree Cards', url: 'https://leetcode.com/' }]
        }
      ]
    });
  }

  if (weakAreas.includes('Aptitude') || weakAreas.includes('Logical Reasoning') || weakAreas.includes('Verbal')) {
    focusAreas.push({
      id: 'aptitude',
      theme: 'Aptitude & Logical Reasoning',
      tasks: [
        {
          id: 'apt-1',
          text: 'IndiaBix: Complete chapters on Percentages and Profit & Loss',
          done: false,
          description: 'Solve arithmetic quantitative questions covering percentage rates, discounts, cost vs sell prices, and margins.',
          objectives: [
            'Calculate net changes and price formulas rapidly',
            'Solve profit share problems under custom constraints'
          ],
          links: [{ name: 'Indiabix Percentages', url: 'https://www.indiabix.com/' }]
        },
        {
          id: 'apt-2',
          text: 'Practice Time & Work and Speed-Time-Distance problems',
          done: false,
          description: 'Practice relative speed rates, work schedules, pipes and cisterns, and relative motion calculation.',
          objectives: [
            'Calculate worker efficiency equations',
            'Master relative speeds for trains and river currents'
          ],
          links: [{ name: 'Indiabix Time & Work', url: 'https://www.indiabix.com/' }]
        },
        {
          id: 'apt-3',
          text: 'Practice logical reasoning: Seating Arrangements and Syllogisms',
          done: false,
          description: 'Practice deductive logic, linear/circular arrangements, and syllogism diagrams.',
          objectives: [
            'Determine circular positions from incomplete clues',
            'Check syllogism statements for logical consistency'
          ],
          links: [{ name: 'Indiabix Logical Reasoning', url: 'https://www.indiabix.com/' }]
        },
        {
          id: 'apt-4',
          text: 'Take a timed Mock Aptitude Test on IndiaBix (aim for 80%+)',
          done: false,
          description: 'Perform rapid timed assessments to identify weak quantitative points.',
          objectives: [
            'Manage timing strategies under pressure',
            'Refine math error rates on complex chapters'
          ],
          links: [{ name: 'Aptitude Practice Portal', url: 'https://www.indiabix.com/' }]
        }
      ]
    });
  }

  if (weakAreas.includes('Core CS')) {
    focusAreas.push({
      id: 'core-cs',
      theme: 'Core CS Subjects Revision',
      tasks: [
        {
          id: 'core-1',
          text: 'DBMS: Practice SQL Joins, Aggregates, and Subqueries',
          done: false,
          description: 'Understand SQL relational algebra operations, group statements, and filter predicates.',
          objectives: [
            'Write complex self-joins and subqueries',
            'Implement aggregates using HAVING filter constraints'
          ],
          links: [{ name: 'LeetCode SQL 50', url: 'https://leetcode.com/' }]
        },
        {
          id: 'core-2',
          text: 'DBMS: Revise Normalization Rules (1NF, 2NF, 3NF, BCNF)',
          done: false,
          description: 'Revise functional dependencies, redundancy issues, update/delete anomalies, and decomposition rules.',
          objectives: [
            'Identify prime/candidate keys from dependencies',
            'Decompose relational schemas up to 3NF/BCNF'
          ],
          links: [{ name: 'GeeksforGeeks Normalization', url: 'https://www.geeksforgeeks.org/' }]
        },
        {
          id: 'core-3',
          text: 'OS: Learn Process Scheduling and Deadlock handling',
          done: false,
          description: 'Understand CPU schedulers, preemptive scheduling algorithms, resource allocation, and Banker\'s algorithm.',
          objectives: [
            'Draw Gantt charts and compute wait/turnaround statistics',
            'Detect/prevent deadlock loops using Banker\'s algorithm'
          ],
          links: [{ name: 'OS CPU Scheduling', url: 'https://www.geeksforgeeks.org/' }]
        },
        {
          id: 'core-4',
          text: 'Computer Networks: Revise OSI layers and TCP/UDP handshakes',
          done: false,
          description: 'Review network layers, protocols, IP addressing, DNS queries, and transport protocol handshakes.',
          objectives: [
            'Trace network packet flow through layers',
            'Differentiate connection-oriented TCP vs stateless UDP'
          ],
          links: [{ name: 'Computer Networks Guide', url: 'https://www.geeksforgeeks.org/' }]
        }
      ]
    });
  }

  if (weakAreas.includes('Communication')) {
    focusAreas.push({
      id: 'comm',
      theme: 'Interview Prep & Communication',
      tasks: [
        {
          id: 'comm-1',
          text: 'ATS Resume Review: Build a clean resume layout',
          done: false,
          description: 'Format and write technical resume elements matching ATS scanner parameters.',
          objectives: [
            'Incorporate action verbs in project details',
            'Remove verbose details and ensure clear layout structure'
          ],
          links: [{ name: 'Novoresume ATS Builder', url: 'https://novoresume.com/' }]
        },
        {
          id: 'comm-2',
          text: 'Structure behavioral interview answers using the STAR method',
          done: false,
          description: 'Reframe behavior and leadership stories in Situation, Task, Action, and Result structures.',
          objectives: [
            'Draft responses for personal failure and success scenarios',
            'Quantify final outcomes in results clauses'
          ],
          links: [{ name: 'STAR Interview Method', url: 'https://www.themuse.com/' }]
        },
        {
          id: 'comm-3',
          text: 'Practice Group Discussion strategies and GD topic briefs',
          done: false,
          description: 'Study strategies for entering, leading, or summarizing mock group discussion panels.',
          objectives: [
            'Formulate entry phrases and active listening tips',
            'Review current tech and finance news briefs'
          ],
          links: [{ name: 'MBA Crystal Ball GD Tips', url: 'https://www.mbacrystalball.com/' }]
        },
        {
          id: 'comm-4',
          text: 'Conduct 2 HR mock interview rounds with a peer',
          done: false,
          description: 'Simulate full mock conversational and cultural assessment interviews with a peer.',
          objectives: [
            'Practice non-verbal communication elements',
            'Answer target role-fit and retention questions'
          ],
          links: [{ name: 'Pramp HR Mock Prep', url: 'https://www.pramp.com/' }]
        }
      ]
    });
  }

  const hasSkill = (s) => skills.includes(s);

  if ((hasSkill('React') || hasSkill('Node.js') || hasSkill('Python') || hasSkill('Java')) && !focusAreas.find(f => f.id === 'dev')) {
    focusAreas.push({
      id: 'dev',
      theme: 'Software Development & Projects',
      tasks: [
        {
          id: 'dev-1',
          text: 'Build a clean UI component layout using your preferred framework',
          done: false,
          description: 'Develop dynamic, accessible, and responsive components using React, Vue, or Angular.',
          objectives: [
            'Apply glassmorphism or Tailwind styling elements',
            'Optimize component state updates and rendering cycles'
          ],
          links: [{ name: 'GitHub Code Repos', url: 'https://github.com/' }]
        },
        {
          id: 'dev-2',
          text: 'Implement RESTful backend API routes and test them',
          done: false,
          description: 'Create server routes handling database requests, query filters, and status codes.',
          objectives: [
            'Validate input request formats',
            'Return clean JSON responses and handle errors gracefully'
          ],
          links: [{ name: 'GitHub Backend Repos', url: 'https://github.com/' }]
        },
        {
          id: 'dev-3',
          text: 'Set up Git version control and optimize your GitHub profile README',
          done: false,
          description: 'Maintain code changes, pull requests, branch rules, and profiles.',
          objectives: [
            'Commit code using standard semantic logs',
            'Design a premium profile page description'
          ],
          links: [{ name: 'GitHub Profile Guide', url: 'https://github.com/' }]
        },
        {
          id: 'dev-4',
          text: 'Deploy your project live on Vercel/Render',
          done: false,
          description: 'Deploy client apps to Vercel/Netlify and backend servers to Render/AWS.',
          objectives: [
            'Configure project build settings',
            'Verify remote environment settings and API URLs'
          ],
          links: [{ name: 'Vercel Deployment', url: 'https://vercel.com/' }]
        }
      ]
    });
  }

  if (hasSkill('System Design') && !focusAreas.find(f => f.id === 'sys-design')) {
    focusAreas.push({
      id: 'sys-design',
      theme: 'System Design Foundations',
      tasks: [
        {
          id: 'sys-1',
          text: 'Learn System Design basics: Scalability, Latency, and CDNs',
          done: false,
          description: 'Revise horizontal scaling, latency bounds, and caching distributions.',
          objectives: [
            'Estimate hardware limits for scale targets',
            'Distribute cache files using CDN locations'
          ],
          links: [{ name: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' }]
        },
        {
          id: 'sys-2',
          text: 'Understand Caching architectures (Redis) and load balancers',
          done: false,
          description: 'Study load-balancing routing configurations and memory data structures.',
          objectives: [
            'Configure round-robin and least-connections rules',
            'Implement write-through caching rules in database layers'
          ],
          links: [{ name: 'System Design Caching', url: 'https://github.com/donnemartin/system-design-primer' }]
        },
        {
          id: 'sys-3',
          text: 'Study database sharding and replica sets design',
          done: false,
          description: 'Learn data partitioning strategies, replication, and master-slave sync patterns.',
          objectives: [
            'Design partition routing keys to prevent hot spots',
            'Establish write/read divisions across replica sets'
          ],
          links: [{ name: 'System Design Database', url: 'https://github.com/donnemartin/system-design-primer' }]
        },
        {
          id: 'sys-4',
          text: 'Practice a high-level system design diagram (e.g. Url Shortener)',
          done: false,
          description: 'Draw high-level block routing diagrams for typical system scale interview topics.',
          objectives: [
            'Calculate storage sizes for URL links',
            'Graph request flow from CDN to DB storage'
          ],
          links: [{ name: 'System Design URL Shortener', url: 'https://github.com/donnemartin/system-design-primer' }]
        }
      ]
    });
  }

  // Fallbacks: If no focus areas matched, add default placement topics
  if (focusAreas.length === 0) {
    focusAreas.push({
      id: 'dsa',
      theme: 'DSA & Algorithmic Practice',
      tasks: [
        {
          id: 'dsa-1',
          text: `Practice Array & String tags on LeetCode (${studyHours}h/day)`,
          done: false,
          description: 'Practice classic array and string algorithmic patterns frequently asked in technical coding screens.',
          objectives: [
            'Understand Sliding Window and Two-Pointer design patterns',
            'Solve complexity constraints under O(N) time and O(1) space limits'
          ],
          links: [{ name: 'LeetCode Explore: Arrays', url: 'https://leetcode.com/' }]
        },
        {
          id: 'dsa-2',
          text: 'Understand Linked Lists and cycle detection algorithms',
          done: false,
          description: 'Study linked list configurations and pointer structures.',
          objectives: [
            'Detect list loops using Floyd\'s Cycle Detection',
            'Perform list manipulation and reversal algorithms'
          ],
          links: [{ name: 'GeeksforGeeks Linked List', url: 'https://www.geeksforgeeks.org/' }]
        }
      ]
    });
    focusAreas.push({
      id: 'aptitude',
      theme: 'Aptitude & Logical Reasoning',
      tasks: [
        {
          id: 'apt-1',
          text: 'IndiaBix: Complete chapters on Percentages and Profit & Loss',
          done: false,
          description: 'Solve arithmetic quantitative questions covering percentage rates, discounts, cost vs sell prices, and margins.',
          objectives: [
            'Calculate net changes and price formulas rapidly',
            'Solve profit share problems under custom constraints'
          ],
          links: [{ name: 'Indiabix Percentages', url: 'https://www.indiabix.com/' }]
        },
        {
          id: 'apt-2',
          text: 'Practice Time & Work and Speed-Time-Distance problems',
          done: false,
          description: 'Practice relative speed rates, work schedules, pipes and cisterns, and relative motion calculation.',
          objectives: [
            'Calculate worker efficiency equations',
            'Master relative speeds for trains and river currents'
          ],
          links: [{ name: 'Indiabix Time & Work', url: 'https://www.indiabix.com/' }]
        }
      ]
    });
  }

  const plan = [];

  for (let w = 1; w <= numWeeks; w++) {
    let weekTheme = '';
    let weekTasks = [];

    if (w === numWeeks) {
      weekTheme = `${targetCompany} Specific Prep`;
      weekTasks = [
        {
          id: `comp-1-${w}`,
          text: `Research ${targetCompany} typical recruitment stages and rounds`,
          done: false,
          description: `Research typical selection stages and assessment rounds for ${targetCompany}.`,
          objectives: [
            `Analyze typical coding and test formats for ${targetCompany}`,
            `Review past candidate experiences and common interview patterns`
          ],
          links: [{ name: 'Interview Process GeeksforGeeks', url: `https://www.google.com/search?q=${encodeURIComponent(targetCompany + ' interview process rounds geeksforgeeks')}` }]
        },
        {
          id: `comp-2-${w}`,
          text: `Solve past interview questions of ${targetCompany} on GeeksforGeeks`,
          done: false,
          description: `Solve problems asked in actual technical screening stages at ${targetCompany}.`,
          objectives: [
            `Master historical high-frequency problem lists`,
            `Analyze complexity limits required under timed settings`
          ],
          links: [{ name: 'GFG Company Archive', url: `https://www.geeksforgeeks.org/explore?page=1&sortBy=submissions&company%5B%5D=${encodeURIComponent(targetCompany)}` }]
        },
        {
          id: `comp-3-${w}`,
          text: 'Conduct a final simulated mock technical & HR interview',
          done: false,
          description: 'Perform a comprehensive dry-run mock interview recreating the exact pressure and style of the target company.',
          objectives: [
            'Simulate whiteboard coding and thought-process explanation',
            'Answer target HR values and leadership questions'
          ],
          links: [{ name: 'Pramp Mock Interview', url: 'https://www.pramp.com/' }]
        }
      ];
    } else {
      const areaIdx = (w - 1) % focusAreas.length;
      const area = focusAreas[areaIdx];
      weekTheme = `Week ${w}: ${area.theme}`;
      
      weekTasks = area.tasks.map((t, index) => ({
        ...t,
        id: `${t.id}-${w}`
      }));
    }

    plan.push({
      week: w,
      theme: weekTheme,
      status: w === 1 ? 'active' : 'upcoming',
      tasks: weekTasks
    });
  }

  return plan;
}

// Helper to generate dynamic progress topics based on assessment
function generateCustomTopics(assessment) {
  const baseTopics = [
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

  if (!assessment) return baseTopics

  const hasSkill = (s) => assessment.skills.includes(s)
  const isWeak = (w) => assessment.weakAreas.includes(w)

  // DSA Topic
  if (isWeak('Coding') || isWeak('Problem Solving')) {
    baseTopics[0].subtopics[3].done = false // Trees
    baseTopics[0].subtopics[4].done = false // Graphs
    baseTopics[0].subtopics[5].done = false // DP
  } else if (hasSkill('Data Structures') || hasSkill('Algorithms')) {
    baseTopics[0].subtopics.forEach((sub, i) => {
      if (i < 5) sub.done = true
    })
  }

  // DBMS Topic
  if (isWeak('Core CS')) {
    baseTopics[1].subtopics[0].done = false
    baseTopics[1].subtopics[1].done = false
  } else if (hasSkill('DBMS') || hasSkill('SQL')) {
    baseTopics[1].subtopics[0].done = true
    baseTopics[1].subtopics[1].done = true
    baseTopics[1].subtopics[2].done = true
  }

  // OS Topic
  if (isWeak('Core CS')) {
    baseTopics[2].subtopics[0].done = false
    baseTopics[2].subtopics[1].done = false
  } else if (hasSkill('OS')) {
    baseTopics[2].subtopics[0].done = true
    baseTopics[2].subtopics[1].done = true
    baseTopics[2].subtopics[2].done = true
  }

  // CN Topic
  if (isWeak('Core CS')) {
    baseTopics[3].subtopics[0].done = false
  } else if (hasSkill('CN')) {
    baseTopics[3].subtopics[0].done = true
    baseTopics[3].subtopics[1].done = true
  }

  // Aptitude Topic
  if (isWeak('Aptitude') || isWeak('Logical Reasoning') || isWeak('Verbal')) {
    baseTopics[4].subtopics.forEach((sub, i) => {
      if (i > 1) sub.done = false
    })
  }

  // System Design
  if (hasSkill('System Design')) {
    baseTopics[5].subtopics[0].done = true
    baseTopics[5].subtopics[1].done = true
  }

  return baseTopics
}

function generateTopicsFromMap(taskDoneMap) {
  return [
    {
      name: 'Data Structures & Algorithms',
      color: 'brand',
      subtopics: [
        { name: 'Arrays & Strings (Two-Pointer, Sliding Window)', done: !!taskDoneMap['t1'] },
        { name: 'Recursion and Complexity analysis', done: !!taskDoneMap['t2'] },
        { name: 'Linked Lists & Traversals', done: !!taskDoneMap['t5'] },
        { name: 'Stacks, Queues & Monotonic patterns', done: !!taskDoneMap['t9'] },
        { name: 'Trees & BST operations', done: !!taskDoneMap['t13'] || !!taskDoneMap['t10'] },
        { name: 'Advanced Dynamic Programming', done: !!taskDoneMap['t14'] || !!taskDoneMap['t21'] }
      ]
    },
    {
      name: 'Database Management (DBMS)',
      color: 'purple',
      subtopics: [
        { name: 'SQL Joins, Aggregates & Subqueries', done: !!taskDoneMap['t10'] || !!taskDoneMap['t17'] || !!taskDoneMap['t38'] },
        { name: 'Normalization Heuristics (1NF-3NF)', done: !!taskDoneMap['t6'] || !!taskDoneMap['t21'] || !!taskDoneMap['t27'] },
        { name: 'Transactions, Concurrency & ACID Rules', done: !!taskDoneMap['t36'] }
      ]
    },
    {
      name: 'Operating Systems',
      color: 'yellow',
      subtopics: [
        { name: 'CPU Process scheduling algorithms', done: !!taskDoneMap['t7'] || !!taskDoneMap['t22'] || !!taskDoneMap['t35'] },
        { name: 'Deadlocks, Semaphores & Mutexes', done: !!taskDoneMap['t31'] || !!taskDoneMap['t32'] }
      ]
    },
    {
      name: 'Aptitude & Reasoning',
      color: 'green',
      subtopics: [
        { name: 'Quantitative Aptitude Practice', done: !!taskDoneMap['t3'] || !!taskDoneMap['t18'] },
        { name: 'Logical Reasoning & Arrangements', done: !!taskDoneMap['t8'] || !!taskDoneMap['t15'] || !!taskDoneMap['t23'] }
      ]
    },
    {
      name: 'System Design',
      color: 'red',
      subtopics: [
        { name: 'System Design Foundations & Scalability', done: !!taskDoneMap['t12'] || !!taskDoneMap['t25'] || !!taskDoneMap['t37'] }
      ]
    }
  ];
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [assessment, setAssessment] = useState(null)
  const [weeks, setWeeks] = useState([])
  const [customTopics, setCustomTopics] = useState([])
  const [quizScore, setQuizScore] = useState(null)

  const loadDashboardData = async () => {
    const studentId = localStorage.getItem('studentId')
    const savedAssessment = localStorage.getItem('placement_assessment')

    if (savedAssessment) {
      try {
        setAssessment(JSON.parse(savedAssessment))
      } catch (e) {
        console.error(e)
      }
    }

    if (studentId) {
      try {
        // Fetch weekly plan from backend
        const planRes = await getWeeklyPlan(studentId)
        let fetchedWeeks = []
        if (planRes && planRes.success) {
          fetchedWeeks = planRes.data
          setWeeks(fetchedWeeks)
          localStorage.setItem('placement_weekly_plan', JSON.stringify(fetchedWeeks))
        }

        // Fetch progress stats and quiz scores from backend
        const progressRes = await getProgress(studentId)
        if (progressRes && progressRes.success) {
          const pData = progressRes.data
          
          // Latest quiz score mapping
          if (pData.quizScores && pData.quizScores.length > 0) {
            const latestQuiz = pData.quizScores[pData.quizScores.length - 1]
            setQuizScore({
              score: latestQuiz.score,
              total: latestQuiz.maxScore,
              percentage: Math.round((latestQuiz.score / latestQuiz.maxScore) * 100)
            })
          } else {
            setQuizScore(null)
          }
        }

        // Calculate topics from current plan tasks done status
        const taskDoneMap = {}
        fetchedWeeks.forEach(w => {
          w.tasks.forEach(t => {
            taskDoneMap[t.id] = t.done
          })
        })
        setCustomTopics(generateTopicsFromMap(taskDoneMap))

      } catch (e) {
        console.error('Error loading dashboard state from backend', e)
        if (savedAssessment) {
          try {
            const parsed = JSON.parse(savedAssessment)
            const localPlan = generateCustomPlan(parsed)
            setWeeks(localPlan)
            const taskDoneMap = {}
            localPlan.forEach(w => {
              w.tasks.forEach(t => {
                taskDoneMap[t.id] = t.done
              })
            })
            setCustomTopics(generateTopicsFromMap(taskDoneMap))
          } catch (err) {
            setWeeks(MOCK_PLAN)
          }
        } else {
          setWeeks(MOCK_PLAN)
        }
      } finally {
        setLoading(false)
      }
    } else {
      if (savedAssessment) {
        try {
          const parsed = JSON.parse(savedAssessment)
          const localPlan = generateCustomPlan(parsed)
          setWeeks(localPlan)
          const taskDoneMap = {}
          localPlan.forEach(w => {
            w.tasks.forEach(t => {
              taskDoneMap[t.id] = t.done
            })
          })
          setCustomTopics(generateTopicsFromMap(taskDoneMap))
        } catch (err) {
          setWeeks(MOCK_PLAN)
        }
      } else {
        setWeeks(MOCK_PLAN)
      }
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboardData()

    window.addEventListener('weekly_plan_updated', loadDashboardData)
    window.addEventListener('quiz_updated', loadDashboardData)
    return () => {
      window.removeEventListener('weekly_plan_updated', loadDashboardData)
      window.removeEventListener('quiz_updated', loadDashboardData)
    }
  }, [])

  const handleWeeksChange = async (updatedWeeks, changedTaskId, newStatus) => {
    // Optimistic UI update
    setWeeks(updatedWeeks)
    
    if (changedTaskId !== undefined) {
      try {
        const res = await updateTaskStatus(changedTaskId, newStatus)
        if (res && res.success) {
          setWeeks(res.data)
          localStorage.setItem('placement_weekly_plan', JSON.stringify(res.data))
          
          // Trigger a global custom event so other views can update if needed
          window.dispatchEvent(new Event('weekly_plan_updated'))
        }
      } catch (err) {
        console.error('Failed to update task status on server:', err)
        // Revert by reloading from server
        loadDashboardData()
      }
    } else {
      localStorage.setItem('placement_weekly_plan', JSON.stringify(updatedWeeks))
    }
  }

  const handleTaskDelete = async (taskId) => {
    // Optimistic UI update: filter out the task from local state
    const updatedWeeks = weeks.map(w => {
      return {
        ...w,
        tasks: w.tasks.filter(t => t.id !== taskId)
      }
    })
    setWeeks(updatedWeeks)

    try {
      const res = await deleteTask(taskId)
      if (res && res.success) {
        setWeeks(res.data)
        localStorage.setItem('placement_weekly_plan', JSON.stringify(res.data))
        // Trigger a global custom event so other views can update if needed
        window.dispatchEvent(new Event('weekly_plan_updated'))
      }
    } catch (err) {
      console.error('Failed to delete task on server:', err)
      // Revert by reloading from server
      loadDashboardData()
    }
  }

  // Calculate stats dynamically in real-time
  const totalTasks = weeks.reduce((acc, w) => acc + w.tasks.length, 0)
  const completedTasks = weeks.reduce((acc, w) => acc + w.tasks.filter(t => t.done).length, 0)
  const pendingTasks = totalTasks - completedTasks
  const completionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  if (!loading && !assessment) {
    return (
      <div className="dashboard-empty-container">
        <div className="dashboard-empty-glow" />
        
        <div className="glass-dark dashboard-empty-card animate-fade-in">
          {/* Warning/Alert Icon */}
          <div className="dashboard-empty-icon-box">
            <svg className="dashboard-empty-icon-svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          
          <div>
            <h2 className="dashboard-empty-title">No Assessment Data Found</h2>
            <p className="dashboard-empty-desc">
              Before viewing your dashboard metrics and progress, you must complete your initial placement assessment.
            </p>
          </div>
          
          <Link to="/" className="btn-primary dashboard-empty-action-btn">
            Go to Assessment
            <svg style={{ width: '1rem', height: '1rem' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="assessment-inner animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>

      {/* Profile Card Header */}
      {!loading && assessment && (
        <div className="glass profile-card">
          {/* Glow effect in background */}
          <div className="profile-card-glow" />
          
          <div className="profile-card-left">
            <div className="profile-card-avatar">
              {assessment.name ? assessment.name.charAt(0).toUpperCase() : 'S'}
            </div>
            <div>
              <div className="profile-name-row">
                <h2 className="profile-name">{assessment.name}</h2>
                <span className="profile-year-badge">
                  {assessment.year}
                </span>
              </div>
              <p className="profile-details-text">
                {assessment.branch} Student · Duration: <span className="profile-details-highlight">{assessment.roadmapDuration || '4 Months'}</span> · Prep Schedule: <span className="profile-details-highlight">{assessment.studyHours}h/day</span>
              </p>
            </div>
          </div>
          
          <div className="profile-card-right">
            <div className="profile-meta-stat">
              <span className="profile-meta-stat-label">Target Company</span>
              <span className="profile-meta-stat-value">
                <svg className="profile-meta-stat-value-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                {assessment.targetCompany}
              </span>
            </div>

            <div className="profile-meta-stat">
              <span className="profile-meta-stat-label">Preparation Status</span>
              <span className="profile-meta-stat-value">
                <span className="profile-meta-status-dot" />
                <span className="profile-meta-status-text">Roadmap Customised</span>
              </span>
            </div>

            <div className="profile-meta-stat">
              <span className="profile-meta-stat-label">Latest DSA Quiz Score</span>
              <span className="profile-meta-stat-value">
                <svg className="profile-meta-stat-value-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} style={{ color: '#8b5cf6' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                {quizScore ? `${quizScore.score} / ${quizScore.total} (${quizScore.percentage}%)` : 'No Quiz Taken'}
              </span>
            </div>

            <Link to="/" className="profile-edit-btn">
              Edit Assessment
            </Link>
          </div>
        </div>
      )}

      {/* Stats grid */}
      <div className="stats-grid">
        {loading ? (
          [...Array(4)].map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatsCard
              title="Total Tasks"
              value={totalTasks}
              subtitle={`Across ${weeks.length} weeks`}
              icon={<ListIcon />}
              color="blue"
            />
            <StatsCard
              title="Completed"
              value={completedTasks}
              subtitle="Tasks done"
              icon={<CheckIcon />}
              color="green"
              trend={{ value: '12%', positive: true }}
            />
            <StatsCard
              title="Pending"
              value={pendingTasks}
              subtitle="Tasks remaining"
              icon={<ClockIcon />}
              color="yellow"
            />
            <StatsCard
              title="Completion"
              value={`${completionPct}%`}
              subtitle="Overall progress"
              icon={<StarIcon />}
              color="purple"
              trend={{ value: '5%', positive: true }}
            />
          </>
        )}
      </div>

      {/* Main content grid */}
      <div className="dashboard-bottom-grid">

        {/* Left column — weekly plan (wider) */}
        <div className="dashboard-left-col">
          {loading ? (
            <div className="card skeleton-weekly-plan">
              <div className="skeleton-plan-title" />
              {[...Array(3)].map((_, i) => <div key={i} className="skeleton-plan-item" />)}
            </div>
          ) : (
            <WeeklyPlan weeks={weeks} onWeeksChange={handleWeeksChange} onTaskDelete={handleTaskDelete} />
          )}
        </div>

        {/* Right column — progress + chart */}
        <div className="dashboard-right-col">
          {loading ? (
            <div className="card skeleton-progress-tracker">
              <div className="skeleton-progress-title" />
              {[...Array(5)].map((_, i) => <div key={i} className="skeleton-progress-item" />)}
            </div>
          ) : (
            <>
              <WeeklyChart data={WEEKLY_DATA} />
              <ProgressTracker topics={customTopics} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
