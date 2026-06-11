const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    totalMessages: { type: Number, default: 0 },
    totalSessions: { type: Number, default: 0 },
    topicsExplored: [{ type: String }],
    quizScores: [
      {
        topic: String,
        score: Number,
        maxScore: Number,
        date: { type: Date, default: Date.now },
      },
    ],
    streakDays: { type: Number, default: 0 },
    lastActiveDate: { type: Date },
    badges: [
      {
        name: String,
        awardedAt: { type: Date, default: Date.now },
      },
    ],
    weeklyActivity: [
      {
        week: String, // e.g. "2024-W01"
        messageCount: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

// Update streak when user is active
progressSchema.methods.updateStreak = function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const last = this.lastActiveDate ? new Date(this.lastActiveDate) : null;

  if (last) {
    last.setHours(0, 0, 0, 0);
    const diff = (today - last) / (1000 * 60 * 60 * 24);
    this.streakDays = diff === 1 ? this.streakDays + 1 : diff === 0 ? this.streakDays : 1;
  } else {
    this.streakDays = 1;
  }

  this.lastActiveDate = new Date();
};

module.exports = mongoose.model('Progress', progressSchema);
