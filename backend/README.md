# Chatbot API — Member 4: API Integration & Conversation Logic

## Project Structure

```
chatbot-api/
├── src/
│   ├── server.js                    # Entry point
│   ├── config/
│   │   └── database.js              # MongoDB connection
│   ├── controllers/
│   │   ├── chat.controller.js       # Message handling & conversation logic
│   │   ├── user.controller.js       # Register / login
│   │   └── progress.controller.js  # User progress tracking
│   ├── middleware/
│   │   ├── auth.middleware.js       # JWT protect & role check
│   │   ├── errorHandler.js         # Global error handler
│   │   └── rateLimiter.js          # Rate limiting
│   ├── models/
│   │   ├── conversation.model.js   # Chat history (per session)
│   │   ├── user.model.js           # User accounts
│   │   ├── progress.model.js       # Learning progress
│   │   └── knowledgeBase.model.js  # KB entries
│   ├── routes/
│   │   ├── chat.routes.js
│   │   ├── user.routes.js
│   │   └── progress.routes.js
│   └── services/
│       ├── openai.service.js       # OpenAI API calls
│       └── knowledge.service.js    # KB search & retrieval
└── tests/
    └── api.test.js
```

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Fill in your values:
#   OPENAI_API_KEY  — from platform.openai.com
#   MONGODB_URI     — local or MongoDB Atlas connection string
#   JWT_SECRET      — any long random string
```

### 3. Run the server
```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

### 4. Run tests
```bash
npm test
```

---

## API Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/users/register` | Create account |
| POST | `/api/users/login` | Login, returns JWT |
| GET | `/api/users/me` | Get current user (auth required) |

### Chat (all require `Authorization: Bearer <token>`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat/message` | Send a message, get AI reply |
| GET | `/api/chat/sessions` | List user's sessions |
| GET | `/api/chat/history/:sessionId` | Full history for a session |
| DELETE | `/api/chat/session/:sessionId` | Delete a session |

### Progress (auth required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/progress` | Full progress data |
| GET | `/api/progress/summary` | Summary stats |
| POST | `/api/progress/quiz` | Submit quiz score |

---

## Example: Sending a Message

```bash
curl -X POST http://localhost:5000/api/chat/message \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"message": "Explain recursion", "sessionId": "optional-session-id"}'
```

Response:
```json
{
  "success": true,
  "data": {
    "reply": "Recursion is when a function calls itself...",
    "sessionId": "abc-123",
    "conversationId": "...",
    "title": "Explain recursion",
    "messageCount": 2
  }
}
```

## Key Features

- **Conversation Memory** — Full chat history stored per session in MongoDB; last 20 messages sent to OpenAI as context window
- **Knowledge Base Integration** — MongoDB text-search retrieves relevant KB content, injected into system prompt automatically
- **Progress Tracking** — Tracks messages, streaks, quiz scores, and weekly activity; awards badges automatically
- **JWT Auth** — All sensitive routes protected; roles support (student / admin)
- **Rate Limiting** — 100 req/15 min global; 20 messages/min on chat endpoint
- **Error Handling** — Centralised handler covers validation, duplicate keys, JWT, and OpenAI errors
