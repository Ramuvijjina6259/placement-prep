const { v4: uuidv4 } = require('uuid');
const Conversation = require('../models/conversation.model');
const Progress = require('../models/progress.model');
const Plan = require('../models/plan.model');
const { getChatCompletion, buildSystemPrompt } = require('../services/openai.service');
const { searchKnowledge } = require('../services/knowledge.service');

function parseDbQuestion(content) {
  const lines = content.split('\n');
  let question = '';
  const options = [];
  let answer = '';
  let explanation = '';
  
  let currentSection = '';
  for (const line of lines) {
    if (line.startsWith('Question:')) {
      question = line.replace('Question:', '').trim();
      currentSection = 'question';
    } else if (line.startsWith('Options:')) {
      currentSection = 'options';
    } else if (line.startsWith('Correct Answer:')) {
      answer = line.replace('Correct Answer:', '').trim();
      currentSection = 'answer';
    } else if (line.startsWith('Explanation:')) {
      explanation = line.replace('Explanation:', '').trim();
      currentSection = 'explanation';
    } else {
      if (currentSection === 'options') {
        const trimmed = line.trim();
        if (trimmed) options.push(trimmed);
      } else if (currentSection === 'explanation') {
        explanation = (explanation ? explanation + '\n' : '') + line.trim();
      }
    }
  }
  return { question, options, answer, explanation };
}

const BASE_SYSTEM_PROMPT = `You are an intelligent, friendly AI Placement Coach designed to help students prepare for their upcoming placements.
- You must coach the student on ANY placement-related topic they ask about, including Data Structures & Algorithms (DSA), Quantitative Aptitude, Logical Reasoning, Verbal Ability, Core CS Subjects (DBMS, OS, Computer Networks), System Design, Resume Review, and HR/Behavioral Interview preparation.
- Do NOT focus exclusively on DSA. Adapt dynamically to the student's questions and chosen study plan.
- Break down complex concepts into simple, intuitive explanations.
- Use examples, analogies, and practice problems where helpful.
- Encourage curiosity, active learning, and follow-up questions.
- Keep responses concise, structured (using markdown), and highly actionable.

QUIZZING PROTOCOL:
When the user asks to start a quiz (e.g., "quiz me on dsa"), asks for a quiz question, or is currently engaged in a quiz session:
1. Do NOT list multiple questions at once. Ask exactly ONE question at a time.
2. Do NOT provide the correct answer or explanation for the current question in advance.
3. Present the current question along with its multiple-choice options (A, B, C, D) clearly.
4. Stop and wait for the user to respond with their answer.
5. Once the user replies:
   - Evaluate their answer immediately (state clearly if it is Correct or Incorrect).
   - Provide the correct answer and a brief explanation of the solution.
   - Calculate and display their running score and current accuracy percentage (e.g., "Score: 2/3 (66.7%)").
   - Present the next quiz question and stop to wait for their next reply.
6. Track their progress throughout the conversation to maintain the correct running score and question index.`;

/**
 * POST /api/chat/message
 * Send a message and receive an AI response.
 */
