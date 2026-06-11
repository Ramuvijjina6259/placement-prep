const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  id: { type: String, required: true }, // e.g., 't1', 't2'
  text: { type: String, required: true },
  done: { type: Boolean, default: false },
  link: { type: String },
});

const weekSchema = new mongoose.Schema({
  week: { type: Number, required: true },
  theme: { type: String, required: true },
  status: { type: String, enum: ['completed', 'active', 'upcoming'], default: 'upcoming' },
  tasks: [taskSchema],
});

const planSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    weeks: [weekSchema],
    targetCompany: { type: String },
    skills: [{ type: String }],
    weakAreas: [{ type: String }],
    studyHours: { type: String },
    duration: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Plan', planSchema);
