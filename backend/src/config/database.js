const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const KnowledgeBase = require('../models/knowledgeBase.model');

let mongoServer;

const seedKnowledgeBase = async () => {
  try {
    const count = await KnowledgeBase.countDocuments();
    if (count > 0) {
      console.log('ℹ️ Knowledge Base already has entries. Skipping seed.');
      return;
    }

    const kbPath = path.join(__dirname, '../data/placement_knowledge_base.json');
    if (!fs.existsSync(kbPath)) {
      console.warn(`⚠️ Knowledge base file not found at ${kbPath}. Skipping seed.`);
      return;
    }

    console.log('ℹ️ Seeding Knowledge Base from JSON...');
    const data = JSON.parse(fs.readFileSync(kbPath, 'utf8'));
    const entries = [];

    // 1. DSA Topics
    if (data.dsa_topics) {
      for (const [key, value] of Object.entries(data.dsa_topics)) {
        const title = `DSA Topic: ${key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}`;
        const content = [
          `Difficulty: ${value.difficulty}`,
          `Estimated Hours: ${value.estimated_hours}h`,
          `Topics covered: ${value.topics ? value.topics.join(', ') : ''}`,
          `Primary Resource: ${value.resources?.primary || ''}`,
          `Video Resource: ${value.resources?.video || ''}`,
          `Reading Resource: ${value.resources?.reading || ''}`,
          `Practice Milestones:\n${value.practice_milestones ? value.practice_milestones.map(m => `- ${m}`).join('\n') : ''}`,
          `Specific problems to solve: ${value.specific_problems ? value.specific_problems.join(', ') : ''}`
        ].join('\n');
        
        entries.push({
          title,
          content,
          category: 'DSA',
          tags: [key, 'dsa', value.difficulty, ...(value.topics || [])]
        });
      }
    }

    // 2. Aptitude Topics
    if (data.aptitude_topics) {
      for (const [key, value] of Object.entries(data.aptitude_topics)) {
        const title = `Aptitude Topic: ${key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}`;
        const content = [
          `Difficulty: ${value.difficulty}`,
          `Estimated Hours: ${value.estimated_hours}h`,
          `Chapters: ${value.chapters ? value.chapters.join(', ') : ''}`,
          `Primary Resource: ${value.resources?.primary || ''}`,
          `Book Resource: ${value.resources?.book || ''}`,
          `Video Resource: ${value.resources?.video || ''}`,
          `Practice Milestones:\n${value.practice_milestones ? value.practice_milestones.map(m => `- ${m}`).join('\n') : ''}`
        ].join('\n');

        entries.push({
          title,
          content,
          category: 'Aptitude',
          tags: [key, 'aptitude', value.difficulty, ...(value.chapters || [])]
        });
      }
    }

    // 3. Communication Skills
    if (data.communication_skills) {
      for (const [key, value] of Object.entries(data.communication_skills)) {
        const title = `Communication: ${key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}`;
        const content = [
          `Estimated Hours: ${value.estimated_hours}h`,
          `Topics: ${value.topics ? value.topics.join(', ') : ''}`,
          `Primary Resource: ${value.resources?.primary || ''}`,
          value.hot_gd_topics ? `Hot GD Topics:\n${value.hot_gd_topics.map(t => `- ${t}`).join('\n')}` : '',
          value.star_examples ? `STAR Method Examples:\n${Object.entries(value.star_examples).map(([k, v]) => `- ${k}: ${v}`).join('\n')}` : '',
          `Practice Milestones:\n${value.milestones ? value.milestones.map(m => `- ${m}`).join('\n') : ''}`
        ].filter(Boolean).join('\n');

        entries.push({
          title,
          content,
          category: 'Communication',
          tags: [key, 'communication', ...(value.topics || [])]
        });
      }
    }

    // 4. Projects
    if (data.projects) {
      const p = data.projects;
      entries.push({
        title: 'Projects: What Makes a Good Project',
        content: `Guidelines for building a good project:\n${p.what_makes_good_project ? p.what_makes_good_project.map(g => `- ${g}`).join('\n') : ''}`,
        category: 'Projects',
        tags: ['projects', 'guidelines', 'resume']
      });

      if (p.recommended_project_ideas) {
        for (const [level, ideas] of Object.entries(p.recommended_project_ideas)) {
          entries.push({
            title: `Projects: Recommended Ideas (${level})`,
            content: `Recommended ${level} project ideas:\n${ideas.map(i => `- ${i}`).join('\n')}`,
            category: 'Projects',
            tags: ['projects', 'ideas', level]
          });
        }
      }

      entries.push({
        title: 'Projects: GitHub Profile Optimization',
        content: `Tips for optimizing GitHub profile:\n${p.github_profile_tips ? p.github_profile_tips.map(t => `- ${t}`).join('\n') : ''}`,
        category: 'Projects',
        tags: ['projects', 'github', 'portfolio']
      });
    }

    // 5. Company Categories
    if (data.company_categories) {
      for (const [key, value] of Object.entries(data.company_categories)) {
        const title = `Company Category: ${key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}`;
        const content = [
          `Typical Examples: ${value.examples ? value.examples.join(', ') : ''}`,
          `What they look for:\n${value.what_they_look_for ? value.what_they_look_for.map(x => `- ${x}`).join('\n') : ''}`,
          `Typical Rounds:\n${value.typical_rounds ? value.typical_rounds.map(x => `- ${x}`).join('\n') : ''}`,
          `Cutoff CGPA: ${value.cutoff_cgpa}`,
          `Preparation Focus: ${value.prep_focus}`
        ].join('\n');

        entries.push({
          title,
          content,
          category: 'Companies',
          tags: [key, 'companies', ...(value.examples || [])]
        });
      }
    }

    // 6. Preparation Timelines
    if (data.preparation_timelines) {
      for (const [planKey, planValue] of Object.entries(data.preparation_timelines)) {
        if (planKey === 'warning') continue;
        const title = `Preparation Timeline: ${planKey.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}`;
        const contents = [];
        for (const [phaseKey, phaseValue] of Object.entries(planValue)) {
          contents.push(`[${phaseKey.toUpperCase()}: ${phaseValue.name || phaseValue.focus || ''}]`);
          if (phaseValue.duration) contents.push(`Duration: ${phaseValue.duration}`);
          if (phaseValue.dsa_focus) contents.push(`DSA Focus: ${phaseValue.dsa_focus}`);
          if (phaseValue.focus) contents.push(`Focus: ${phaseValue.focus}`);
          if (phaseValue.aptitude_focus) contents.push(`Aptitude Focus: ${phaseValue.focus || phaseValue.aptitude_focus}`);
          if (phaseValue.projects_focus) contents.push(`Projects Focus: ${phaseValue.projects_focus}`);
          if (phaseValue.daily_tasks) contents.push(`Daily Tasks:\n${phaseValue.daily_tasks.map(t => `- ${t}`).join('\n')}`);
          if (phaseValue.milestone) contents.push(`Milestone: ${phaseValue.milestone}`);
          contents.push('');
        }

        entries.push({
          title,
          content: contents.join('\n'),
          category: 'Timelines',
          tags: [planKey, 'timeline', 'plan']
        });
      }
    }

    // 7. DSA Quiz Questions
    if (data.dsa_quiz_questions) {
      data.dsa_quiz_questions.forEach((q, idx) => {
        const title = `DSA Quiz Question ${idx + 1}: ${q.question.substring(0, 40)}...`;
        const content = [
          `Question: ${q.question}`,
          `Options:`,
          ...q.options.map((opt, oIdx) => `  ${String.fromCharCode(65 + oIdx)}) ${opt}`),
          `Correct Answer: ${q.answer}`,
          `Explanation: ${q.explanation}`
        ].join('\n');

        entries.push({
          title,
          content,
          category: 'Quiz',
          tags: ['dsa', 'quiz', 'question', `q${idx + 1}`]
        });
      });
    }

    // 8. Aptitude Quiz Questions
    if (data.aptitude_quiz_questions) {
      data.aptitude_quiz_questions.forEach((q, idx) => {
        const title = `Aptitude Quiz Question ${idx + 1}: ${q.question.substring(0, 40)}...`;
        const content = [
          `Question: ${q.question}`,
          `Options:`,
          ...q.options.map((opt, oIdx) => `  ${String.fromCharCode(65 + oIdx)}) ${opt}`),
          `Correct Answer: ${q.answer}`,
          `Explanation: ${q.explanation}`
        ].join('\n');

        entries.push({
          title,
          content,
          category: 'Quiz',
          tags: ['aptitude', 'quiz', 'question', `q${idx + 1}`]
        });
      });
    }

    // 9. Communication Quiz Questions
    if (data.communication_quiz_questions) {
      data.communication_quiz_questions.forEach((q, idx) => {
        const title = `Communication Quiz Question ${idx + 1}: ${q.question.substring(0, 40)}...`;
        const content = [
          `Question: ${q.question}`,
          `Options:`,
          ...q.options.map((opt, oIdx) => `  ${String.fromCharCode(65 + oIdx)}) ${opt}`),
          `Correct Answer: ${q.answer}`,
          `Explanation: ${q.explanation}`
        ].join('\n');

        entries.push({
          title,
          content,
          category: 'Quiz',
          tags: ['communication', 'quiz', 'question', `q${idx + 1}`]
        });
      });
    }

    if (entries.length > 0) {
      await KnowledgeBase.insertMany(entries);
      console.log(`✅ Seeded ${entries.length} knowledge base entries into MongoDB.`);
    }
  } catch (err) {
    console.error('❌ Error seeding Knowledge Base:', err);
  }
};

