const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant', 'system'],
    required: true,
  },
  content: {
    type: String,
    required: true,
    maxlength: 10000,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const conversationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: 'New Conversation',
    },
    messages: [messageSchema],
    // Sliding window: only last N messages are sent to OpenAI
    contextWindowSize: {
      type: Number,
      default: 20,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    metadata: {
      topic: String,
      totalTokensUsed: { type: Number, default: 0 },
      quizState: {
        active: { type: Boolean, default: false },
        currentQuestionIndex: { type: Number, default: 0 },
        score: { type: Number, default: 0 },
        questions: [mongoose.Schema.Types.Mixed],
        lastCorrectAnswer: { type: String },
        lastExplanation: { type: String },
      }
    },
  },
  { timestamps: true }
);

// Get only the messages within the context window for API calls
conversationSchema.methods.getContextMessages = function () {
  return this.messages.slice(-this.contextWindowSize).map(({ role, content }) => ({
    role,
    content,
  }));
};

// Auto-generate title from first user message
conversationSchema.methods.autoTitle = function () {
  const firstUser = this.messages.find((m) => m.role === 'user');
  if (firstUser) {
    this.title = firstUser.content.slice(0, 60) + (firstUser.content.length > 60 ? '…' : '');
  }
};

module.exports = mongoose.model('Conversation', conversationSchema);
