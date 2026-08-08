# Deployment Guide

**FundsRoom Mini ERP + CRM — Step-by-step cloud deployment**

---

## Overview

| Service | Platform | Purpose |
|---------|----------|---------|
| Backend API | **Render** (Node.js Web Service) | Express REST API + Prisma |
| Frontend SPA | **Vercel** (Static Site) | React + Vite build |
| Database | **Neon** (Serverless PostgreSQL) | Existing database |

---

## Prerequisites

- A GitHub account with the project repository pushed
- A [Render](https://render.com) account (free tier works)
- A [Vercel](https://vercel.com) account (free tier works)
- Your [Neon](https://neon.tech) database connection string

> **Tip:** Push the full `mini-erp-crm/` monorepo to GitHub first. Both Render and Vercel will be configured to build from sub-directories.

---

## Step 1 — Prepare the Neon Database Connection String

1. Log in to [Neon Console](https://console.neon.tech)
2. Select your project → **Dashboard**
3. Click **Connect** → choose **Connection string** tab
4. Select the **Pooled connection** string (recommended for serverless)
5. Copy the string — it will look like:
   ```
   postgresql://user:password@ep-xxx-yyy.region.aws.neon.tech/neondb?sslmode=require
   ```
6. **Keep this string secure** — you will paste it into Render as `DATABASE_URL`

> ⚠️ Always ensure `?sslmode=require` is appended. Neon requires SSL.

---

## Step 2 — Deploy Backend to Render

### Option A: Using the Blueprint (Recommended)

The repo includes a `render.yaml` Blueprint file that automates service creation.

1. Go to [Render Dashboard](https://dashboard.render.com) → **New** → **Blueprint**
2. Connect your GitHub repository
3. Render will detect `render.yaml` and pre-fill the service configuration
4. Set the following **environment variables** when prompted:

   | Variable | Value |
   |----------|-------|
   | `DATABASE_URL` | Your Neon connection string (with `?sslmode=require`) |
   | `CLIENT_ORIGIN` | *(leave blank for now — fill in after Vercel deploy)* |

5. Click **Apply** — Render will build and deploy automatically

### Option B: Manual Web Service

1. Go to [Render Dashboard](https://dashboard.render.com) → **New** → **Web Service**
2. Connect your GitHub repository
3. Configure:

   | Setting | Value |
   |---------|-------|
   | **Name** | `mini-erp-crm-backend` |
   | **Region** | Singapore (or nearest to your users) |
   | **Branch** | `main` |
   | **Root Directory** | `backend` |
   | **Runtime** | `Node` |
   | **Build Command** | `npm install && npm run build` |
   | **Start Command** | `npm run start` |
   | **Plan** | Free |

4. Under **Environment Variables**, add:

   | Key | Value |
   |-----|-------|
   | `NODE_ENV` | `production` |
   | `PORT` | `5000` |
   | `DATABASE_URL` | Your Neon connection string |
   | `JWT_SECRET` | A long random string (min 32 characters) |
   | `CLIENT_ORIGIN` | *(leave blank for now)* |

5. Click **Create Web Service**

### Verify Backend Deployment

Once deployed (2–5 minutes), visit:
```
https://<your-service-name>.onrender.com/api/health
```

Expected response:
```json
{ "status": "OK", "message": "Server is running smoothly" }
```

> 📌 **Copy your Render service URL** — you will need it for the Vercel configuration.

---

## Step 3 — Deploy Frontend to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard) → **Add New** → **Project**
2. Import your GitHub repository
3. Configure the project:

   | Setting | Value |
   |---------|-------|
   | **Framework Preset** | `Vite` |
   | **Root Directory** | `frontend` |
   | **Build Command** | `npm run build` |
   | **Output Directory** | `dist` |
   | **Install Command** | `npm install` |

4. Under **Environment Variables**, add:

   | Key | Value |
   |-----|-------|
   | `VITE_API_BASE_URL` | `https://<your-render-service>.onrender.com/api` |

5. Click **Deploy**

### Verify Frontend Deployment

Vercel will give you a URL like `https://your-app.vercel.app`.

1. Open the URL — you should see the login page
2. Log in with a test account (see [Test Credentials](#test-credentials))
3. Navigate between modules to confirm API connectivity

---

## Step 4 — Wire CORS: Add Vercel URL to Render

Now that Vercel is deployed, update the `CLIENT_ORIGIN` env var on Render:

1. Go to Render Dashboard → your backend service → **Environment**
2. Set:
   ```
   CLIENT_ORIGIN = https://your-app.vercel.app
   ```
3. Click **Save Changes** — Render will auto-redeploy

This allows the deployed frontend to make cross-origin requests to the backend.

---

## Step 5 — Seed Test Users (First-time Setup)

Register test accounts via the API or the `/register` page:

```bash
# ADMIN
curl -X POST https://<render-url>/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin User","email":"admin@fundsroom.com","password":"admin123","role":"ADMIN"}'

# SALES
curl -X POST https://<render-url>/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Sales User","email":"sales@fundsroom.com","password":"sales123","role":"SALES"}'

# WAREHOUSE
curl -X POST https://<render-url>/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Warehouse User","email":"warehouse@fundsroom.com","password":"warehouse123","role":"WAREHOUSE"}'

# ACCOUNTS
curl -X POST https://<render-url>/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Accounts User","email":"accounts@fundsroom.com","password":"accounts123","role":"ACCOUNTS"}'
```

Or use the `/register` page on the Vercel-deployed frontend.

---

## Environment Variables Summary

### Backend (set on Render)

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | Neon PostgreSQL connection string with `?sslmode=require` |
| `JWT_SECRET` | ✅ | Random secret key for signing JWTs |
| `NODE_ENV` | ✅ | Set to `production` |
| `PORT` | ❌ | HTTP port (Render sets this automatically; default `5000`) |
| `CLIENT_ORIGIN` | ✅ | Your Vercel frontend URL for CORS (e.g. `https://your-app.vercel.app`) |

### Frontend (set on Vercel)

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_BASE_URL` | ✅ | Full Render API base URL (e.g. `https://your-service.onrender.com/api`) |

---

## CI/CD — Automatic Redeploys

Both Render and Vercel automatically redeploy on every push to the connected Git branch (`main`). No manual action is needed after initial setup.

---

## Troubleshooting

### Backend: `prisma db push` fails on startup
- Check that `DATABASE_URL` is set correctly in Render environment variables
- Ensure `?sslmode=require` is included in the Neon connection string
- Check Render logs: Dashboard → your service → **Logs**

### Frontend: API calls fail with CORS error
- Verify `CLIENT_ORIGIN` on Render matches your exact Vercel URL (no trailing slash)
- Verify `VITE_API_BASE_URL` on Vercel ends with `/api`
- Check browser DevTools → Network tab for the exact error response

### Frontend: 404 on page refresh
- Ensure `vercel.json` is present in the `frontend/` directory with the rewrite rule
- This should be automatic; if missing, add:
  ```json
  { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
  ```

### Render free tier cold start
- The backend sleeps after 15 minutes of inactivity
- First request after sleep may take 30–50 seconds — this is expected on the free plan
- Upgrade to a paid plan to eliminate cold starts

### `Cannot find module` errors in Render build
- Ensure the **Root Directory** is set to `backend` (not the repo root)
- Check that `npm install` runs before `npm run build`

---

## Local Development (Quick Reference)

```bash
# Terminal 1 — Backend
cd backend
npm install
cp .env.example .env   # fill in DATABASE_URL and JWT_SECRET
npm run dev            # starts on http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm install
npm run dev            # starts on http://localhost:3000, proxies /api → :5000
```

No `.env` file is needed for local frontend development — the Vite proxy handles `/api` automatically.
