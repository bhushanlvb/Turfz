# TURFZ Deployment Guide

## Quick Deploy to Render

Render lets you deploy both frontend and backend from a single git repo.

### Prerequisites
- GitHub account
- Render account (https://render.com)
- (Optional) Razorpay sandbox keys for payment integration

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: TURFZ app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/turfz.git
git push -u origin main
```

### Step 2: Deploy Backend to Render

1. Go to https://dashboard.render.com
2. Click "New Web Service"
3. Select "Deploy existing repo from GitHub" → choose your `turfz` repo
4. Fill in:
   - **Name:** `turfz-backend`
   - **Root Directory:** `backend`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Under **Environment Variables**, add:
   ```
   JWT_SECRET=your_secure_jwt_secret_here
   RAZORPAY_KEY_ID=(optional: your Razorpay key)
   RAZORPAY_KEY_SECRET=(optional: your Razorpay secret)
   ```
6. Click "Create Web Service" and wait for deployment (~2 mins)
7. Note the backend URL (e.g., `https://turfz-backend.onrender.com`)

### Step 3: Deploy Frontend to Render

1. From Render dashboard, click "New Static Site"
2. Connect the same GitHub repo
3. Fill in:
   - **Name:** `turfz-frontend`
   - **Build Command:** `cd frontend-demo && npm install && npm run build`
   - **Publish Directory:** `frontend-demo/dist`
4. Under **Environment Variables**, add:
   ```
   VITE_API_BASE=https://turfz-backend.onrender.com
   ```
   (Replace with your actual backend URL from Step 2)
5. Click "Create Static Site" and wait for deployment (~2 mins)
6. Once live, you'll get a URL like `https://turfz-frontend.onrender.com`

### Step 4: Test Live URLs

- **Frontend:** https://turfz-frontend.onrender.com
- **Backend API:** https://turfz-backend.onrender.com/api/turfs

Try:
1. Open frontend in browser → "Find Turfs Near Me" → Login → Book a turf
2. Query backend: `curl https://turfz-backend.onrender.com/api/turfs`

## Environment Variables Reference

**Backend (.env):**
```
PORT=4000
JWT_SECRET=your_secure_random_string_here
RAZORPAY_KEY_ID=(optional)
RAZORPAY_KEY_SECRET=(optional)
```

**Frontend (.env or build-time):**
```
VITE_API_BASE=https://turfz-backend.onrender.com
```

## Troubleshooting

- **Frontend shows 404 errors:** Ensure `VITE_API_BASE` points to the correct backend URL
- **Bookings API fails:** Check backend JWT_SECRET is set and consistent
- **Payment not working:** Add Razorpay keys if you want real payments; otherwise mock works
- **Geolocation not working:** Ensure your site is HTTPS (Render provides this)

## Database Note

This demo uses a JSON file (`backend/data/store.json`) for persistence. For production:
- Replace with PostgreSQL (Render offers free tier)
- Use Mongoose + MongoDB Atlas
- Update `backend/routes/bookings.js` and other routes to use a real DB

## FAQ

**Q: Can I deploy without GitHub?**  
A: Render prefers GitHub. Alternatively, use Firebase Hosting (frontend) + Heroku/Railway (backend).

**Q: How do I update after deploying?**  
A: Push changes to GitHub; Render auto-deploys.

**Q: Is this production-ready?**  
A: No. For production, add: error handling, real DB, rate limiting, CORS config, and real payment processing.
