const Progress = require('../models/progress.model');
const Plan = require('../models/plan.model');

exports.getProgress = async (req, res, next) => {
  try {
    const userId = req.user.id;
    let progress = await Progress.findOne({ userId });
    if (!progress) progress = await Progress.create({ userId });

    res.json({ success: true, data: progress });
  } catch (err) {
    next(err);
  }
};

exports.getProgressByStudentId = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    
    // Get the plan to compute task stats
    const plan = await Plan.findOne({ userId: studentId });
    let total = 0;
    let completed = 0;
    let pending = 0;
    let pct = 0;
    
    if (plan) {
      plan.weeks.forEach(w => {
        w.tasks.forEach(t => {
          total++;
          if (t.done) completed++;
          else pending++;
        });
      });
      pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    } else {
      total = 16;
      completed = 0;
      pending = 16;
      pct = 0;
    }

    // Get progress doc for streak and activity
    let progress = await Progress.findOne({ userId: studentId });
    if (!progress) progress = await Progress.create({ userId: studentId });

    // Helper to compute topic progress based on plan completions
    const getTopicProgress = (topicName) => {
      if (!plan) return 0;
      let topicTasks = [];
      if (topicName.includes('DSA') || topicName.includes('Structures')) {
        topicTasks = [
          plan.weeks[0]?.tasks[0], 
          plan.weeks[0]?.tasks[1], 
          plan.weeks[1]?.tasks[0], 
          plan.weeks[2]?.tasks[0]
        ];
      } else if (topicName.includes('DBMS')) {
        topicTasks = [plan.weeks[1]?.tasks[1]];
      } else if (topicName.includes('Systems')) {
        topicTasks = [plan.weeks[1]?.tasks[2]];
      } else if (topicName.includes('Aptitude')) {
        topicTasks = [plan.weeks[0]?.tasks[2], plan.weeks[1]?.tasks[3]];
      } else if (topicName.includes('Design')) {
        topicTasks = [plan.weeks[2]?.tasks[3]];
      } else {
        topicTasks = [plan.weeks[2]?.tasks[1], plan.weeks[2]?.tasks[2]];
      }
      
      const validTasks = topicTasks.filter(Boolean);
      if (validTasks.length === 0) return 0;
      const doneCount = validTasks.filter(t => t.done).length;
      return Math.round((doneCount / validTasks.length) * 100);
    };

    const topics = [
      { name: 'Data Structures & Algorithms', progress: getTopicProgress('DSA'), color: 'brand' },
      { name: 'Database Management (DBMS)', progress: getTopicProgress('DBMS'), color: 'purple' },
      { name: 'Operating Systems', progress: getTopicProgress('Systems'), color: 'yellow' },
      { name: 'Aptitude & Reasoning', progress: getTopicProgress('Aptitude'), color: 'green' },
      { name: 'System Design', progress: getTopicProgress('Design'), color: 'red' },
    ];

    res.json({
      success: true,
      data: {
        stats: { total, completed, pending, pct },
        topics,
        streakDays: progress.streakDays || 0,
        totalMessages: progress.totalMessages || 0,
        quizScores: progress.quizScores || [],
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.addQuizScore = async (req, res, next) => {
  try {
    const { topic, score, maxScore } = req.body;
    const userId = req.user.id;

    let progress = await Progress.findOne({ userId });
    if (!progress) progress = new Progress({ userId });

    progress.quizScores.push({ topic, score, maxScore });

    // Award badges based on score
    const percentage = (score / maxScore) * 100;
    if (percentage === 100 && !progress.badges.find((b) => b.name === 'Perfect Score')) {
      progress.badges.push({ name: 'Perfect Score' });
    }
    if (progress.quizScores.length >= 10 && !progress.badges.find((b) => b.name === 'Quiz Master')) {
      progress.badges.push({ name: 'Quiz Master' });
    }

    await progress.save();
    res.json({ success: true, data: progress });
  } catch (err) {
    next(err);
  }
};

exports.getSummary = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const progress = await Progress.findOne({ userId });
    if (!progress) return res.json({ success: true, data: {} });

    const avgQuizScore =
      progress.quizScores.length > 0
        ? progress.quizScores.reduce((acc, q) => acc + (q.score / q.maxScore) * 100, 0) /
          progress.quizScores.length
        : 0;

    res.json({
      success: true,
      data: {
        totalMessages: progress.totalMessages,
        totalSessions: progress.totalSessions,
        streakDays: progress.streakDays,
        topicsCount: progress.topicsExplored.length,
        badgesEarned: progress.badges.length,
        avgQuizScore: Math.round(avgQuizScore),
        weeklyActivity: progress.weeklyActivity.slice(-8),
      },
    });
  } catch (err) {
    next(err);
  }
};