const connectDB = async () => {
  try {
    let dbUrl = process.env.MONGODB_URI;

    // Use in-memory MongoDB if no URI is set, or if it points to localhost (as we don't have local MongoDB running)
    const useMemoryDB = !dbUrl || dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1');

    if (useMemoryDB) {
      if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
        throw new Error('In-memory MongoDB Server is not supported on Vercel/Production. Please set the MONGODB_URI environment variable to a remote database (e.g., MongoDB Atlas) in your Vercel project settings.');
      }
      console.log('ℹ️ Starting In-Memory MongoDB Server...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create({
        instance: {
          launchTimeout: 60000, // Wait up to 60 seconds
          debug: false // Keep stdout/stderr clean
        }
      });
      dbUrl = mongoServer.getUri();
      console.log(`ℹ️ In-Memory MongoDB Server started at: ${dbUrl}`);
    }

    const conn = await mongoose.connect(dbUrl, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // Seed KB
    await seedKnowledgeBase();
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    if (process.env.VERCEL) {
      console.error('⚠️ Running on Vercel: Bypassing process.exit(1) to prevent serverless function boot crash.');
    } else {
      process.exit(1);
    }
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  } catch (error) {
    console.error('❌ Failed to stop MongoDB:', error);
  }
};

module.exports = connectDB;
connectDB.disconnect = disconnectDB;
