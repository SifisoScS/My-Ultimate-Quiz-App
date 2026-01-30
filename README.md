# Sifiso's Ultimate Quiz App - TypeScript Edition

A modern, full-stack quiz application built with React, TypeScript, Node.js, and PostgreSQL. This is a complete rewrite of the Streamlit version with enhanced features, better UX, and full design control.

## 🚀 Features

### Current Features
- **Multi-Category Quizzes**: Test knowledge across various topics
- **Difficulty Levels**: Easy, Medium, and Hard questions
- **Real-time Feedback**: Instant validation on answer submission
- **Score Tracking**: Monitor your progress throughout the quiz
- **Leaderboard System**: Global and filtered leaderboards
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Modern UI**: Clean, professional interface built with Tailwind CSS

### Architecture Highlights
- **Type-Safe**: Full TypeScript coverage on frontend and backend
- **RESTful API**: Clean, documented API endpoints
- **Scalable Database**: PostgreSQL with proper indexing
- **State Management**: React Context for predictable state flow
- **Component Library**: Reusable, styled components
- **Monorepo Structure**: Organized workspace for frontend and backend

## 📁 Project Structure

```
quiz-app-ts/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── db/             # Database connection, migrations, seeding
│   │   ├── repositories/   # Data access layer
│   │   ├── services/       # Business logic
│   │   ├── routes/         # API endpoints
│   │   ├── types.ts        # TypeScript type definitions
│   │   └── index.ts        # Server entry point
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/               # React + TypeScript UI
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── contexts/      # React Context providers
│   │   ├── pages/         # Route components
│   │   ├── services/      # API client
│   │   ├── types.ts       # Frontend types
│   │   ├── App.tsx        # Main app component
│   │   └── main.tsx       # Entry point
│   ├── package.json
│   └── vite.config.ts
│
└── package.json           # Root workspace config
```

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **TypeScript** - Type safety
- **PostgreSQL** - Database
- **pg** - PostgreSQL client
- **Zod** - Schema validation

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **PostgreSQL** 14+ (or use Supabase/Neon for hosted database)
- **Git** (optional, for version control)

## 🚀 Getting Started

### 1. Clone and Install

```bash
# Clone the repository (or copy the files)
cd quiz-app-ts

# Install all dependencies (root, frontend, and backend)
npm install
```

### 2. Database Setup

#### Option A: Local PostgreSQL

```bash
# Create database
createdb quiz_app

# Set connection string in backend/.env
DATABASE_URL=postgresql://username:password@localhost:5432/quiz_app
```

#### Option B: Hosted Database (Recommended for beginners)

Use [Supabase](https://supabase.com) or [Neon](https://neon.tech) for free PostgreSQL hosting:

1. Create a free account
2. Create a new project
3. Copy the connection string
4. Add to `backend/.env`

### 3. Environment Configuration

```bash
# Backend environment
cd backend
cp .env.example .env
# Edit .env with your database URL and settings

# Frontend environment
cd ../frontend
cp .env.example .env
# Default settings should work for local development
```

### 4. Database Migration

```bash
# Run migrations to create tables
cd backend
npm run migrate
```

### 5. Seed Questions

```bash
# Import questions from CSV
npm run seed -- path/to/questions.csv

# Or create sample questions manually using the API
```

### 6. Start Development Servers

```bash
# From the root directory, start both frontend and backend:
npm run dev

# Or start them separately:
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

The app will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001

## 📊 CSV Format for Questions

Create a `questions.csv` file with this format:

```csv
question,options,answer,category,difficulty
"What is the capital of France?","Paris,London,Berlin,Madrid","Paris","Geography","Easy"
"Who wrote Hamlet?","Shakespeare,Dickens,Austen,Orwell","Shakespeare","Literature","Medium"
```

**Column Requirements:**
- `question`: The question text
- `options`: Comma-separated answer choices
- `answer`: The correct answer (must match one option exactly)
- `category`: Category name (e.g., Geography, Science, History)
- `difficulty`: Easy, Medium, or Hard

## 🔌 API Endpoints

### Quiz Endpoints

```
GET    /api/quiz/categories              # Get all categories
POST   /api/quiz/start                   # Start new quiz session
POST   /api/quiz/answer                  # Submit an answer
GET    /api/quiz/results/:sessionId      # Get quiz results
POST   /api/quiz/save-score              # Save to leaderboard
```

### Leaderboard Endpoints

```
GET    /api/quiz/leaderboard             # Get top scores
GET    /api/quiz/leaderboard/stats       # Get statistics
```

### Example API Calls

```typescript
// Start a quiz
POST /api/quiz/start
{
  "category": "Science",
  "difficulty": "Medium",
  "userName": "Sifiso"
}

// Submit an answer
POST /api/quiz/answer
{
  "sessionId": "session_123...",
  "questionId": "uuid-456...",
  "answer": "Photosynthesis"
}
```

## 🎨 Customization

### Styling
- Edit `frontend/tailwind.config.js` to change colors, fonts, etc.
- Modify `frontend/src/index.css` for global styles
- Components use Tailwind utility classes for easy customization

### Branding
- Update `frontend/index.html` - Change title and meta tags
- Modify footer links in `QuizSetup.tsx`
- Replace colors in Tailwind config (primary, success, error)

### Features
- Add new question types in `backend/src/types.ts`
- Create custom quiz modes in `backend/src/services/quiz.service.ts`
- Add timer-based challenges in the Quiz component

## 🚀 Deployment

### Backend Deployment (Railway/Render)

```bash
# Build
npm run build

# Set environment variables:
DATABASE_URL=your_production_db_url
NODE_ENV=production
PORT=3001

# Start
npm start
```

### Frontend Deployment (Vercel/Netlify)

```bash
# Build
cd frontend
npm run build

# Set environment variable:
VITE_API_URL=https://your-api-domain.com/api

# Deploy the 'dist' folder
```

## 🔧 Development Scripts

```bash
# Root
npm run dev          # Start both frontend and backend
npm run build        # Build both projects

# Backend
npm run dev          # Development server with hot reload
npm run build        # Compile TypeScript
npm run migrate      # Run database migrations
npm run seed         # Import questions from CSV

# Frontend
npm run dev          # Development server
npm run build        # Production build
npm run preview      # Preview production build
```

## 🎯 Roadmap

### Next Features
- [ ] User authentication system
- [ ] Personal quiz history and analytics
- [ ] Timed quiz mode with countdown
- [ ] Question authoring UI (no CSV needed)
- [ ] Multiplayer quiz battles
- [ ] Achievement badges system
- [ ] Dark mode support
- [ ] Export results as PDF
- [ ] Social sharing of scores
- [ ] Admin dashboard for question management

### Multi-Tenant Vision
- [ ] Organization accounts (schools, training programs)
- [ ] Custom branding per organization
- [ ] Bulk question import/export
- [ ] Learning management integration
- [ ] Advanced analytics and reporting

## 🤝 Contributing

This is a personal project, but suggestions are welcome! Here's how you can contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the MIT License.

## 👤 Author

**Sifiso Shezi**
- LinkedIn: [sifisoshezi](https://www.linkedin.com/in/sifisoshezi/)
- Vision: Building multi-tenant, direct-to-consumer systems that put knowledge in your pocket

## 🙏 Acknowledgments

- Built as an evolution of the Streamlit quiz app
- Inspired by the mission to democratize access to knowledge through technology
- Part of a broader vision for AI-powered educational tools

---

**ARISAN SIFISO** — One Step Closer, One Step Ahead.
