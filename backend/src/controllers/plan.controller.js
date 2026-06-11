const Plan = require('../models/plan.model');

exports.getWeeklyPlan = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const plan = await Plan.findOne({ userId: studentId });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Plan not found.' });
    }
    res.json({ success: true, data: plan.weeks });
  } catch (err) {
    next(err);
  }
};

exports.updateTaskStatus = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;
    const userId = req.user.id;

    const plan = await Plan.findOne({ userId });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Plan not found.' });
    }

    let taskFound = false;
    for (const week of plan.weeks) {
      const task = week.tasks.find((t) => t.id === taskId);
      if (task) {
        task.done = !!status;
        taskFound = true;

        // Automatically update week status based on task completion
        const totalTasks = week.tasks.length;
        const completedTasks = week.tasks.filter((t) => t.done).length;

        if (completedTasks === totalTasks) {
          week.status = 'completed';
        } else if (completedTasks > 0) {
          week.status = 'active';
        } else {
          week.status = 'upcoming';
        }
        break;
      }
    }

    if (!taskFound) {
      return res.status(404).json({ success: false, message: 'Task not found in plan.' });
    }

    await plan.save();
    res.json({ success: true, data: plan.weeks });
  } catch (err) {
    next(err);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;
    const userId = req.user.id;

    const plan = await Plan.findOne({ userId });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Plan not found.' });
    }

    let taskFound = false;
    for (const week of plan.weeks) {
      const taskIndex = week.tasks.findIndex((t) => t.id === taskId);
      if (taskIndex !== -1) {
        week.tasks.splice(taskIndex, 1);
        taskFound = true;

        // Automatically update week status based on task completion
        const totalTasks = week.tasks.length;
        if (totalTasks === 0) {
          week.status = 'completed';
        } else {
          const completedTasks = week.tasks.filter((t) => t.done).length;
          if (completedTasks === totalTasks) {
            week.status = 'completed';
          } else if (completedTasks > 0) {
            week.status = 'active';
          } else {
            week.status = 'upcoming';
          }
        }
        break;
      }
    }

    if (!taskFound) {
      return res.status(404).json({ success: false, message: 'Task not found in plan.' });
    }

    await plan.save();
    res.json({ success: true, data: plan.weeks });
  } catch (err) {
    next(err);
  }
};
