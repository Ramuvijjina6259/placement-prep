const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const Plan = require('../models/plan.model');
const Progress = require('../models/progress.model');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'dev_secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const generatePersonalizedPlan = (name, targetCompany, skills, weakAreas, studyHours, duration) => {
  const studyHoursNum = parseInt(studyHours) || 2;
  const planDuration = String(duration);
  
  let numWeeks = 8;
  if (planDuration === '1') numWeeks = 4;
  else if (planDuration === '3') numWeeks = 8;
  else if (planDuration === '4') numWeeks = 12;
  else if (planDuration === '6') numWeeks = 16;

  // 1. Identify which topics the student needs to focus on based on their assessment
  const focusAreas = [];

  // Categorize by weak areas first (high priority)
  if (weakAreas.includes('Coding') || weakAreas.includes('Problem Solving')) {
    focusAreas.push({
      id: 'dsa',
      theme: 'DSA & Algorithmic Practice',
      tasks: [
        { id: 'dsa-1', text: `Practice Array & String tags on LeetCode (${studyHoursNum}h/day)`, done: false, link: 'https://leetcode.com/tag/array/' },
        { id: 'dsa-2', text: `Understand Linked Lists and cycle detection algorithms`, done: false, link: 'https://www.geeksforgeeks.org/linked-list-data-structure/' },
        { id: 'dsa-3', text: `Master Recursion & Backtracking foundations`, done: false, link: 'https://www.geeksforgeeks.org/recursion/' },
        { id: 'dsa-4', text: `Solve Binary Tree BFS/DFS traversal problems`, done: false, link: 'https://leetcode.com/tag/tree/' }
      ]
    });
  }

  if (weakAreas.includes('Aptitude') || weakAreas.includes('Logical Reasoning') || weakAreas.includes('Verbal')) {
    focusAreas.push({
      id: 'aptitude',
      theme: 'Aptitude & Logical Reasoning',
      tasks: [
        { id: 'apt-1', text: `IndiaBix: Complete chapters on Percentages and Profit & Loss`, done: false, link: 'https://www.indiabix.com/quantitative-aptitude/percentage/' },
        { id: 'apt-2', text: `Practice Time & Work and Speed-Time-Distance problems`, done: false, link: 'https://www.indiabix.com/quantitative-aptitude/time-and-work/' },
        { id: 'apt-3', text: `Practice logical reasoning: Seating Arrangements and Syllogisms`, done: false, link: 'https://www.indiabix.com/logical-reasoning/seating-arrangement/' },
        { id: 'apt-4', text: `Take a timed Mock Aptitude Test on IndiaBix (aim for 80%+)`, done: false, link: 'https://www.indiabix.com/online-test/aptitude-test/' }
      ]
    });
  }

  if (weakAreas.includes('Core CS')) {
    focusAreas.push({
      id: 'core-cs',
      theme: 'Core CS Subjects Revision',
      tasks: [
        { id: 'core-1', text: `DBMS: Practice SQL Joins, Aggregates, and Subqueries`, done: false, link: 'https://leetcode.com/studyplan/top-sql-50/' },
        { id: 'core-2', text: `DBMS: Revise Normalization Rules (1NF, 2NF, 3NF, BCNF)`, done: false, link: 'https://www.geeksforgeeks.org/dbms-normalization/' },
        { id: 'core-3', text: `OS: Learn Process Scheduling and Deadlock handling`, done: false, link: 'https://www.geeksforgeeks.org/cpu-scheduling-in-operating-systems/' },
        { id: 'core-4', text: `Computer Networks: Revise OSI layers and TCP/UDP handshakes`, done: false, link: 'https://www.geeksforgeeks.org/computer-network-tutorials/' }
      ]
    });
  }

  if (weakAreas.includes('Communication')) {
    focusAreas.push({
      id: 'comm',
      theme: 'Interview Prep & Communication',
      tasks: [
        { id: 'comm-1', text: `ATS Resume Review: Build a clean resume layout`, done: false, link: 'https://novoresume.com/' },
        { id: 'comm-2', text: `Structure behavioral interview answers using the STAR method`, done: false, link: 'https://www.themuse.com/advice/how-to-use-the-star-method-to-answer-any-behavioral-interview-question' },
        { id: 'comm-3', text: `Practice Group Discussion strategies and GD topic briefs`, done: false, link: 'https://www.mbacrystalball.com/blog/group-discussion/' },
        { id: 'comm-4', text: `Conduct 2 HR mock interview rounds with a peer`, done: false, link: 'https://www.pramp.com/' }
      ]
    });
  }

  // Next, add topics by skills if we need more content
  const hasSkill = (s) => skills.includes(s);

  if ((hasSkill('React') || hasSkill('Node.js') || hasSkill('Python') || hasSkill('Java')) && !focusAreas.find(f => f.id === 'dev')) {
    focusAreas.push({
      id: 'dev',
      theme: 'Software Development & Projects',
      tasks: [
        { id: 'dev-1', text: `Build a clean UI component layout using your preferred framework`, done: false, link: 'https://github.com/' },
        { id: 'dev-2', text: `Implement RESTful backend API routes and test them`, done: false, link: 'https://github.com/' },
        { id: 'dev-3', text: `Set up Git version control and optimize your GitHub profile README`, done: false, link: 'https://github.com/' },
        { id: 'dev-4', text: `Deploy your project live on Vercel/Render`, done: false, link: 'https://vercel.com/' }
      ]
    });
  }

  if (hasSkill('System Design') && !focusAreas.find(f => f.id === 'sys-design')) {
    focusAreas.push({
      id: 'sys-design',
      theme: 'System Design Foundations',
      tasks: [
        { id: 'sys-1', text: `Learn System Design basics: Scalability, Latency, and CDNs`, done: false, link: 'https://github.com/donnemartin/system-design-primer' },
        { id: 'sys-2', text: `Understand Caching architectures (Redis) and load balancers`, done: false, link: 'https://github.com/donnemartin/system-design-primer' },
        { id: 'sys-3', text: `Study database sharding and replica sets design`, done: false, link: 'https://github.com/donnemartin/system-design-primer' },
        { id: 'sys-4', text: `Practice a high-level system design diagram (e.g. Url Shortener)`, done: false, link: 'https://github.com/donnemartin/system-design-primer' }
      ]
    });
  }

  // Fallbacks: If no focus areas matched, add default placement topics
  if (focusAreas.length === 0) {
    focusAreas.push({
      id: 'dsa',
      theme: 'DSA & Algorithmic Practice',
      tasks: [
        { id: 'dsa-1', text: `Practice Array & String tags on LeetCode (${studyHoursNum}h/day)`, done: false, link: 'https://leetcode.com/tag/array/' },
        { id: 'dsa-2', text: `Understand Linked Lists and cycle detection algorithms`, done: false, link: 'https://www.geeksforgeeks.org/linked-list-data-structure/' },
        { id: 'dsa-3', text: `Master Recursion & Backtracking foundations`, done: false, link: 'https://www.geeksforgeeks.org/recursion/' },
        { id: 'dsa-4', text: `Solve Binary Tree BFS/DFS traversal problems`, done: false, link: 'https://leetcode.com/tag/tree/' }
      ]
    });
    focusAreas.push({
      id: 'aptitude',
      theme: 'Aptitude & Logical Reasoning',
      tasks: [
        { id: 'apt-1', text: `IndiaBix: Complete chapters on Percentages and Profit & Loss`, done: false, link: 'https://www.indiabix.com/quantitative-aptitude/percentage/' },
        { id: 'apt-2', text: `Practice Time & Work and Speed-Time-Distance problems`, done: false, link: 'https://www.indiabix.com/quantitative-aptitude/time-and-work/' },
        { id: 'apt-3', text: `Practice logical reasoning: Seating Arrangements and Syllogisms`, done: false, link: 'https://www.indiabix.com/logical-reasoning/seating-arrangement/' },
        { id: 'apt-4', text: `Take a timed Mock Aptitude Test on IndiaBix (aim for 80%+)`, done: false, link: 'https://www.indiabix.com/online-test/aptitude-test/' }
      ]
    });
  }

  // 2. Distribute focus areas across numWeeks.
  // The final week is always targetCompany specific.
  const plan = [];

  for (let w = 1; w <= numWeeks; w++) {
    let weekTheme = '';
    let weekTasks = [];

    if (w === numWeeks) {
      weekTheme = `${targetCompany} Specific Prep`;
      weekTasks = [
        { id: `comp-1-${w}`, text: `Research ${targetCompany} typical recruitment stages and rounds`, done: false, link: `https://www.google.com/search?q=${encodeURIComponent(targetCompany + ' interview process rounds geeksforgeeks')}` },
        { id: `comp-2-${w}`, text: `Solve past interview questions of ${targetCompany} on GeeksforGeeks`, done: false, link: `https://www.geeksforgeeks.org/explore?page=1&sortBy=submissions&company%5B%5D=${encodeURIComponent(targetCompany)}` },
        { id: `comp-3-${w}`, text: `Conduct a final simulated mock technical & HR interview`, done: false, link: 'https://www.pramp.com/' }
      ];
    } else {
      const areaIdx = (w - 1) % focusAreas.length;
      const area = focusAreas[areaIdx];
      weekTheme = `Week ${w}: ${area.theme}`;
      
      weekTasks = area.tasks.map(t => ({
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
