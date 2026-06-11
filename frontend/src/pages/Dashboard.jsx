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
  else if (duration === '3 Months') numWeeks = 12;
  else if (duration === '4 Months') numWeeks = 16;
  else if (duration === '6 Months') numWeeks = 24;

  const plan = [];

  // Base tasks list that we can distribute
  const allTasks = [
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
        { name: 'MDN Web Docs: CSS Layout', url: 'https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout' }
      ]
    },
    {
      id: 't2',
      text: 'JavaScript ES6+ Features',
      done: true,
      description: 'Master modern JavaScript syntax updates, asynchronous mechanics (promises, async/await), array methods, and ES module patterns.',
      objectives: [
        'Master async/await, Promise chaining, and concurrency patterns',
        'Leverage ES6+ syntax like destructuring, rest/spread parameters, and imports'
      ],
      links: [
        { name: 'JavaScript.info: Promises', url: 'https://javascript.info/promise-basics' }
      ]
    },
    {
      id: 't3',
      text: 'Arrays & Strings in DSA',
      done: false,
      description: 'Master classic array and string algorithmic patterns frequently asked in technical coding screens.',
      objectives: [
        'Understand Sliding Window and Two-Pointer design patterns',
        'Solve complexity constraints under O(N) time and O(1) space limits'
      ],
      links: [
        { name: 'LeetCode Explore: Arrays', url: 'https://leetcode.com/' }
      ]
    },
    {
      id: 't4',
      text: 'Aptitude: Time & Work',
      done: false,
      description: 'Solve arithmetic quantitative questions covering rates of work, joint/group projects, pipes, and cistern capacities.',
      objectives: [
        'Calculate rate equations and relative labor efficiencies',
        'Master split-rate equations for alternating shifts'
      ],
      links: [
        { name: 'Indiabix: Time and Work Practice', url: 'https://www.indiabix.com/' }
      ]
    },
    {
      id: 't5',
      text: 'DBMS: Normalization (1NF–3NF)',
      done: false,
      description: 'Study relational database constraints, functional dependencies, schema anomalies, and normalization techniques.',
      objectives: [
        'Analyze structural database redundancies and update anomalies',
        'Decompose schemas successfully up to Third Normal Form (3NF)'
      ],
      links: [
        { name: 'GeeksforGeeks Normalization', url: 'https://www.geeksforgeeks.org/' }
      ]
    },
    {
      id: 't6',
      text: 'OS: Process Scheduling',
      done: false,
      description: 'Learn operating system scheduler heuristics and run calculations for Gantt charts and timing statistics.',
      objectives: [
        'Contrast Preemptive vs. Non-preemptive scheduling styles',
        'Run calculations for FCFS, SJF, Priority, and Round Robin scheduling'
      ],
      links: [
        { name: 'OS Scheduling Algorithms', url: 'https://www.geeksforgeeks.org/' }
      ]
    },
    {
      id: 't7',
      text: 'Linked Lists & Trees',
      done: false,
      description: 'Study essential data structures like linked list nodes, binary search trees (BST), and structural traversals.',
      objectives: [
        'Detect list loops using Floyd\'s Cycle Detection',
        'Perform Tree traversals (Inorder, Preorder, Postorder) iteratively and recursively'
      ],
      links: [
        { name: 'LeetCode Tree Cards', url: 'https://leetcode.com/' }
      ]
    },
    {
      id: 't8',
      text: 'Mock Aptitude Test',
      done: false,
      description: 'Run timed mock assessments focusing on analytical ability, logical deduction, and verbal intelligence.',
      objectives: [
        'Enhance rapid problem solving under simulated pressure',
        'Identify personal quantitative weak points for revisions'
      ],
      links: [
        { name: 'Aptitude Practice Portal', url: 'https://www.indiabix.com/' }
      ]
    },
    {
      id: 't9',
      text: 'Dynamic Programming Basics',
      done: false,
      description: 'Learn the foundations of dynamic programming, including memoization (top-down) and tabulation (bottom-up).',
      objectives: [
        'Identify optimal substructure and overlapping subproblems',
        'Design states and transition rules for DP formulas'
      ],
      links: [
        { name: 'GeeksforGeeks DP Guide', url: 'https://www.geeksforgeeks.org/' }
      ]
    },
    {
      id: 't10',
      text: 'Graphs: BFS & DFS',
      done: false,
      description: 'Understand graph configurations (matrix/list) and explore full Depth-First and Breadth-First search traversal methods.',
      objectives: [
        'Implement queue-based BFS and stack-based/recursive DFS traversals',
        'Perform cycle checking and topological sorting on DAGs'
      ],
      links: [
        { name: 'Visualgo Graph Traversals', url: 'https://visualgo.net/' }
      ]
    },
    {
      id: 't11',
      text: 'Computer Networks: OSI Model',
      done: false,
      description: 'Review standard OSI and TCP/IP stack layers, addressing, key transport protocols (TCP/UDP), and network routing rules.',
      objectives: [
        'Differentiate TCP and UDP network transport models',
        'Learn IP addressing (IPv4/IPv6), subnet calculations, and protocols'
      ],
      links: [
        { name: 'OSI Model Deep Dive', url: 'https://www.geeksforgeeks.org/' }
      ]
    },
    {
      id: 't12',
      text: 'Resume Review & Mock Interview',
      done: false,
      description: 'Review technical resume layouts, project presentations, and behavior interview mechanics (STAR method).',
      objectives: [
        'Structure technical resume elements to pass parsing filters',
        'Practice the STAR format for behavioral problem-solving responses'
      ],
      links: [
        { name: 'Tech Resume Writing Guide', url: 'https://www.freecodecamp.org/' }
      ]
    },
    {
      id: 't13',
      text: 'System Design Fundamentals',
      done: false,
      description: 'Learn high-level system design topics, scale strategies, database types, caching, load balancers, and CDNs.',
      objectives: [
        'Design scalable architectures for high-traffic apps',
        'Apply caching patterns (Redis/Memcached) and CDNs'
      ],
      links: [
        { name: 'System Design Primer', url: 'https://github.com/' }
      ]
    },
    {
      id: 't14',
      text: 'Advanced DP Patterns',
      done: false,
      description: 'Practice advanced dynamic programming models, strings, LCS, matrix intervals, and tree structures.',
      objectives: [
        'Solve LCS and LIS challenges with O(N log N) optimizations',
        'Design interval DP state transitions (MCM, Matrix Multiplication)'
      ],
      links: [
        { name: 'LeetCode DP Patterns List', url: 'https://leetcode.com/' }
      ]
    },
    {
      id: 't15',
      text: 'Full Mock Interviews × 3',
      done: false,
      description: 'Participate in detailed mock technical interviews replicating company coding assessments.',
      objectives: [
        'Explain coding solutions step-by-step under time constraints',
        'Apply active code optimizations and complexity checks'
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
        'Review custom behavioral principles for specific corporations'
      ],
      links: [
        { name: 'GeeksforGeeks Company Archive', url: 'https://www.geeksforgeeks.org/' }
      ]
    }
  ];

  // Tailor company specific task name
  const companyPrepTask = allTasks.find(t => t.id === 't16');
  if (companyPrepTask && assessment) {
    companyPrepTask.text = `${assessment.targetCompany}-specific preparation`;
    companyPrepTask.description = `Study high-frequency query lists, coding problems, and interview archives for ${assessment.targetCompany} standard processes.`;
    companyPrepTask.objectives = [
      `Practice past interview problems for ${assessment.targetCompany}`,
      `Review custom core values and leadership principles for ${assessment.targetCompany}`,
      `Run simulated final-stage mock interviews tailored for ${assessment.targetCompany}`
    ];
  }

  // Adjust default task done statuses based on assessment skills and weak areas
  if (assessment) {
    const hasSkill = (s) => assessment.skills.includes(s);
    const isWeak = (w) => assessment.weakAreas.includes(w);

    allTasks.forEach(t => {
      if (t.id === 't1' || t.id === 't2') {
        t.done = hasSkill('React') || hasSkill('Node.js');
      } else if (t.id === 't3') {
        t.done = (hasSkill('Data Structures') || hasSkill('Algorithms')) && !isWeak('Coding') && !isWeak('Problem Solving');
      } else if (t.id === 't4') {
        t.done = !isWeak('Aptitude');
      } else if (t.id === 't5') {
        t.done = (hasSkill('DBMS') || hasSkill('SQL')) && !isWeak('Core CS');
      } else if (t.id === 't6') {
        t.done = hasSkill('OS') && !isWeak('Core CS');
      } else if (t.id === 't7') {
        t.done = (hasSkill('Data Structures') || hasSkill('Algorithms')) && !isWeak('Coding') && !isWeak('Problem Solving');
      } else if (t.id === 't8') {
        t.done = !isWeak('Aptitude') && !isWeak('Logical Reasoning');
      } else if (t.id === 't9') {
        t.done = hasSkill('Algorithms') && !isWeak('Coding') && !isWeak('Problem Solving');
      } else if (t.id === 't10') {
        t.done = hasSkill('Algorithms') && !isWeak('Coding') && !isWeak('Problem Solving');
      } else if (t.id === 't11') {
        t.done = hasSkill('CN') && !isWeak('Core CS');
      }
    });
  }

  // Build the weeks list
  for (let w = 1; w <= numWeeks; w++) {
    // 1. Choose theme based on week percentage
    const ratio = w / numWeeks;
    let theme = '';
    if (ratio <= 0.25) theme = 'Foundations';
    else if (ratio <= 0.5) theme = 'Core CS';
    else if (ratio <= 0.75) theme = 'Problem Solving';
    else theme = 'Interview Prep';

    const tasks = [];
    
    if (numWeeks === 4) {
      // Direct mapping
      const baseIdx = (w - 1) * 4;
      for (let i = 0; i < 4; i++) {
        if (allTasks[baseIdx + i]) {
          tasks.push(JSON.parse(JSON.stringify(allTasks[baseIdx + i])));
        }
      }
    } else if (numWeeks === 12) {
      if (w === 1) tasks.push(allTasks[0]);
      else if (w === 2) tasks.push(allTasks[1]);
      else if (w === 3) tasks.push(allTasks[2]);
      else if (w === 4) tasks.push(allTasks[3]);
      else if (w === 5) tasks.push(allTasks[4]);
      else if (w === 6) tasks.push(allTasks[5]);
      else if (w === 7) tasks.push(allTasks[6]);
      else if (w === 8) { tasks.push(allTasks[7]); tasks.push(allTasks[8]); }
      else if (w === 9) tasks.push(allTasks[9]);
      else if (w === 10) { tasks.push(allTasks[10]); tasks.push(allTasks[11]); }
      else if (w === 11) { tasks.push(allTasks[12]); tasks.push(allTasks[13]); }
      else if (w === 12) { tasks.push(allTasks[14]); tasks.push(allTasks[15]); }
    } else if (numWeeks === 16) {
      if (allTasks[w - 1]) {
        tasks.push(allTasks[w - 1]);
      }
    } else if (numWeeks === 24) {
      const baseTask = allTasks[Math.min(Math.floor((w - 1) * (16 / 24)), 15)];
      tasks.push(JSON.parse(JSON.stringify(baseTask)));
      if (w % 4 === 0) {
        tasks.push({
          id: `rev-${w}`,
          text: `Weekly Cumulative Review & Practice`,
          done: false,
          description: `Revise topics completed in the last 4 weeks. Solve at least 5 intermediate LeetCode problems covering these concepts.`,
          objectives: [
            `Consolidate learning from past weeks`,
            `Test problem-solving speed under time restrictions`
          ],
          links: [{ name: 'LeetCode Practice', url: 'https://leetcode.com/' }]
        });
      }
    }

    // Set default status of the week
    const doneCount = tasks.filter(t => t.done).length;
    let status = 'upcoming';
    if (doneCount === tasks.length) status = 'completed';
    else if (doneCount > 0 || w === 1) status = 'active';

    plan.push({
      week: w,
      theme,
      status,
      tasks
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
        // Fallback to mock plan
        setWeeks(MOCK_PLAN)
      } finally {
        setLoading(false)
      }
    } else {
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
