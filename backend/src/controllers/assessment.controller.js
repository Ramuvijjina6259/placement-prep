const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const Plan = require('../models/plan.model');
const Progress = require('../models/progress.model');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'dev_secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const generatePersonalizedPlan = (name, targetCompany, skills, weakAreas, studyHours, duration) => {
  const isProduct = ['Google', 'Microsoft', 'Amazon'].includes(targetCompany);
  const studyHoursNum = parseInt(studyHours) || 2;
  const planDuration = String(duration);

  if (planDuration === '1') {
    // 1 Month Crash Plan: 4 weeks
    return [
      {
        week: 1,
        theme: 'Foundations & DSA Basics',
        status: 'active',
        tasks: [
          { id: 't1', text: `Practice Array & String tags on LeetCode (${studyHoursNum}h/day)`, done: false, link: 'https://leetcode.com/tag/array/' },
          { id: 't2', text: `Revise basic Recursion and Time Complexity analysis`, done: false, link: 'https://www.geeksforgeeks.org/analysis-of-algorithms-set-1-asymptotic-analysis/' },
          { id: 't3', text: weakAreas.includes('Aptitude') ? 'IndiaBix: Complete Percentage & Profit/Loss chapters' : 'Practice basic Logical Reasoning on IndiaBix', done: false, link: weakAreas.includes('Aptitude') ? 'https://www.indiabix.com/aptitude/percentage/' : 'https://www.indiabix.com/logical-reasoning/questions-and-answers/' },
          { id: 't4', text: `Create/update GitHub profile and push 1 project repository`, done: false, link: 'https://github.com/' },
        ]
      },
      {
        week: 2,
        theme: 'Core CS & Intermediate DSA',
        status: 'upcoming',
        tasks: [
          { id: 't5', text: isProduct ? 'Solve 10 LeetCode Medium problems on Trees & Linked Lists' : 'Practice basic Linked List operations & basic traversals', done: false, link: isProduct ? 'https://leetcode.com/tag/tree/' : 'https://www.geeksforgeeks.org/linked-list-data-structure/' },
          { id: 't6', text: 'DBMS revision: Normalization concepts (1NF, 2NF, 3NF)', done: false, link: 'https://www.geeksforgeeks.org/dbms-normalization/' },
          { id: 't7', text: 'OS revision: Process Scheduling algorithms and transactions', done: false, link: 'https://www.geeksforgeeks.org/cpu-scheduling-in-operating-systems/' },
          { id: 't8', text: `Practice mock aptitude test on IndiaBix (aim for 80%+)`, done: false, link: 'https://www.indiabix.com/online-test/aptitude-test/' },
        ]
      },
      {
        week: 3,
        theme: 'Advanced Problem Solving & Comm',
        status: 'upcoming',
        tasks: [
          { id: 't9', text: isProduct ? 'Solve 5 Dynamic Programming basics (Coin Change, Knapsack)' : 'Revise basic sorting & search algorithms', done: false, link: isProduct ? 'https://leetcode.com/tag/dynamic-programming/' : 'https://www.geeksforgeeks.org/sorting-algorithms/' },
          { id: 't10', text: 'Practice Group Discussion topics (MBA Crystal Ball)', done: false, link: 'https://www.mbacrystalball.com/blog/group-discussion/' },
          { id: 't11', text: 'Communication: Record yourself answering "Tell me about yourself"', done: false, link: 'https://www.themuse.com/advice/how-to-answer-tell-me-about-yourself-interview-question' },
          { id: 't12', text: 'Technical: Review System Design basics or API structures', done: false, link: 'https://github.com/donnemartin/system-design-primer' },
        ]
      },
      {
        week: 4,
        theme: `${targetCompany} Specific Prep`,
        status: 'upcoming',
        tasks: [
          { id: 't13', text: `Research ${targetCompany} typical interview rounds and process`, done: false, link: `https://www.google.com/search?q=${encodeURIComponent(targetCompany + ' interview process rounds geeksforgeeks')}` },
          { id: 't14', text: `Solve past interview questions of ${targetCompany} on GFG`, done: false, link: `https://www.geeksforgeeks.org/explore?page=1&sortBy=submissions&company%5B%5D=${encodeURIComponent(targetCompany)}` },
          { id: 't15', text: 'Conduct 2 mock technical & HR interviews with a peer', done: false, link: 'https://www.pramp.com/' },
          { id: 't16', text: 'Final resume review and deploy all live projects', done: false, link: 'https://novoresume.com/' },
        ]
      }
    ];
  } else if (planDuration === '6') {
    // 6 Months Plan: 12 weeks
    return [
      {
        week: 1,
        theme: 'Month 1: DSA Foundations (Arrays & Strings)',
        status: 'active',
        tasks: [
          { id: 't1', text: `Practice Array & String tags on LeetCode (${studyHoursNum}h/day)`, done: false, link: 'https://leetcode.com/tag/array/' },
          { id: 't2', text: `Read about Time and Space Complexity analysis`, done: false, link: 'https://www.geeksforgeeks.org/analysis-of-algorithms-set-1-asymptotic-analysis/' },
          { id: 't3', text: `Learn Quant Aptitude: Percentages & Numbers on IndiaBix`, done: false, link: 'https://www.indiabix.com/aptitude/percentage/' },
          { id: 't4', text: `Set up GitHub profile and build a profile readme`, done: false, link: 'https://github.com/' }
        ]
      },
      {
        week: 2,
        theme: 'Month 1: Recursion & Backtracking',
        status: 'upcoming',
        tasks: [
          { id: 't5', text: `Understand base cases, recurrence relations and recursion tree`, done: false, link: 'https://www.geeksforgeeks.org/recursion/' },
          { id: 't6', text: `Solve 5 easy recursion problems on LeetCode`, done: false, link: 'https://leetcode.com/tag/recursion/' },
          { id: 't7', text: `Practice Logical reasoning: Blood relations on IndiaBix`, done: false, link: 'https://www.indiabix.com/logical-reasoning/blood-relations/' },
          { id: 't8', text: `Push a new basic project repository to GitHub`, done: false, link: 'https://github.com/' }
        ]
      },
      {
        week: 3,
        theme: 'Month 2: Linear Data Structures',
        status: 'upcoming',
        tasks: [
          { id: 't9', text: `Linked List: reversal and cycle detection`, done: false, link: 'https://leetcode.com/tag/linked-list/' },
          { id: 't10', text: `Practice Stacks & Queues (Parentheses matching, queue using stack)`, done: false, link: 'https://leetcode.com/tag/stack/' },
          { id: 't11', text: `Aptitude: Profit & Loss chapter questions on IndiaBix`, done: false, link: 'https://www.indiabix.com/aptitude/profit-and-loss/' },
          { id: 't12', text: `Learn how to deploy applications on Vercel/Render`, done: false, link: 'https://vercel.com/' }
        ]
      },
      {
        week: 4,
        theme: 'Month 2: Non-Linear Structures (Trees)',
        status: 'upcoming',
        tasks: [
          { id: 't13', text: `Binary Trees: Inorder, Preorder, Postorder traversals`, done: false, link: 'https://leetcode.com/tag/tree/' },
          { id: 't14', text: `LCA and BST (Binary Search Tree) operations`, done: false, link: 'https://leetcode.com/tag/binary-search-tree/' },
          { id: 't15', text: `Logical reasoning: Seating Arrangements on IndiaBix`, done: false, link: 'https://www.indiabix.com/logical-reasoning/seating-arrangement/' },
          { id: 't16', text: `Start drafting your portfolio website`, done: false, link: 'https://novoresume.com/' }
        ]
      },
      {
        week: 5,
        theme: 'Month 3: DBMS Core & SQL Queries',
        status: 'upcoming',
        tasks: [
          { id: 't17', text: `DBMS: Entity-Relationship diagram, tables and schema design`, done: false, link: 'https://www.geeksforgeeks.org/dbms/' },
          { id: 't18', text: `SQL: Practice Joins, Aggregate Functions, Subqueries`, done: false, link: 'https://leetcode.com/studyplan/top-sql-50/' },
          { id: 't19', text: `Aptitude: Time & Work exercises on IndiaBix`, done: false, link: 'https://www.indiabix.com/aptitude/time-and-work/' },
          { id: 't20', text: `Clean up a project codebase and write a proper README`, done: false, link: 'https://github.com/' }
        ]
      },
      {
        week: 6,
        theme: 'Month 3: DBMS Normalization & OS',
        status: 'upcoming',
        tasks: [
          { id: 't21', text: `DBMS: Normalization concepts (1NF, 2NF, 3NF, BCNF)`, done: false, link: 'https://www.geeksforgeeks.org/dbms-normalization/' },
          { id: 't22', text: `OS: Process scheduling algorithms (FIFO, SJF, Round Robin)`, done: false, link: 'https://www.geeksforgeeks.org/cpu-scheduling-in-operating-systems/' },
          { id: 't23', text: `Logical reasoning: Syllogisms chapters on IndiaBix`, done: false, link: 'https://www.indiabix.com/logical-reasoning/syllogism/' },
          { id: 't24', text: `Design mock UI in Figma for your main placement project`, done: false, link: 'https://novoresume.com/' }
        ]
      },
      {
        week: 7,
        theme: 'Month 4: Graphs & Traversals',
        status: 'upcoming',
        tasks: [
          { id: 't25', text: `Graph: Adjacency list representation, BFS and DFS`, done: false, link: 'https://leetcode.com/tag/graph/' },
          { id: 't26', text: `Cycle detection in directed and undirected graphs`, done: false, link: 'https://www.geeksforgeeks.org/detect-cycle-in-a-graph/' },
          { id: 't27', text: `Aptitude: Time, Speed & Distance on IndiaBix`, done: false, link: 'https://www.indiabix.com/aptitude/time-and-distance/' },
          { id: 't28', text: `Build backend API endpoints for your resume project`, done: false, link: 'https://github.com/' }
        ]
      },
      {
        week: 8,
        theme: 'Month 4: Advanced Graph Algorithms',
        status: 'upcoming',
        tasks: [
          { id: 't29', text: `Dijkstra's shortest path algorithm implementation`, done: false, link: 'https://leetcode.com/tag/shortest-path/' },
          { id: 't30', text: `Topological sorting & Kahn's algorithm`, done: false, link: 'https://www.geeksforgeeks.org/topological-sorting/' },
          { id: 't31', text: `OS: Process synchronization, semaphores and deadlocks`, done: false, link: 'https://www.geeksforgeeks.org/deadlock-in-operating-systems/' },
          { id: 't32', text: `Integrate frontend and backend of your primary project`, done: false, link: 'https://github.com/' }
        ]
      },
      {
        week: 9,
        theme: 'Month 5: Dynamic Programming Basics',
        status: 'upcoming',
        tasks: [
          { id: 't33', text: `DP: Memoization (top-down) vs Tabulation (bottom-up)`, done: false, link: 'https://leetcode.com/tag/dynamic-programming/' },
          { id: 't34', text: `Classic problems: Climbing Stairs, House Robber, Coin Change`, done: false, link: 'https://leetcode.com/tag/dynamic-programming/' },
          { id: 't35', text: `Aptitude: Permutations, Combinations & Probability`, done: false, link: 'https://www.indiabix.com/aptitude/probability/' },
          { id: 't36', text: `Deploy your full-stack project live and test endpoints`, done: false, link: 'https://vercel.com/' }
        ]
      },
      {
        week: 10,
        theme: 'Month 5: System Design & CS Core',
        status: 'upcoming',
        tasks: [
          { id: 't37', text: `System Design: Scalability, Latency, Load Balancers`, done: false, link: 'https://github.com/donnemartin/system-design-primer' },
          { id: 't38', text: `CN: OSI Model layers and TCP vs UDP protocols`, done: false, link: 'https://www.geeksforgeeks.org/computer-network-tutorials/' },
          { id: 't39', text: `Complete full quantitative aptitude mocks on IndiaBix`, done: false, link: 'https://www.indiabix.com/online-test/aptitude-test/' },
          { id: 't40', text: `Optimize project load times and clear console logs`, done: false, link: 'https://github.com/' }
        ]
      },
      {
        week: 11,
        theme: 'Month 6: Group Discussions & HR PI',
        status: 'upcoming',
        tasks: [
          { id: 't41', text: `Practice initiates, conclusions & transitions in GDs`, done: false, link: 'https://www.mbacrystalball.com/blog/group-discussion/' },
          { id: 't42', text: `HR: Polish answers to top 10 HR placement questions`, done: false, link: 'https://www.themuse.com/advice/how-to-answer-tell-me-about-yourself-interview-question' },
          { id: 't43', text: `Construct behavioral answers using the STAR method`, done: false, link: 'https://www.themuse.com/advice/how-to-use-the-star-method-to-answer-any-behavioral-interview-question' },
          { id: 't44', text: `Build a modern, ATS-proof resume on Novoresume`, done: false, link: 'https://novoresume.com/' }
        ]
      },
      {
        week: 12,
        theme: `Month 6: Mock Interviews & ${targetCompany} Prep`,
        status: 'upcoming',
        tasks: [
          { id: 't45', text: `Research ${targetCompany} typical placement interview structure`, done: false, link: `https://www.google.com/search?q=${encodeURIComponent(targetCompany + ' interview process rounds geeksforgeeks')}` },
          { id: 't46', text: `Solve past company-specific interview archives on GFG`, done: false, link: `https://www.geeksforgeeks.org/explore?page=1&sortBy=submissions&company%5B%5D=${encodeURIComponent(targetCompany)}` },
          { id: 't47', text: `Complete 2 mock technical coding interviews on Pramp`, done: false, link: 'https://www.pramp.com/' },
          { id: 't48', text: `Final resume review and deploy live portfolio demo link`, done: false, link: 'https://novoresume.com/' }
        ]
      }
    ];
  } else {
    // Default or 3 Months Plan: 8 weeks
    return [
      {
        week: 1,
        theme: 'Week 1: Arrays & Strings Foundation',
        status: 'active',
        tasks: [
          { id: 't1', text: `LeetCode Arrays: Easy/Medium tags (${studyHoursNum}h/day)`, done: false, link: 'https://leetcode.com/tag/array/' },
          { id: 't2', text: `Revise basic Recursion and Time Complexity analysis`, done: false, link: 'https://www.geeksforgeeks.org/analysis-of-algorithms-set-1-asymptotic-analysis/' },
          { id: 't3', text: weakAreas.includes('Aptitude') ? 'IndiaBix: Complete Percentage & Profit/Loss chapters' : 'Practice basic Logical Reasoning on IndiaBix', done: false, link: weakAreas.includes('Aptitude') ? 'https://www.indiabix.com/aptitude/percentage/' : 'https://www.indiabix.com/logical-reasoning/questions-and-answers/' },
          { id: 't4', text: `Set up GitHub profile and push 1 project repository`, done: false, link: 'https://github.com/' }
        ]
      },
      {
        week: 2,
        theme: 'Week 2: Recursion & Linked Lists',
        status: 'upcoming',
        tasks: [
          { id: 't5', text: isProduct ? 'Solve 10 LeetCode Medium problems on Linked Lists' : 'Practice basic Linked List operations & basic traversals', done: false, link: isProduct ? 'https://leetcode.com/tag/linked-list/' : 'https://www.geeksforgeeks.org/linked-list-data-structure/' },
          { id: 't6', text: `Implement sorting algorithms (Merge, Quick) from memory`, done: false, link: 'https://www.geeksforgeeks.org/sorting-algorithms/' },
          { id: 't7', text: `Aptitude: Profit & Loss chapter on IndiaBix`, done: false, link: 'https://www.indiabix.com/aptitude/profit-and-loss/' },
          { id: 't8', text: `Create landing page project and push code`, done: false, link: 'https://github.com/' }
        ]
      },
      {
        week: 3,
        theme: 'Week 3: Stacks, Queues & Core DBMS',
        status: 'upcoming',
        tasks: [
          { id: 't9', text: `Practice Stack & Queue problems on LeetCode`, done: false, link: 'https://leetcode.com/tag/stack/' },
          { id: 't10', text: `DBMS: SQL Join queries and nested query practice`, done: false, link: 'https://leetcode.com/studyplan/top-sql-50/' },
          { id: 't11', text: `Aptitude: Time & Work chapter on IndiaBix`, done: false, link: 'https://www.indiabix.com/aptitude/time-and-work/' },
          { id: 't12', text: `Learn API integration basics and fetch third party APIs`, done: false, link: 'https://github.com/donnemartin/system-design-primer' }
        ]
      },
      {
        week: 4,
        theme: 'Week 4: Trees & Basic Graphs',
        status: 'upcoming',
        tasks: [
          { id: 't13', text: `Binary Tree traversals (preorder, inorder, level-order)`, done: false, link: 'https://leetcode.com/tag/tree/' },
          { id: 't14', text: `OS: CPU Process scheduling algorithms (SJF, RR, Priority)`, done: false, link: 'https://www.geeksforgeeks.org/cpu-scheduling-in-operating-systems/' },
          { id: 't15', text: `Logical reasoning: Seating arrangements on IndiaBix`, done: false, link: 'https://www.indiabix.com/logical-reasoning/seating-arrangement/' },
          { id: 't16', text: `Deploy intermediate project to Vercel/Render`, done: false, link: 'https://vercel.com/' }
        ]
      },
      {
        week: 5,
        theme: 'Week 5: Advanced Graphs & OS Core',
        status: 'upcoming',
        tasks: [
          { id: 't17', text: `Graph traversals (BFS, DFS) on LeetCode`, done: false, link: 'https://leetcode.com/tag/graph/' },
          { id: 't18', text: `OS: Deadlocks detection and Semaphore operations`, done: false, link: 'https://www.geeksforgeeks.org/deadlock-in-operating-systems/' },
          { id: 't19', text: `Aptitude: Speed, Time & Distance chapters`, done: false, link: 'https://www.indiabix.com/aptitude/time-and-distance/' },
          { id: 't20', text: `Create draft resume using modern layout`, done: false, link: 'https://novoresume.com/' }
        ]
      },
      {
        week: 6,
        theme: 'Week 6: Dynamic Programming Basics',
        status: 'upcoming',
        tasks: [
          { id: 't21', text: isProduct ? 'Solve 5 DP basics (Coin Change, Climbing Stairs)' : 'Revise search/sort code without reference', done: false, link: isProduct ? 'https://leetcode.com/tag/dynamic-programming/' : 'https://www.geeksforgeeks.org/sorting-algorithms/' },
          { id: 't22', text: `Computer Networks: OSI Model & TCP/IP layers`, done: false, link: 'https://www.geeksforgeeks.org/computer-network-tutorials/' },
          { id: 't23', text: `Logical reasoning: Syllogisms & logical test mocks`, done: false, link: 'https://www.indiabix.com/logical-reasoning/syllogism/' },
          { id: 't24', text: `Clean up project backend code and documentation`, done: false, link: 'https://github.com/' }
        ]
      },
      {
        week: 7,
        theme: 'Week 7: System Design & Mock GDs',
        status: 'upcoming',
        tasks: [
          { id: 't25', text: `Learn System Design basics (API scalability, caching)`, done: false, link: 'https://github.com/donnemartin/system-design-primer' },
          { id: 't26', text: `Practice Group Discussion tips and read top GD topics`, done: false, link: 'https://www.mbacrystalball.com/blog/group-discussion/' },
          { id: 't27', text: `Complete full quant aptitude mock tests`, done: false, link: 'https://www.indiabix.com/online-test/aptitude-test/' },
          { id: 't28', text: `Record behavioral answers using the STAR method`, done: false, link: 'https://www.themuse.com/advice/how-to-use-the-star-method-to-answer-any-behavioral-interview-question' }
        ]
      },
      {
        week: 8,
        theme: `Week 8: ${targetCompany} Prep & Mock Interviews`,
        status: 'upcoming',
        tasks: [
          { id: 't29', text: `Research ${targetCompany} typical interview structure`, done: false, link: `https://www.google.com/search?q=${encodeURIComponent(targetCompany + ' interview process rounds geeksforgeeks')}` },
          { id: 't30', text: `Solve past company-specific interview questions on GFG`, done: false, link: `https://www.geeksforgeeks.org/explore?page=1&sortBy=submissions&company%5B%5D=${encodeURIComponent(targetCompany)}` },
          { id: 't31', text: `Complete 2 mock technical coding interviews on Pramp`, done: false, link: 'https://www.pramp.com/' },
          { id: 't32', text: `Final ATS-friendly resume review and deploy all live projects`, done: false, link: 'https://novoresume.com/' }
        ]
      }
    ];
  }
};

