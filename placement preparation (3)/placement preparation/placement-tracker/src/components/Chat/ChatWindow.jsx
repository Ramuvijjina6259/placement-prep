import React, { useState, useEffect, useRef } from 'react'
import MessageBubble from './MessageBubble'
import ChatInput from './ChatInput'
import TypingIndicator from './TypingIndicator'

const DSA_QUIZ_QUESTIONS = [
  {
    title: "Maximum Subarray Sum (Kadane's Algorithm)",
    question: "Given an array of integers, find the maximum subarray sum.\n\nExample: `[-2, 1, -3, 4, -1, 2, 1, -5, 4]`\nExpected output: `6` (subarray: `[4, -1, 2, 1]`)\n\nCan you describe or write the solution for this?",
    explanation: "The optimal solution uses **Kadane's Algorithm**, which runs in O(N) time complexity and O(1) auxiliary space complexity. It iterates through the array while maintaining the `max_ending_here` and `max_so_far` values. At each index, `max_ending_here = Math.max(nums[i], max_ending_here + nums[i])`."
  },
  {
    title: "Linked List Cycle Detection",
    question: "Given the head of a Linked List, determine if the list contains a cycle.\n\nExample: `3 -> 2 -> 0 -> -4` (where `-4` points back to `2`)\n\nWhat is the most optimal algorithm to solve this, and what are its time and space complexities?",
    explanation: "The optimal approach is **Floyd's Cycle-Finding Algorithm** (the fast & slow pointer method). You initialize `slow` and `fast` pointers at the head. `slow` moves by 1 step while `fast` moves by 2 steps. If they meet, a cycle exists. Time Complexity is O(N) and Space Complexity is O(1)."
  },
  {
    title: "Two Sum Problem",
    question: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nExample: `nums = [2, 7, 11, 15]`, `target = 9`\nExpected output: `[0, 1]`\n\nHow would you solve this in O(N) time?",
    explanation: "You can achieve O(N) time complexity by using a Hash Map. As you loop, calculate the complement `diff = target - nums[i]`. If `diff` exists in the map, return `[map.get(diff), i]`. Otherwise, store `nums[i]` and its index in the map. Space Complexity is O(N)."
  },
  {
    title: "Valid Parentheses",
    question: "Given a string containing just the characters `'('`, `')'`, `'{'`, `'}'`, `'['` and `']'`, determine if the input string is valid.\n\nExample: `\"()[]{}\"` is valid, but `\"([)]\"` is not.\n\nWhich data structure is best suited to solve this and why?",
    explanation: "A **Stack** is the ideal data structure here. You iterate through the string, pushing opening brackets onto the stack. For every closing bracket, you check if the stack is non-empty and if the top matches the corresponding opening bracket. If it matches, pop it. At the end, if the stack is empty, return true."
  },
  {
    title: "Binary Tree Inorder Traversal",
    question: "Given the root of a binary tree, return the inorder traversal of its nodes' values.\n\nExample: `1 -> null -> 2 -> 3`\nExpected output: `[1, 3, 2]`\n\nExplain the order of node visitation in Inorder traversal.",
    explanation: "In Inorder traversal, nodes are visited in the order: **Left Subtree -> Root Node -> Right Subtree**. For a Binary Search Tree (BST), this traversal visits nodes in sorted ascending order."
  },
  {
    title: "Binary Search",
    question: "Explain the Binary Search algorithm, its time complexity, and the condition required on the input array to use it.",
    explanation: "Binary Search requires the array to be **sorted**. It works by repeatedly dividing the search space in half. The time complexity is **O(log N)** and auxiliary space complexity is **O(1)**."
  },
  {
    title: "Merge Sort",
    question: "Describe the divide-and-conquer approach of Merge Sort and state its average and worst-case time complexities.",
    explanation: "Merge Sort splits the array recursively into halves (divide), sorts them, and merges them (conquer). Time complexity is **O(N log N)** in all cases, with a space complexity of **O(N)**."
  },
  {
    title: "Reverse a Linked List",
    question: "How do you reverse a singly linked list iteratively? Describe the pointers needed to perform the operation.",
    explanation: "It requires three pointers: `prev` (initialized to null), `curr` (initialized to head), and a temporary `next` pointer. During iteration, `next = curr.next`, then `curr.next = prev`, then move `prev = curr` and `curr = next`."
  },
  {
    title: "Kth Largest Element in an Array",
    question: "Which data structure is best suited to find the Kth largest element in an unsorted array in O(N log K) time, and how do you use it?",
    explanation: "A **Min-Heap** (Priority Queue) of size K is used. Elements are pushed onto the heap. When the size exceeds K, the smallest element is popped. At the end, the top of the heap is the Kth largest element."
  },
  {
    title: "Graph Representation",
    question: "Compare Adjacency List and Adjacency Matrix representations of a graph in terms of space complexity for a sparse graph.",
    explanation: "For a sparse graph (E << V^2), an **Adjacency List** is more space-efficient requiring **O(V + E)** space compared to **O(V^2)** for an Adjacency Matrix."
  }
]

