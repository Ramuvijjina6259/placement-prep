# PlacePrep — Placement Preparation Tracker

A modern React.js + Tailwind CSS frontend for an AI-powered placement preparation chatbot.

---

## Tech Stack

- **React 18** — Functional components + Hooks
- **Tailwind CSS 3** — Utility-first styling with custom design tokens
- **React Router DOM 6** — Client-side routing
- **Axios** — HTTP client for API integration
- **Vite** — Lightning-fast dev server & build tool

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Folder Structure

```
src/
├── components/
│   ├── Assessment/
│   │   └── AssessmentForm.jsx       # Multi-field student form with validation
│   ├── Chat/
│   │   ├── ChatWindow.jsx           # Full chat interface with mock AI responses
│   │   ├── MessageBubble.jsx        # User/bot message rendering
│   │   ├── ChatInput.jsx            # Textarea + quick prompts
│   │   └── TypingIndicator.jsx      # Animated 3-dot loader
│   └── Dashboard/
│       ├── StatsCard.jsx            # Metric display cards
│       ├── ProgressTracker.jsx      # Per-topic progress bars
│       └── WeeklyPlan.jsx           # Expandable weekly task cards
├── pages/
│   ├── Home.jsx                     # Assessment + Chat split layout
│   └── Dashboard.jsx                # Stats + plan + progress dashboard
├── layouts/
│   └── MainLayout.jsx               # Sidebar + navbar shell
├── services/
│   └── api.js                       # Axios instance + API functions
├── App.jsx                          # Route configuration
└── main.jsx                         # React entry point
```

---

## Features

| Feature | Status |
|---|---|
| Student Assessment Form | ✅ |
| Form Validation | ✅ |
| AI Chat Interface | ✅ |
| Typing Indicator | ✅ |
| Quick Prompt Chips | ✅ |
| Weekly Study Plan (expandable) | ✅ |
| Progress Dashboard | ✅ |
| Stats Cards | ✅ |
| Per-topic Progress Bars | ✅ |
| Weekly Completion Chart | ✅ |
| Skeleton Loaders | ✅ |
| Responsive Design (mobile/tablet/desktop) | ✅ |
| API Integration Ready | ✅ |
| Dark Theme | ✅ |

---

## API Integration

Set your backend URL in a `.env` file:

```
VITE_API_URL=http://localhost:5000/api
```

All API functions are in `src/services/api.js`. Swap the mock responses in `ChatWindow.jsx` with real `sendMessage()` calls once your backend is ready.

---

## Design System

| Token | Value |
|---|---|
| Primary | Indigo (`#6366f1`) |
| Accent | Emerald (`#10b981`) |
| Background | Near-black (`#020617`) |
| Surface | Dark slate (`#0f172a` / `#1e293b`) |
| Font | Inter (display), JetBrains Mono (code) |
