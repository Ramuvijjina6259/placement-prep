const KnowledgeBase = require('../models/knowledgeBase.model');

/**
 * Search the knowledge base for relevant entries based on a user query.
 * Uses basic keyword matching; swap with vector search (e.g. Pinecone) for production.
 * @param {String} query - User's message
 * @param {Number} limit - Max number of results to return
 * @returns {String} Concatenated context string
 */
const searchKnowledge = async (query, limit = 3) => {
  try {
    const keywords = query
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(' ')
      .filter((w) => w.length > 3);

    if (!keywords.length) return '';

    // Text-index search (requires MongoDB text index on `content` and `title`)
    const results = await KnowledgeBase.find(
      { $text: { $search: keywords.join(' ') } },
      { score: { $meta: 'textScore' }, title: 1, content: 1 }
    )
      .sort({ score: { $meta: 'textScore' } })
      .limit(limit);

    if (!results.length) return '';

    return results
      .map((doc) => `[${doc.title}]\n${doc.content}`)
      .join('\n\n');
  } catch (err) {
    console.error('Knowledge base search error:', err.message);
    return '';
  }
};

/**
 * Add a new entry to the knowledge base.
 */
const addKnowledgeEntry = async ({ title, content, category, tags }) => {
  const entry = new KnowledgeBase({ title, content, category, tags });
  await entry.save();
  return entry;
};

module.exports = { searchKnowledge, addKnowledgeEntry };