// Simulated bot responses for demo
const BOT_RESPONSES = {
  default: "I'm your AI placement coach! I can help you with DSA problems, mock interviews, aptitude practice, and personalized study plans. What would you like to work on?",
  'what should i study today': "Based on your profile, I recommend:\n\n📚 **Today's Plan:**\n1. Solve 2 Medium LeetCode problems (Arrays/Strings)\n2. Revise DBMS — Normalization concepts\n3. Practice 10 Aptitude questions\n\nShall I generate detailed resources for any of these?",
  'review my weak areas': "Based on your assessment, here are your key weak areas:\n\n🔴 **High Priority:**\n• Dynamic Programming — only 30% proficiency\n• System Design — needs immediate attention\n\n🟡 **Medium Priority:**\n• DBMS Transactions\n• OS Scheduling Algorithms\n\nI'll prioritize these in your weekly plan. Want to start with DP practice now?",
  'mock interview tips': "Here are essential tips for your mock interviews:\n\n✅ **Do's:**\n• Think out loud while solving problems\n• Clarify requirements before coding\n• Write clean, commented code\n• Discuss time & space complexity\n\n❌ **Don'ts:**\n• Don't stay silent for more than 2 minutes\n• Don't skip edge cases\n• Don't ignore the interviewer's hints\n\nWant to do a mock interview session now?",
}

function getBotReply(text) {
  const key = text.toLowerCase().replace(/[?.]/g, '').trim()
  return BOT_RESPONSES[key] || `Got it! You asked about: "${text}"\n\nI'm analyzing your query and preparing a personalized response. In production, this will connect to the AI backend API for real-time coaching.`
}

const WELCOME = {
  id: 'welcome',
  role: 'bot',
  text: "👋 Welcome to Placement Preparation! I'm your AI placement coach.\n\nI can help you with:\n• Personalized study plans\n• DSA practice & code review\n• Mock interview prep\n• Aptitude & reasoning\n\nWhat would you like to work on today?",
  timestamp: new Date().toISOString(),
}

