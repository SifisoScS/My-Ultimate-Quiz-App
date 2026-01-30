# 🚀 Deployment Guide

Production deployment guide for your TypeScript quiz app.

## Deployment Architecture

```
Frontend (Vercel/Netlify) ──→ Backend (Railway/Render) ──→ Database (Supabase/Neon)
     (Static Site)              (Node.js API)              (PostgreSQL)
```

## 📋 Pre-Deployment Checklist

- [ ] All features tested locally
- [ ] Environment variables documented
- [ ] Database migrations completed
- [ ] Questions imported
- [ ] Build process works (`npm run build`)
- [ ] `.env` files configured (but not committed!)

---

## 1️⃣ Database Deployment

### Option A: Supabase (Recommended)

**Why:** Free tier, automatic backups, great dashboard

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Wait for database provisioning (~2 minutes)
4. Go to Settings → Database
5. Copy the "Connection string" (Nodejs format)

**Connection String Format:**
```
postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres
```

### Option B: Neon (Alternative)

**Why:** Serverless PostgreSQL, generous free tier

1. Go to [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string
4. Use it in your backend environment variables

### Option C: Railway PostgreSQL

**Why:** Integrated with Railway deployment

1. During Railway setup, add PostgreSQL plugin
2. Connection string automatically available as `DATABASE_URL`

---

## 2️⃣ Backend Deployment

### Option A: Railway (Easiest)

**Why:** Simple, integrates with GitHub, great for Node.js

**Steps:**

1. **Push to GitHub:**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin YOUR_REPO_URL
git push -u origin main
```

2. **Deploy on Railway:**
   - Go to [railway.app](https://railway.app)
   - Sign in with GitHub
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository
   - Choose the `backend` directory as root

3. **Set Environment Variables:**
   ```
   DATABASE_URL=your_supabase_connection_string
   NODE_ENV=production
   PORT=3001
   FRONTEND_URL=https://your-frontend-domain.vercel.app
   ```

4. **Configure Build Settings:**
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Watch Paths: `backend/**`

5. **Run Migrations:**
   - In Railway dashboard, open Terminal
   - Run: `npm run migrate`

6. **Get Your URL:**
   - Railway provides: `your-app.railway.app`
   - Use this as your `VITE_API_URL`

### Option B: Render

**Why:** Free tier available, similar to Heroku

**Steps:**

1. **Push to GitHub** (same as above)

2. **Deploy on Render:**
   - Go to [render.com](https://render.com)
   - Click "New" → "Web Service"
   - Connect GitHub repository
   - Select `backend` directory

3. **Configuration:**
   ```
   Name: quiz-app-backend
   Environment: Node
   Build Command: npm install && npm run build
   Start Command: npm start
   ```

4. **Environment Variables:**
   ```
   DATABASE_URL=your_connection_string
   NODE_ENV=production
   FRONTEND_URL=your_frontend_url
   ```

5. **Run Migrations:**
   - Use Render's Shell to run: `npm run migrate`

---

## 3️⃣ Frontend Deployment

### Option A: Vercel (Recommended)

**Why:** Best for React/Vite, instant deploys, free SSL

**Steps:**

1. **Push to GitHub** (if not already done)

2. **Deploy on Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Sign in with GitHub
   - Click "New Project"
   - Import your repository
   - Configure:
     ```
     Framework Preset: Vite
     Root Directory: frontend
     Build Command: npm run build
     Output Directory: dist
     ```

3. **Environment Variables:**
   ```
   VITE_API_URL=https://your-backend.railway.app/api
   ```

4. **Deploy:**
   - Click "Deploy"
   - Wait ~1 minute
   - Get your URL: `your-app.vercel.app`

5. **Update Backend CORS:**
   - Add your Vercel URL to backend's `FRONTEND_URL`
   - Redeploy backend if needed

### Option B: Netlify

**Why:** Similar to Vercel, drag-and-drop option

**Steps:**

1. **Build Locally:**
```bash
cd frontend
npm run build
```

2. **Deploy:**
   - Go to [netlify.com](https://netlify.com)
   - Drag `frontend/dist` folder to Netlify
   - Or connect GitHub for automatic deploys

3. **Environment Variables:**
   - Site settings → Environment variables
   - Add `VITE_API_URL`

4. **Custom Domain (Optional):**
   - Domain settings → Add custom domain
   - Update DNS records

---

## 4️⃣ Post-Deployment

### Verify Everything Works

1. **Test Backend:**
```bash
curl https://your-backend-url.railway.app/health
# Should return: {"status":"ok"}
```

2. **Test Database Connection:**
```bash
curl https://your-backend-url.railway.app/api/quiz/categories
# Should return: {"categories":[...]}
```

3. **Test Frontend:**
   - Visit your Vercel URL
   - Start a quiz
   - Submit answers
   - Check leaderboard

### Import Production Questions

```bash
# From your local machine, seed production database
# Update backend/.env to use production DATABASE_URL temporarily
npm run seed -- data/production-questions.csv

# Or use the Railway/Render shell to run seed command
```

---

## 🔒 Security Checklist

- [ ] Database credentials are in environment variables (never in code)
- [ ] `.env` files are in `.gitignore`
- [ ] CORS configured with specific origins (not `*`)
- [ ] Database has proper SSL/TLS enabled
- [ ] Rate limiting added (optional but recommended)
- [ ] Input validation on all endpoints
- [ ] SQL injection protection (using parameterized queries)

---

## 📊 Monitoring

### Railway Monitoring

- Dashboard shows CPU, memory, network usage
- View logs: Project → Deployments → View Logs
- Set up alerts for downtime

### Vercel Monitoring

- Analytics dashboard for frontend performance
- Real-time logs
- Bandwidth and request tracking

### Database Monitoring

**Supabase:**
- Database Health in dashboard
- Query performance
- Connection pool status

---

## 🔄 Continuous Deployment

### Automatic Deployments

Both Railway and Vercel support automatic deployments:

1. **Push to GitHub:**
```bash
git add .
git commit -m "Add new features"
git push
```

2. **Automatic Build & Deploy:**
   - Railway redeploys backend automatically
   - Vercel redeploys frontend automatically
   - Check deployment status in dashboards

### Rollback

If deployment fails:

**Railway:**
- Go to Deployments
- Click on previous successful deployment
- Click "Redeploy"

**Vercel:**
- Go to Deployments
- Select previous deployment
- Click "Promote to Production"

---

## 💰 Cost Estimates

### Free Tier (Perfect for starting)

- **Frontend (Vercel):** Free
- **Backend (Railway):** $5/month after trial (or use Render free tier)
- **Database (Supabase):** Free (500MB storage, 2GB bandwidth)
- **Total:** $0-5/month

### Production Scale

- **Frontend (Vercel Pro):** $20/month
- **Backend (Railway):** $10-20/month
- **Database (Supabase Pro):** $25/month
- **Total:** $55-65/month

---

## 🚨 Troubleshooting

### Backend Won't Start

**Check:**
1. Environment variables are set correctly
2. Database connection string is valid
3. Migrations completed successfully
4. Build completed without errors

**Fix:**
```bash
# View logs in Railway/Render
# Check for:
- "Database connection error"
- "Module not found"
- "Port already in use"
```

### Frontend Can't Connect

**Check:**
1. `VITE_API_URL` points to correct backend URL
2. Backend CORS allows frontend domain
3. Backend is actually running
4. No typos in environment variables

**Fix:**
```bash
# Test backend directly
curl https://your-backend-url/api/quiz/categories

# Check browser console for CORS errors
# Update backend FRONTEND_URL if needed
```

### Database Connection Timeout

**Check:**
1. Connection string format is correct
2. Database is not paused (Supabase)
3. Connection pool limits
4. SSL mode settings

**Fix:**
```bash
# Test connection locally
psql "your_connection_string"

# If SSL error, try adding ?sslmode=require to connection string
```

---

## 📈 Scaling Considerations

### When to Scale

Signs you need to scale:
- Response times > 2 seconds consistently
- Database connection pool exhausted
- Memory/CPU usage > 80%
- Frequent timeouts

### How to Scale

1. **Database:**
   - Upgrade Supabase plan
   - Add read replicas
   - Implement caching (Redis)

2. **Backend:**
   - Upgrade Railway plan
   - Enable autoscaling
   - Add load balancer

3. **Frontend:**
   - Already scaled (CDN)
   - Consider edge functions for dynamic content

---

## ✅ Production Checklist

- [ ] Backend deployed and accessible
- [ ] Frontend deployed and accessible
- [ ] Database provisioned and migrated
- [ ] Questions imported
- [ ] Environment variables configured
- [ ] CORS configured correctly
- [ ] SSL/HTTPS enabled
- [ ] Custom domain configured (optional)
- [ ] Monitoring set up
- [ ] Backup strategy in place
- [ ] Error logging configured

---

## 🎉 You're Live!

Congratulations! Your quiz app is now in production.

**Share it with the world:**
- Add to your LinkedIn portfolio
- Share on social media
- Get user feedback
- Iterate and improve

**Next Steps:**
- Set up analytics
- Add more questions
- Implement planned features
- Monitor performance

---

**Need help with deployment?** Check the logs first, then review environment variables. Most deployment issues are configuration-related.

**ARISAN SIFISO** — One Step Closer, One Step Ahead!
