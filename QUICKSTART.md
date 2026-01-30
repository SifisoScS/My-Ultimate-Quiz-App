# 🚀 Quick Start Guide

Get your TypeScript quiz app running in 10 minutes.

## Step-by-Step Setup

### 1. Install Dependencies (2 minutes)

```bash
# From the quiz-app-ts directory
npm install
```

This installs everything for both frontend and backend.

### 2. Setup Database (3 minutes)

**Option A: Use Supabase (Easiest - Recommended)**

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Go to Settings → Database and copy the "Connection string" (Nodejs format)
4. Create `backend/.env`:

```bash
DATABASE_URL=postgresql://postgres.[YOUR-PROJECT]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

**Option B: Local PostgreSQL**

```bash
# Create database
createdb quiz_app

# Create backend/.env
DATABASE_URL=postgresql://localhost/quiz_app
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### 3. Setup Frontend Environment (30 seconds)

Create `frontend/.env`:

```bash
VITE_API_URL=http://localhost:3001/api
```

### 4. Initialize Database (1 minute)

```bash
cd backend
npm run migrate
```

You should see:

```
✅ Applied: create_questions_table
✅ Applied: create_leaderboard_table
✅ Applied: create_quiz_sessions_table
✅ All migrations completed successfully
```

### 5. Add Questions (2 minutes)

**Option A: Use Sample Questions**

Create `backend/data/sample-questions.csv`:

```csv
question,options,answer,category,difficulty
"What is 2+2?","2,3,4,5","4","Math","Easy"
"Capital of France?","Paris,London,Berlin,Rome","Paris","Geography","Easy"
"Who wrote Hamlet?","Shakespeare,Dickens,Austen,Hemingway","Shakespeare","Literature","Medium"
"Largest planet?","Earth,Jupiter,Saturn,Mars","Jupiter","Science","Easy"
"Python extension?",".py,.js,.java,.cpp",".py","Programming","Easy"
```

Import them:

```bash
npm run seed -- data/sample-questions.csv
```

**Option B: Import Your CSV**

Place your questions CSV file anywhere and run:

```bash
npm run seed -- /path/to/your/questions.csv
```

### 6. Start the App (1 minute)

```bash
# From the root quiz-app-ts directory
npm run dev
```

This starts both servers:

- Frontend: <http://localhost:5173>
- Backend: <http://localhost:3001>

### 7. Test It! (1 minute)

1. Open <http://localhost:5173>
2. Select a category and difficulty
3. Click "Start Quiz"
4. Answer questions and see your score!

## ✅ Success Checklist

- [ ] `npm install` completed without errors
- [ ] Database created (Supabase or local)
- [ ] `.env` files created in both `backend/` and `frontend/`
- [ ] Migrations ran successfully
- [ ] Questions imported (at least 5 questions)
- [ ] Both servers started without errors
- [ ] Can access frontend at <http://localhost:5173>
- [ ] Can start and complete a quiz

## 🐛 Common Issues

### Database Connection Failed

**Error:** `Connection refused` or `ECONNREFUSED`

**Solution:**

- Check your `DATABASE_URL` in `backend/.env`
- Make sure PostgreSQL is running (if local)
- Check Supabase project is active (if using Supabase)
- Verify the connection string format

### Port Already in Use

**Error:** `Port 3001 already in use`

**Solution:**

```bash
# Find and kill the process
lsof -ti:3001 | xargs kill -9

# Or change the port in backend/.env
PORT=3002
```

### Frontend Can't Connect to Backend

**Error:** `Network Error` or `404`

**Solution:**

- Make sure backend is running on port 3001
- Check `VITE_API_URL` in `frontend/.env`
- Try accessing <http://localhost:3001/health> directly

### No Questions Found

**Error:** `No questions found for selected category`

**Solution:**

- Make sure you ran the seed command
- Check questions were imported: Visit <http://localhost:3001/api/quiz/categories>
- Verify your CSV format matches the example

## 🎯 Next Steps

Now that it's running:

1. **Add More Questions:** Create a larger question bank
2. **Customize Design:** Edit `frontend/tailwind.config.js`
3. **Test Features:** Try different categories and difficulties
4. **Deploy:** Follow the deployment guide in README.md

## 📚 File Locations Reference

```
quiz-app-ts/
├── backend/.env           ← Database config goes here
├── frontend/.env          ← API URL goes here
├── backend/data/          ← Put CSV files here
└── backend/src/db/seed.ts ← Seed script location
```

## 🆘 Need Help?

If you're stuck:

1. Check the error message carefully
2. Review the `.env` files
3. Verify database connection with a simple test
4. Check all dependencies installed correctly
5. Try restarting both servers

## 🎉 You're Ready

Your TypeScript quiz app is now running. Time to:

- Build your question bank
- Customize the UI
- Add your personal branding
- Share it with your network

**ARISAN SIFISO** — One Step Closer, One Step Ahead!