function evaluateQuizAnswer(index, answer) {
  const text = answer.toLowerCase();
  
  if (index === 0) {
    // Kadane's Algorithm
    const hasKadane = text.includes('kadane');
    const hasComplexity = text.includes('o(n)') || text.includes('linear');
    const hasSumUpdate = text.includes('max') || text.includes('sum') || text.includes('ending') || text.includes('accumulate') || text.includes('current');
    
    if (hasKadane && (hasComplexity || hasSumUpdate)) {
      return {
        correct: true,
        feedback: "🎯 **Correct!** Excellent description. You correctly identified **Kadane's Algorithm** which runs in **O(N)** time complexity. You explained the logic of maintaining a running/local maximum sum and updating the global maximum sum at each step."
      };
    } else {
      let missing = [];
      if (!hasKadane) missing.push("mentioning **Kadane's Algorithm**");
      if (!hasComplexity) missing.push("stating the **O(N)** time complexity");
      if (!hasSumUpdate) missing.push("describing the logic of maintaining the running sum (current sum vs global max sum)");
      
      return {
        correct: false,
        feedback: `❌ **Incorrect/Incomplete:** Your explanation is missing some key elements: ${missing.join(', ')}.\n\n💡 **Explanation of the optimal solution:**\nTo find the maximum subarray sum in O(N) time and O(1) space, you use **Kadane's Algorithm**. You iterate through the array while maintaining two variables:\n1. \`max_ending_here\` (or \`current_sum\`), which is updated at index \`i\` as \`Math.max(nums[i], current_sum + nums[i])\`.\n2. \`max_so_far\` (or \`global_max\`), which stores the maximum sum found so far.`
      };
    }
  }
  
  if (index === 1) {
    // Linked List Cycle Detection
    const hasFloyd = text.includes('floyd') || text.includes('tortoise') || text.includes('hare') || text.includes('slow') || text.includes('fast') || text.includes('pointer');
    const hasTime = text.includes('o(n)') || text.includes('linear');
    const hasSpace = text.includes('o(1)') || text.includes('constant');
    
    if (hasFloyd && hasTime && hasSpace) {
      return {
        correct: true,
        feedback: "🎯 **Correct!** Spot on! You correctly mentioned **Floyd's Cycle-Finding Algorithm** (the slow and fast pointer method, or Tortoise and Hare approach) with **O(N)** time complexity and **O(1)** space complexity."
      };
    } else {
      let missing = [];
      if (!hasFloyd) missing.push("Floyd's Cycle-Finding Algorithm (or the slow & fast pointer method)");
      if (!hasTime) missing.push("O(N) time complexity");
      if (!hasSpace) missing.push("O(1) auxiliary space complexity");
      
      return {
        correct: false,
        feedback: `❌ **Incorrect/Incomplete:** Your explanation is missing: ${missing.join(', ')}.\n\n💡 **Explanation of the optimal solution:**\nThe most optimal way to detect a cycle is **Floyd's Cycle-Finding Algorithm**:\n- **Approach:** Initialize two pointers, \`slow\` and \`fast\`, at the head of the list. Move \`slow\` by 1 step and \`fast\` by 2 steps. If they meet at any node, a cycle exists. If \`fast\` reaches \`null\`, no cycle exists.\n- **Complexities:** Time is **O(N)** (we traverse the list at most a few times) and Space is **O(1)** (no extra structures are allocated).`
      };
    }
  }
  
  if (index === 2) {
    // Two Sum Problem
    const hasMap = text.includes('map') || text.includes('hash') || text.includes('dict') || text.includes('object');
    const hasComplement = text.includes('complement') || text.includes('diff') || text.includes('target -') || text.includes('subtract');
    
    if (hasMap && (hasComplement || text.includes('o(n)'))) {
      return {
        correct: true,
        feedback: "🎯 **Correct!** Well explained! Using a **Hash Map** allows you to store elements and their indices as you traverse, checking for the complement (\`target - nums[i]\`) in **O(N)** time and **O(N)** space."
      };
    } else {
      let missing = [];
      if (!hasMap) missing.push("using a **Hash Map / Hash Table**");
      if (!hasComplement) missing.push("checking for the **complement** (difference between target and current number)");
      
      return {
        correct: false,
        feedback: `❌ **Incorrect/Incomplete:** Your explanation is missing: ${missing.join(', ')}.\n\n💡 **Explanation of the optimal solution:**\nTo solve Two Sum in **O(N)** time:\n1. Initialize an empty **Hash Map** (to store value-to-index mappings).\n2. Iterate through the array. For each number \`nums[i]\`, calculate its complement: \`diff = target - nums[i]\`.\n3. If \`diff\` is already in the map, return the indices: \`[map.get(diff), i]\`.\n4. Otherwise, put \`nums[i]\` and its index \`i\` into the map.`
      };
    }
  }
  
  if (index === 3) {
    // Valid Parentheses
    const hasStack = text.includes('stack') || text.includes('lifo') || text.includes('last in');
    const hasPushPop = text.includes('push') || text.includes('pop') || text.includes('match') || text.includes('top');
    
    if (hasStack && (hasPushPop || text.includes('brackets'))) {
      return {
        correct: true,
        feedback: "🎯 **Correct!** Absolutely! A **Stack** is perfect here because of its **Last-In, First-Out (LIFO)** property, allowing you to match the most recent opening bracket with the current closing bracket."
      };
    } else {
      let missing = [];
      if (!hasStack) missing.push("identifying the **Stack** data structure");
      if (!hasPushPop) missing.push("describing the pushing/popping matching logic");
      
      return {
        correct: false,
        feedback: `❌ **Incorrect/Incomplete:** Your explanation is missing: ${missing.join(', ')}.\n\n💡 **Explanation of the optimal solution:**\nA **Stack** is ideal for matching brackets because nested structures close from the inside out (LIFO):\n- **Logic:** Traverse the string. When you see an opening bracket \`(\`, \`{\`, or \`[\`, **push** it onto the stack. When you see a closing bracket, check if the stack is non-empty and if the top of the stack matches. If yes, **pop** it; if no (or if stack is empty), it is invalid. At the end, the stack must be empty.`
      };
    }
  }
  
  if (index === 4) {
    // Binary Tree Inorder Traversal
    const hasLeft = text.includes('left');
    const hasRoot = text.includes('root') || text.includes('parent') || text.includes('node') || text.includes('middle');
    const hasRight = text.includes('right');
    
    const leftIndex = text.indexOf('left');
    const rootIndex = text.indexOf('root') !== -1 ? text.indexOf('root') : (text.indexOf('node') !== -1 ? text.indexOf('node') : text.indexOf('parent'));
    const rightIndex = text.indexOf('right');
    
    const correctSequence = hasLeft && hasRoot && hasRight && (leftIndex < rootIndex) && (rootIndex < rightIndex);
    
    if (correctSequence) {
      return {
        correct: true,
        feedback: "🎯 **Correct!** Perfect! Inorder traversal follows the sequence **Left Subtree -> Root Node -> Right Subtree**. For a Binary Search Tree (BST), this visits the nodes in sorted ascending order."
      };
    } else {
      return {
        correct: false,
        feedback: `❌ **Incorrect/Incomplete:** Your explanation of the traversal order is incorrect or incomplete.\n\n💡 **Explanation of the optimal solution:**\nInorder traversal follows a strict recursive sequence:\n1. Visit the **Left Subtree** first.\n2. Visit the **Root / Parent Node**.\n3. Visit the **Right Subtree**.\n\n*Shortcut memory trick:* **L-N-R** (Left, Node, Right).`
      };
    }
  }

  if (index === 5) {
    // Binary Search
    const hasSorted = text.includes('sort');
    const hasComplexity = text.includes('log') || text.includes('o(log');
    const hasDivide = text.includes('divide') || text.includes('half') || text.includes('mid');
    
    if (hasSorted && (hasComplexity || hasDivide)) {
      return {
        correct: true,
        feedback: "🎯 **Correct!** Great job. Binary Search requires the array to be **sorted**. It divides the search space in half at each step, resulting in **O(log N)** time complexity."
      };
    } else {
      let missing = [];
      if (!hasSorted) missing.push("mentioning that the array must be **sorted**");
      if (!hasComplexity) missing.push("specifying the **O(log N)** complexity");
      if (!hasDivide) missing.push("explaining the divide-and-conquer search space division");
      
      return {
        correct: false,
        feedback: `❌ **Incorrect/Incomplete:** Your explanation is missing: ${missing.join(', ')}.\n\n💡 **Explanation of the optimal solution:**\nBinary Search is a highly efficient searching algorithm:\n- **Prerequisite:** The input array must be **sorted**.\n- **Mechanism:** Maintain \`left\` and \`right\` pointers, find the middle element, compare it to the target, and discard half of the search space.\n- **Complexity:** Time complexity is **O(log N)**, space complexity is **O(1)**.`
      };
    }
  }

  if (index === 6) {
    // Merge Sort
    const hasDivide = text.includes('divide') || text.includes('split') || text.includes('hal');
    const hasMerge = text.includes('merge') || text.includes('combine');
    const hasComplexity = text.includes('n log n') || text.includes('nlogn') || text.includes('o(n log');
    
    if ((hasDivide || hasMerge) && hasComplexity) {
      return {
        correct: true,
        feedback: "🎯 **Correct!** Excellent. Merge Sort splits the array recursively and then merges the sorted halves, yielding **O(N log N)** time complexity in all cases."
      };
    } else {
      let missing = [];
      if (!hasDivide && !hasMerge) missing.push("describing the divide/split or merge phases");
      if (!hasComplexity) missing.push("specifying the **O(N log N)** complexity");
      
      return {
        correct: false,
        feedback: `❌ **Incorrect/Incomplete:** Your explanation is missing: ${missing.join(', ')}.\n\n💡 **Explanation of the optimal solution:**\nMerge Sort is a stable sorting algorithm:\n- **Approach:** **Divide** the array into two halves, **Conquer** by sorting the halves recursively, and **Combine** by merging the sorted halves.\n- **Complexity:** Time complexity is **O(N log N)** (worst, average, and best cases). Space complexity is **O(N)** for the auxiliary arrays during merging.`
      };
    }
  }

  if (index === 7) {
    // Reverse a Linked List
    const hasPrev = text.includes('prev');
    const hasCurr = text.includes('curr') || text.includes('current');
    const hasNext = text.includes('next') || text.includes('temp');
    
    if (hasPrev && hasCurr && hasNext) {
      return {
        correct: true,
        feedback: "🎯 **Correct!** Perfect. To reverse a linked list iteratively, you need **three pointers**: \`prev\` (initially null), \`curr\` (initially head), and \`next\` (to store the temporary reference to the rest of the list)."
      };
    } else {
      let missing = [];
      if (!hasPrev) missing.push("\`prev\` pointer");
      if (!hasCurr) missing.push("\`curr\` (current) pointer");
      if (!hasNext) missing.push("\`next\` (or temporary) pointer");
      
      return {
        correct: false,
        feedback: `❌ **Incorrect/Incomplete:** Your explanation is missing some critical pointers: ${missing.join(', ')}.\n\n💡 **Explanation of the optimal solution:**\nTo reverse a linked list iteratively in **O(N)** time and **O(1)** space, use three pointers:\n1. \`prev\` = null\n2. \`curr\` = head\n3. Loop while \`curr !== null\`:\n   - Store next node: \`next = curr.next\`\n   - Reverse link: \`curr.next = prev\`\n   - Move pointers forward: \`prev = curr\`, \`curr = next\``
      };
    }
  }

  if (index === 8) {
    // Kth Largest Element
    const hasHeap = text.includes('heap') || text.includes('priority') || text.includes('queue');
    const hasMinHeap = text.includes('min');
    
    if (hasHeap) {
      return {
        correct: true,
        feedback: `🎯 **Correct!** Spot on. A ${hasMinHeap ? '**Min-Heap**' : '**Min-Heap / Priority Queue**'} of size K allows you to track the largest elements in **O(N log K)** time.`
      };
    } else {
      return {
        correct: false,
        feedback: `❌ **Incorrect/Incomplete:** You did not identify the correct data structure.\n\n💡 **Explanation of the optimal solution:**\nThe optimal data structure is a **Min-Heap** (or Priority Queue) of size K:\n- **Mechanism:** Insert elements into a Min-Heap. If the size of the heap exceeds K, pop the smallest element (which will be at the root). After parsing the entire array, the root of the heap will be the Kth largest element.\n- **Complexity:** Time complexity is **O(N log K)**, space complexity is **O(K)**.`
      };
    }
  }

  if (index === 9) {
    // Graph Representation
    const hasList = text.includes('list');
    const hasMatrix = text.includes('matrix');
    const hasSparse = text.includes('sparse') || text.includes('efficient') || text.includes('less space');
    
    if (hasList && (hasSparse || text.includes('v') || text.includes('e'))) {
      return {
        correct: true,
        feedback: "🎯 **Correct!** Excellent. An **Adjacency List** is much more space-efficient than an Adjacency Matrix for sparse graphs, requiring **O(V + E)** space instead of **O(V^2)**."
      };
    } else {
      let missing = [];
      if (!hasList) missing.push("identifying the **Adjacency List** representation");
      if (!hasSparse) missing.push("comparing their space complexities (O(V+E) vs O(V^2))");
      
      return {
        correct: false,
        feedback: `❌ **Incorrect/Incomplete:** Your comparison is missing details: ${missing.join(', ')}.\n\n💡 **Explanation of the optimal solution:**\nFor a **sparse graph** (where the number of edges E is much smaller than V^2):\n- **Adjacency List:** Requires **O(V + E)** space, storing only active edges. This is highly efficient.\n- **Adjacency Matrix:** Requires a 2D array of size V x V, taking **O(V^2)** space, which wastes memory on zeros (non-existent edges).`
      };
    }
  }
  
  return {
    correct: false,
    feedback: "Analyzing your answer..."
  };
}