exports.sendMessage = async (req, res, next) => {
  try {
    const { message, sessionId, assessment } = req.body;
    const userId = req.user.id;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required.' });
    }

    const activeSessionId = sessionId || uuidv4();

    // Load or create conversation
    let conversation = await Conversation.findOne({ userId, sessionId: activeSessionId });
    if (!conversation) {
      conversation = new Conversation({ userId, sessionId: activeSessionId });
    }

    // Initialize metadata and quizState if not present
    if (!conversation.metadata) {
      conversation.metadata = {};
    }
    if (!conversation.metadata.quizState) {
      conversation.metadata.quizState = {
        active: false,
        currentQuestionIndex: 0,
        score: 0,
        questions: [],
      };
    }

    let aiReply = '';
    let processedAsQuiz = false;

    // Pre-fetch assessment context details for quiz & coaching personalization
    let targetCompany = 'general placement';
    let skills = [];
    let weakAreas = [];
    if (assessment) {
      targetCompany = assessment.targetCompany || 'general placement';
      skills = assessment.skills || [];
      weakAreas = assessment.weakAreas || [];
    } else {
      const plan = await Plan.findOne({ userId });
      if (plan) {
        targetCompany = plan.targetCompany || 'general placement';
        skills = plan.skills || [];
        weakAreas = plan.weakAreas || [];
      }
    }

    // A. Handle active quiz responses
    if (conversation.metadata.quizState.active && conversation.metadata.quizState.questions.length > 0) {
      processedAsQuiz = true;
      const quizState = conversation.metadata.quizState;
      const currentQuestion = quizState.questions[quizState.currentQuestionIndex];

      // Determine correct letter option (A, B, C, D)
      let correctLetter = '';
      if (currentQuestion.options && currentQuestion.options.length > 0) {
        currentQuestion.options.forEach((opt) => {
          const match = opt.match(/^\s*([A-D])\)/i);
          if (match) {
            const letter = match[1].toUpperCase();
            const optionText = opt.substring(opt.indexOf(')') + 1).trim();
            if (optionText.toLowerCase() === currentQuestion.answer.toLowerCase() || opt.toLowerCase().includes(currentQuestion.answer.toLowerCase())) {
              correctLetter = letter;
            }
          }
        });
      }

      if (!correctLetter && currentQuestion.options) {
        const correctIndex = currentQuestion.options.findIndex(opt => opt.toLowerCase().includes(currentQuestion.answer.toLowerCase()));
        if (correctIndex !== -1) {
          correctLetter = String.fromCharCode(65 + correctIndex);
        }
      }

      // Check if user answer is correct
      const userAns = message.trim().toUpperCase();
      const isCorrect = (userAns === correctLetter) || 
                        (message.toLowerCase().trim() === currentQuestion.answer.toLowerCase().trim()) ||
                        (message.toLowerCase().trim().includes(currentQuestion.answer.toLowerCase().trim()));

      if (isCorrect) {
        quizState.score += 1;
      }

      const totalAnswered = quizState.currentQuestionIndex + 1;
      const runningPercentage = ((quizState.score / totalAnswered) * 100).toFixed(1);

      let evaluationText = '';
      if (isCorrect) {
        evaluationText = `✅ **Correct!**\n\n**Correct Answer:** ${currentQuestion.answer}\n**Explanation:** ${currentQuestion.explanation}`;
      } else {
        evaluationText = `❌ **Incorrect!**\n\n**Correct Answer:** ${currentQuestion.answer}\n**Explanation:** ${currentQuestion.explanation}`;
      }

      // Check if there are more questions
      quizState.currentQuestionIndex += 1;
      
      if (quizState.currentQuestionIndex < quizState.questions.length) {
        const nextQuestion = quizState.questions[quizState.currentQuestionIndex];
        aiReply = `${evaluationText}\n\n📊 **Current Score:** ${quizState.score} / ${totalAnswered} (${runningPercentage}%)\n\n---\n\n📝 **Question ${quizState.currentQuestionIndex + 1} of ${quizState.questions.length}:**\n${nextQuestion.question}\n\n*Options:*\n${nextQuestion.options.join('\n')}`;
      } else {
        // Quiz completed
        const quizTopic = quizState.topic || 'DSA';
        aiReply = `${evaluationText}\n\n🏆 **Quiz Completed!**\n**Final Score:** ${quizState.score} / ${quizState.questions.length} (${runningPercentage}%)\n\nGreat job practicing ${quizTopic}! Let me know if you want to take another quiz or review any topics.`;
        
        try {
          let progress = await Progress.findOne({ userId });
          if (!progress) progress = new Progress({ userId });
          progress.quizScores.push({
            topic: quizTopic,
            score: quizState.score,
            maxScore: quizState.questions.length
          });
          
          const percentage = (quizState.score / quizState.questions.length) * 100;
          if (percentage === 100 && !progress.badges.find((b) => b.name === 'Perfect Score')) {
            progress.badges.push({ name: 'Perfect Score' });
          }
          if (progress.quizScores.length >= 10 && !progress.badges.find((b) => b.name === 'Quiz Master')) {
            progress.badges.push({ name: 'Quiz Master' });
          }
          await progress.save();
        } catch (e) {
          console.error('Failed to save quiz score to progress:', e);
        }

        quizState.active = false;
        quizState.questions = [];
        quizState.currentQuestionIndex = 0;
        quizState.score = 0;
      }

      // Save user message and reply
      conversation.messages.push({ role: 'user', content: message.trim() });
      conversation.messages.push({ role: 'assistant', content: aiReply });
      conversation.markModified('metadata');
      await conversation.save();
    }

    // B. Handle quiz initialization commands
    const lowerMessage = message.toLowerCase();
    const isQuizStartCommand = !processedAsQuiz && (
      lowerMessage.includes('quiz') || lowerMessage.includes('test me')
    );

    if (isQuizStartCommand) {
      processedAsQuiz = true;
      const KnowledgeBase = require('../models/knowledgeBase.model');
      
      // Determine topic based on message keywords or student weak areas fallback
      let requestedTopic = '';
      let displayTopic = '';
      if (lowerMessage.includes('aptitude') || lowerMessage.includes('math') || lowerMessage.includes('quant')) {
        requestedTopic = 'aptitude';
        displayTopic = 'Aptitude';
      } else if (lowerMessage.includes('communication') || lowerMessage.includes('hr') || lowerMessage.includes('interview')) {
        requestedTopic = 'communication';
        displayTopic = 'Communication';
      } else if (lowerMessage.includes('core cs') || lowerMessage.includes('dbms') || lowerMessage.includes('os') || lowerMessage.includes('networks')) {
        requestedTopic = 'core-cs';
        displayTopic = 'Core CS';
      } else if (lowerMessage.includes('dsa') || lowerMessage.includes('coding') || lowerMessage.includes('algorithm')) {
        requestedTopic = 'dsa';
        displayTopic = 'DSA';
      } else {
        // Fallback to first weak area from assessment
        if (weakAreas.length > 0) {
          const firstWeak = weakAreas[0];
          if (firstWeak === 'Aptitude' || firstWeak === 'Logical Reasoning' || firstWeak === 'Verbal') {
            requestedTopic = 'aptitude';
            displayTopic = 'Aptitude';
          } else if (firstWeak === 'Communication') {
            requestedTopic = 'communication';
            displayTopic = 'Communication';
          } else if (firstWeak === 'Core CS') {
            requestedTopic = 'core-cs';
            displayTopic = 'Core CS';
          } else {
            requestedTopic = 'dsa';
            displayTopic = 'DSA';
          }
        } else {
          requestedTopic = 'dsa';
          displayTopic = 'DSA';
        }
      }

      // Query database for quiz questions matching the topic tag
      const quizDocs = await KnowledgeBase.find({ category: 'Quiz', tags: requestedTopic });

      if (quizDocs && quizDocs.length > 0) {
        const parsedQuestions = quizDocs.map(doc => parseDbQuestion(doc.content));
        
        // Randomize questions
        parsedQuestions.sort(() => 0.5 - Math.random());
        // Select up to 10 questions (or however many are available)
        const numQuestions = Math.min(10, parsedQuestions.length);
        const selectedQuestions = parsedQuestions.slice(0, numQuestions);

        conversation.metadata.quizState = {
          active: true,
          currentQuestionIndex: 0,
          score: 0,
          questions: selectedQuestions,
          topic: displayTopic // store topic for progress tracking
        };

        const firstQuestion = selectedQuestions[0];
        aiReply = `📝 **${displayTopic} Quiz Started!**\nHere are ${numQuestions} multiple-choice questions to test your knowledge. Answer each question one by one by entering the letter option (A, B, C, or D).\n\n---\n\n📝 **Question 1 of ${numQuestions}:**\n${firstQuestion.question}\n\n*Options:*\n${firstQuestion.options.join('\n')}`;

        conversation.messages.push({ role: 'user', content: message.trim() });
        conversation.messages.push({ role: 'assistant', content: aiReply });
        conversation.markModified('metadata');
        await conversation.save();
      } else {
        processedAsQuiz = false; // Fall back to normal AI/fallback if no questions are seeded
      }
    }

    // C. Handle standard chats
    if (!processedAsQuiz) {
      // Add user message
      conversation.messages.push({ role: 'user', content: message.trim() });

      // Assessment details are already pre-fetched at the beginning of the function

      const tailoredPrompt = `${BASE_SYSTEM_PROMPT}

STUDENT PREPARATION CONTEXT:
- Target Company: ${targetCompany}
- Current Skills: ${skills.length > 0 ? skills.join(', ') : 'None specified'}
- Weak Areas (Focus Topics): ${weakAreas.length > 0 ? weakAreas.join(', ') : 'None specified'}

INSTRUCTION FOR COACH:
You are coaching this specific student. Keep in mind their target company is ${targetCompany}. Tailor all learning pathways, mock questions, coding tips, and answers to address their selected weak areas (${weakAreas.join(', ')}) and help them prepare for ${targetCompany}. Do not restrict yourself to DSA unless they ask about it or if it is one of their weak areas. Adapt fully to whichever topic they query (Aptitude, Core CS, OS/DBMS, Communication, SQL, System Design, etc.).`;

      // Search knowledge base for relevant context
      const knowledgeContext = await searchKnowledge(message);
      const systemPrompt = buildSystemPrompt(tailoredPrompt, knowledgeContext);

      // Build context window for OpenAI
      const contextMessages = conversation.getContextMessages();

      // Call OpenAI API with fallback
      try {
        aiReply = await getChatCompletion(contextMessages, systemPrompt);
      } catch (err) {
        console.warn(`[WARN] AI service failed: ${err.message}. Initializing local database fallback...`);
        
        // If rate limited or service is down, generate reply from local knowledge context or conversation heuristics
        if (knowledgeContext) {
          // Strip Correct Answer and Explanation from the fallback to avoid leaking
          let cleanContext = knowledgeContext;
          if (knowledgeContext.includes('Correct Answer:')) {
            cleanContext = knowledgeContext
              .split('\n')
              .filter(line => !line.startsWith('Correct Answer:') && !line.startsWith('Explanation:'))
              .join('\n');
          }
          aiReply = `🤖 *AI Coach (Offline Fallback Mode):*\n\nI'm currently experiencing high demand, but I've retrieved these verified details from our database for you:\n\n${cleanContext}\n\n*Please try again in a few seconds for full conversational AI replies.*`;
        } else {
          const lowerMsg = message.toLowerCase();
          if (lowerMsg.includes('dsa') || lowerMsg.includes('structure') || lowerMsg.includes('algorithm')) {
            aiReply = `🤖 *AI Coach (Offline Fallback Mode):*\n\nFor DSA preparation, focus on solving problems systematically:\n1. Revise Arrays, Strings, and Linked Lists.\n2. Master Tree & Graph traversals (BFS/DFS).\n3. Practice recursion and basic Dynamic Programming.\n\nCheck the **Dashboard** for your weekly DSA tasks!`;
          } else if (lowerMsg.includes('aptitude') || lowerMsg.includes('reasoning') || lowerMsg.includes('math')) {
            aiReply = `🤖 *AI Coach (Offline Fallback Mode):*\n\nFor Aptitude preparation:\n- Practice topics like Time & Work, Percentage, Profit & Loss on IndiaBIX.\n- Take timed mock aptitude tests to improve speed.\n\nCheck the **Dashboard** for your weekly Aptitude tasks!`;
          } else if (lowerMsg.includes('interview') || lowerMsg.includes('mock') || lowerMsg.includes('tip')) {
            aiReply = `🤖 *AI Coach (Offline Fallback Mode):*\n\nMock Interview Tips:\n- Think out loud while solving DSA coding problems.\n- Prepare STAR-format answers for behavioral questions.\n- Code cleanly and clarify requirements first.`;
          } else {
            aiReply = `🤖 *AI Coach (Offline Fallback Mode):*\n\nI'm experiencing a high volume of requests. Please refer to the **Dashboard** to see your weekly study roadmap and check off your placement tasks!`;
          }
        }
      }

      // Save assistant response
      conversation.messages.push({ role: 'assistant', content: aiReply });

      // Auto-title on first exchange
      if (conversation.messages.length === 2) conversation.autoTitle();

      await conversation.save();
    }

    // Update user progress asynchronously (non-blocking)
    updateUserProgress(userId, message).catch(console.error);

    res.json({
      success: true,
      data: {
        reply: aiReply,
        sessionId: activeSessionId,
        conversationId: conversation._id,
        title: conversation.title,
        messageCount: conversation.messages.length,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/chat/history/:sessionId
 * Retrieve full conversation history for a session.
 */
exports.getHistory = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;

    const conversation = await Conversation.findOne({ userId, sessionId });
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found.' });
    }

    res.json({
      success: true,
      data: {
        sessionId,
        title: conversation.title,
        messages: conversation.messages,
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/chat/sessions
 * List all conversation sessions for the logged-in user.
 */
exports.getSessions = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const sessions = await Conversation.find({ userId, isActive: true })
      .select('sessionId title createdAt updatedAt metadata')
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Conversation.countDocuments({ userId, isActive: true });

    res.json({
      success: true,
      data: { sessions, total, page, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/chat/session/:sessionId
 * Soft-delete a conversation session.
 */
exports.deleteSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.id;

    await Conversation.findOneAndUpdate({ userId, sessionId }, { isActive: false });

    res.json({ success: true, message: 'Session deleted.' });
  } catch (err) {
    next(err);
  }
};

// Helper: update progress stats after each message
async function updateUserProgress(userId, message) {
  let progress = await Progress.findOne({ userId });
  if (!progress) progress = new Progress({ userId });

  progress.totalMessages += 1;
  progress.updateStreak();

  // Track explored topics from keywords (simple heuristic)
  const words = message.toLowerCase().split(' ').filter((w) => w.length > 5);
  words.forEach((word) => {
    if (!progress.topicsExplored.includes(word)) {
      progress.topicsExplored.push(word);
    }
  });

  // Weekly activity tracking
  const weekKey = getWeekKey();
  const weekEntry = progress.weeklyActivity.find((w) => w.week === weekKey);
  if (weekEntry) {
    weekEntry.messageCount += 1;
  } else {
    progress.weeklyActivity.push({ week: weekKey, messageCount: 1 });
  }

  await progress.save();
}

function getWeekKey() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const week = Math.ceil(((now - start) / 86400000 + start.getDay() + 1) / 7);
  return `${now.getFullYear()}-W${String(week).padStart(2, '0')}`;
}
// Trigger nodemon reload 2
