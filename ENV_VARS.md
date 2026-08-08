# Environment Variables Reference

**FundsRoom Mini ERP + CRM — Complete env var documentation for local dev and production**

---

## Backend (`backend/.env`)

Copy `backend/.env.example` and fill in the values below.

### Required Variables

| Variable | Example Value | Description |
|----------|--------------|-------------|
| `DATABASE_URL` | `postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require` | Full Neon (or any PostgreSQL) connection string. Must include `?sslmode=require` for Neon. Used by Prisma for all database operations. |
| `JWT_SECRET` | `my-super-secret-key-min-32-chars!!` | Secret key used to sign and verify JWT tokens. Use a random 32+ character string in production. Never commit this value. |

### Optional Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `development` | Runtime environment. Set to `production` on Render. Affects error verbosity and logging. |
| `PORT` | `5000` | TCP port the Express server listens on. Render overrides this automatically — do not hard-code in production. |
| `CLIENT_ORIGIN` | `http://localhost:3000` | Comma-separated list of allowed CORS origins. Set to your Vercel frontend URL in production (e.g. `https://your-app.vercel.app`). |

### Full `.env` Template

```env
# ── Database ──────────────────────────────────────────────────────────────────
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require"

# ── Authentication ────────────────────────────────────────────────────────────
JWT_SECRET="replace-with-a-long-random-secret-string"

# ── Server ────────────────────────────────────────────────────────────────────
NODE_ENV="development"
PORT=5000

# ── CORS ──────────────────────────────────────────────────────────────────────
CLIENT_ORIGIN="http://localhost:3000"
```

---

## Frontend (`frontend/.env`)

Copy `frontend/.env.example` and fill in the values below.

> **Note:** In local development, **no `.env` file is needed**. The Vite dev server proxy (configured in `vite.config.ts`) automatically forwards `/api/*` requests to `http://localhost:5000`. The `.env` is only required for production builds.

### Variables

| Variable | Example Value | Description |
|----------|--------------|-------------|
| `VITE_API_BASE_URL` | `https://your-backend.onrender.com/api` | Full base URL of the backend API, including `/api`. Used by Axios in production. Must NOT have a trailing slash. |

### Full `.env` Template

```env
# ── API Base URL (production only) ────────────────────────────────────────────
# Leave blank for local development — Vite proxy handles it automatically.
VITE_API_BASE_URL="https://your-backend-name.onrender.com/api"
```

---

## Environment by Context

| Variable | Local Dev | Render (Production) | Vercel (Production) |
|----------|-----------|---------------------|---------------------|
| `DATABASE_URL` | Neon or local PG | ✅ Set in Render env | — |
| `JWT_SECRET` | Any string (dev only) | ✅ Set in Render env | — |
| `NODE_ENV` | `development` | `production` | — |
| `PORT` | `5000` | Set by Render automatically | — |
| `CLIENT_ORIGIN` | `http://localhost:3000` | `https://your-app.vercel.app` | — |
| `VITE_API_BASE_URL` | Not needed (Vite proxy) | — | ✅ Set in Vercel env |

---

## How to Generate a Secure `JWT_SECRET`

**Option 1 — Node.js (one-liner):**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

**Option 2 — PowerShell:**
```powershell
[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
```

**Option 3 — Online:** Use [generate-secret.vercel.app](https://generate-secret.vercel.app/32) (32-char hex).

---

## Security Notes

> [!CAUTION]
> Never commit `.env` files to version control. Both `backend/.env` and `frontend/.env` are listed in `.gitignore` by default.

> [!WARNING]
> In production, always use a cryptographically random `JWT_SECRET` of at least 32 characters. A weak secret allows token forgery.

> [!NOTE]
> The `DATABASE_URL` for Neon must always include `?sslmode=require`. Omitting this will cause connection failures in production.

---

## Setting Variables on Render

1. Go to [dashboard.render.com](https://dashboard.render.com)
2. Select your backend **Web Service**
3. Click **Environment** in the left sidebar
4. Click **Add Environment Variable** for each key
5. Click **Save Changes** — Render will automatically redeploy

## Setting Variables on Vercel

1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Select your frontend project
3. Go to **Settings** → **Environment Variables**
4. Add `VITE_API_BASE_URL` with your Render URL
5. Select environments: **Production**, **Preview**, **Development** as needed
6. Click **Save** — Vercel will rebuild the deployment