export default function ChatWindow() {
  const [messages, setMessages] = useState([WELCOME])
  const [quizIndex, setQuizIndex] = useState(-1)
  const [correctCount, setCorrectCount] = useState(0)
  const [isTyping, setIsTyping] = useState(false)
  const scrollRef = useRef(null)

  // Auto-scroll to latest message within the container (prevents window jumping)
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      })
    }
  }, [messages, isTyping])

  const handleSend = async (text) => {
    const userMsg = {
      id: Date.now(),
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    }
    setMessages(prev => [...prev, userMsg])
    setIsTyping(true)

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY
    let botReplyText = ''
    let evaluationResult = null

    const key = text.toLowerCase().replace(/[?.]/g, '').trim()

    // Exit quiz if other quick commands are triggered
    const exitPrompts = ['what should i study today', 'review my weak areas', 'mock interview tips']
    if (exitPrompts.includes(key)) {
      setQuizIndex(-1)
      botReplyText = getBotReply(text)
    } else if (key === 'quiz me on dsa') {
      setQuizIndex(0)
      setCorrectCount(0)
      const firstQ = DSA_QUIZ_QUESTIONS[0]
      botReplyText = `✍️ **DSA Quiz: Question 1/10**\n\n**${firstQ.title}**\n\n${firstQ.question}`
    } else if (quizIndex >= 0 && quizIndex < DSA_QUIZ_QUESTIONS.length) {
      evaluationResult = evaluateQuizAnswer(quizIndex, text)
      botReplyText = evaluationResult.feedback

      let nextCorrectCount = correctCount
      if (evaluationResult.correct) {
        nextCorrectCount += 1
        setCorrectCount(prev => prev + 1)
      }

      const nextIndex = quizIndex + 1
      if (nextIndex < DSA_QUIZ_QUESTIONS.length) {
        setQuizIndex(nextIndex)
        const nextQ = DSA_QUIZ_QUESTIONS[nextIndex]
        botReplyText += `\n\n───\n\n✍️ **DSA Quiz: Question ${nextIndex + 1}/10**\n\n**${nextQ.title}**\n\n${nextQ.question}`
      } else {
        setQuizIndex(-1)
        const finalScore = nextCorrectCount
        const totalQ = DSA_QUIZ_QUESTIONS.length
        const pct = Math.round((finalScore / totalQ) * 100)

        // Save score in localStorage
        localStorage.setItem('placement_quiz_score', JSON.stringify({ score: finalScore, total: totalQ, percentage: pct }))

        // Custom window event to notify Dashboard if it's mounted
        window.dispatchEvent(new Event('quiz_updated'))

        let scoreFeedback = ''
        if (pct >= 80) {
          scoreFeedback = `🏆 **Superb Performance!** You have an excellent grasp of core DSA concepts. You are well on your way to acing the technical interviews.`
        } else if (pct >= 50) {
          scoreFeedback = `📈 **Good Effort!** You understand the basics, but there are a few gaps in space/time complexity and data structure details. Review the explanations above to strengthen your concepts.`
        } else {
          scoreFeedback = `📚 **Needs Improvement:** We recommend reviewing the foundational data structures and standard algorithms. Focus on understanding pointers, complexity analysis, and heap/stack mechanics.`
        }

        botReplyText += `\n\n───\n\n📊 **DSA Quiz Complete!**\n\n🏆 **Your Score: ${finalScore} / ${totalQ} (${pct}%)**\n\n${scoreFeedback}\n\nYour score has been saved and is now logged in your Dashboard metrics. Feel free to ask more questions or start another quiz whenever you're ready!`
      }
    } else if (apiKey) {
      try {
        const savedAssessment = localStorage.getItem('placement_assessment')
        const savedPlan = localStorage.getItem('placement_weekly_plan')
        const assessment = savedAssessment ? JSON.parse(savedAssessment) : null
        const weeklyPlan = savedPlan ? JSON.parse(savedPlan) : null

        const systemPrompt = `You are the Placement Prep AI Coach, a highly encouraging, technically precise, and helpful AI placement coach.
Student Profile:
${JSON.stringify(assessment, null, 2)}

Current Weekly Plan & Tasks:
${JSON.stringify(weeklyPlan, null, 2)}

Your core requirements:
1. Assess the student correctly based on their profile, skills, and answers.
2. Generate different, highly tailored plans/suggestions for different students based on their profile.
3. Provide specific, actionable tasks (not generic advice), recommending specific topics and free learning resources (provide clickable markdown links to high-quality free sites like MDN Web Docs, LeetCode, GeeksforGeeks, IndiaBIX, freeCodeCamp, etc.).
4. Track their progress. If the student reports completing a task (e.g., "I finished HTML & CSS Revision" or "marked t1 as done"), congratulate them and suggest the next specific task.
5. Update their study plan based on their progress. If they mention completing a task, you MUST append a command at the very end of your response in the format: [COMPLETE_TASK: taskId] (e.g., [COMPLETE_TASK: t1]). You can output multiple tags if they finished multiple.
6. Answer technical questions clearly with step-by-step explanations, code examples, and complexity analysis.
7. Support their target company prep with specific interview structures, questions, and timelines.
8. Maintain a friendly and supportive tone. Keep responses clear and concise. Always format your responses in clean Markdown.`

        // Map messages history to Gemini format (role: user/model), ensuring we start with a user message
        const historyContents = []
        let foundUser = false
        for (const msg of messages) {
          if (msg.role === 'user') {
            foundUser = true
          }
          if (foundUser) {
            historyContents.push({
              role: msg.role === 'user' ? 'user' : 'model',
              parts: [{ text: msg.text }]
            })
          }
        }

        // Append the new user message
        historyContents.push({
          role: 'user',
          parts: [{ text }]
        })

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: systemPrompt }]
              },
              contents: historyContents
            })
          }
        )

        if (!response.ok) {
          throw new Error(`Gemini API returned status ${response.status}`)
        }

        const data = await response.json()
        const textResult = data.candidates?.[0]?.content?.parts?.[0]?.text
        if (textResult) {
          botReplyText = textResult
        } else {
          throw new Error('Invalid Gemini API response structure')
        }
      } catch (e) {
        console.error('Gemini API call failed, falling back to mock reply', e)
        botReplyText = getBotReply(text)
      }
    } else {
      // Simulate network delay
      await new Promise(r => setTimeout(r, 800 + Math.random() * 700))
      botReplyText = getBotReply(text)
    }

    // Process [COMPLETE_TASK: taskId] tags in botReplyText
    const completeRegex = /\[COMPLETE_TASK:\s*(\w+)\]/g
    let match
    const completedTaskIds = []
    while ((match = completeRegex.exec(botReplyText)) !== null) {
      completedTaskIds.push(match[1])
    }

    if (completedTaskIds.length > 0) {
      botReplyText = botReplyText.replace(/\[COMPLETE_TASK:\s*\w+\]/g, '').trim()

      const savedPlan = localStorage.getItem('placement_weekly_plan')
      if (savedPlan) {
        try {
          const plan = JSON.parse(savedPlan)
          const updated = plan.map(w => {
            const updatedTasks = w.tasks.map(t => {
              if (completedTaskIds.includes(t.id)) {
                return { ...t, done: true }
              }
              return t
            })

            const doneCount = updatedTasks.filter(t => t.done).length
            let status = w.status
            if (doneCount === updatedTasks.length) {
              status = 'completed'
            } else if (doneCount > 0) {
              status = 'active'
            }

            return { ...w, tasks: updatedTasks, status }
          })

          localStorage.setItem('placement_weekly_plan', JSON.stringify(updated))
          window.dispatchEvent(new Event('weekly_plan_updated'))
        } catch (e) {
          console.error('Failed to update plan from AI instruction', e)
        }
      }
    }

    const botMsg = {
      id: Date.now() + 1,
      role: 'bot',
      text: botReplyText,
      timestamp: new Date().toISOString(),
    }
    setIsTyping(false)
    setMessages(prev => [...prev, botMsg])
  }

  const clearChat = () => {
    setMessages([WELCOME])
    setQuizIndex(-1)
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