exports.submitAssessment = async (req, res, next) => {
  try {
    const { name, branch, year, targetCompany, skills, weakAreas, studyHours, duration } = req.body;

    if (!name || !branch || !year || !targetCompany) {
      return res.status(400).json({ success: false, message: 'Missing required assessment fields.' });
    }

    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not authenticated' });
    }

    const token = signToken(user._id);

    // Create or overwrite plan
    const weeks = generatePersonalizedPlan(name, targetCompany, skills || [], weakAreas || [], studyHours, duration || '3');
    let plan = await Plan.findOne({ userId: user._id });
    if (plan) {
      plan.weeks = weeks;
      plan.targetCompany = targetCompany;
      plan.skills = skills || [];
      plan.weakAreas = weakAreas || [];
      plan.studyHours = studyHours;
      plan.duration = duration || '3';
      await plan.save();
    } else {
      plan = await Plan.create({
        userId: user._id,
        weeks,
        targetCompany,
        skills: skills || [],
        weakAreas: weakAreas || [],
        studyHours,
        duration: duration || '3',
      });
    }

    // Create or update progress model
    let progress = await Progress.findOne({ userId: user._id });
    if (!progress) {
      progress = await Progress.create({ userId: user._id });
    }

    res.status(200).json({
      success: true,
      token,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        plan: plan.weeks,
      },
    });
  } catch (err) {
    next(err);
  }
};
