# FundsRoom ERP + CRM Platform

A full-stack **Mini ERP + CRM** system built for the FundsRoom assignment. It covers customer management, inventory/product management, stock movement tracking, and sales challan (dispatch order) workflows — all secured by role-based access control.

---

## 📋 Table of Contents

1. [Features](#-features)
2. [Tech Stack](#-tech-stack)
3. [Project Architecture](#-project-architecture)
4. [Folder Structure](#-folder-structure)
5. [Local Setup](#-local-setup)
6. [Environment Variables](#-environment-variables)
7. [API Documentation](#-api-documentation)
8. [Deployment](#-deployment)
9. [Test Credentials](#-test-credentials)
10. [Assumptions & Limitations](#-assumptions--limitations)
11. [Submission Checklist](#-submission-checklist)

---

## ✨ Features

### Authentication & Authorization
- JWT-based authentication with `Bearer` token
- Role-based access control (RBAC) with four roles: **ADMIN**, **SALES**, **WAREHOUSE**, **ACCOUNTS**
- Secure password hashing using `bcrypt`
- Token verification on every protected route

### Customers (CRM)
- Create, read, update, delete customers
- Customer status management: `ACTIVE`, `INACTIVE`, `LEAD`
- Fields: name, phone, email, company, address, city, state, pincode, GSTIN
- Search by name/phone/email; filter by status; pagination
- Role gating: ADMIN/SALES can create/update; ADMIN only can delete

### Products (Inventory)
- Full CRUD for product catalogue
- Fields: name, SKU (unique), description, category, unit, selling price, cost price, stock quantity, minimum stock threshold
- Low-stock alert flag when `stock < minStockThreshold`
- Search, filter by category/status, low-stock filter; pagination
- Role gating: ADMIN/WAREHOUSE can create/update/delete

### Stock Movements
- Record inbound (`IN`) and outbound (`OUT`) stock movements per product
- Immutable audit log: every movement stores previous stock, new stock, reason, and reference
- Product stock history timeline
- Filters by type, date range; pagination
- Role gating: ADMIN/WAREHOUSE can record; all can read

### Sales Challans
- Create delivery challans with dynamic line items (product, quantity, unit price)
- Status workflow: `DRAFT` → `CONFIRMED` (confirming auto-deducts inventory stock)
- Auto-generated sequential challan numbers (`CH-YYYYMM-XXXX`)
- Line-item snapshots capture product name, SKU, unit price at time of creation
- Role gating: ADMIN/SALES can create/update; ADMIN/SALES/WAREHOUSE can confirm; ADMIN only can delete

### Dashboard
- Real-time KPI metrics: total customers, products, challans by status, dispatched value
- Recent activity feed
- Low-stock product list

### Frontend (React SPA)
- Premium dark glassmorphism UI with micro-animations
- Fully responsive
- Modular page architecture with modal overlays (no page reloads)
- Client-side search and pagination

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, TypeScript, Vite, React Router DOM v6 |
| **Styling** | Vanilla CSS (custom design system, glassmorphism) |
| **HTTP Client** | Axios |
| **Icons** | Lucide React |
| **Backend** | Node.js, Express 5, TypeScript |
| **ORM** | Prisma 7 (with `@prisma/adapter-pg`) |
| **Database** | PostgreSQL via Neon (serverless) |
| **Auth** | JSON Web Tokens (`jsonwebtoken`), `bcrypt` |
| **Validation** | `express-validator` |
| **Backend Deploy** | Render (Node.js Web Service) |
| **Frontend Deploy** | Vercel (Static SPA) |

---

## 🏗 Project Architecture

```
┌────────────────────────────┐       ┌──────────────────────────────────┐
│       Vercel (Frontend)     │       │        Render (Backend)          │
│                            │       │                                  │
│  React SPA (Vite build)    │──────▶│  Express 5 REST API              │
│  React Router DOM          │ HTTPS │  Prisma ORM                      │
│  Axios (VITE_API_BASE_URL) │       │  JWT Auth Middleware              │
└────────────────────────────┘       │  express-validator               │
                                     └────────────┬─────────────────────┘
                                                  │ DATABASE_URL (SSL)
                                     ┌────────────▼─────────────────────┐
                                     │      Neon PostgreSQL              │
                                     │  (Serverless, pooled connection) │
                                     └──────────────────────────────────┘
```

### Backend Layers
```
Request → Route → authenticate → authorize → validate → Controller → Service → Prisma → DB
                                                              ↑
                                                         Response JSON
```

---

## 📁 Folder Structure

```
mini-erp-crm/
├── render.yaml                     # Render deployment blueprint
│
├── backend/
│   ├── prisma/
│   │   └── schema.prisma           # Database schema (models + enums)
│   ├── src/
│   │   ├── app.ts                  # Express app setup, CORS, middlewares
│   │   ├── server.ts               # DB connect + server start
│   │   ├── config/
│   │   │   └── db.ts               # Prisma client singleton
│   │   ├── controllers/            # Request/response handling per resource
│   │   │   ├── auth.controller.ts
│   │   │   ├── customer.controller.ts
│   │   │   ├── product.controller.ts
│   │   │   ├── stockMovement.controller.ts
│   │   │   └── challan.controller.ts
│   │   ├── services/               # Business logic per resource
│   │   │   ├── auth.service.ts
│   │   │   ├── customer.service.ts
│   │   │   ├── product.service.ts
│   │   │   ├── stockMovement.service.ts
│   │   │   └── challan.service.ts
│   │   ├── routes/                 # Express routers + validation rules
│   │   │   ├── index.ts
│   │   │   ├── auth.routes.ts
│   │   │   ├── customer.routes.ts
│   │   │   ├── product.routes.ts
│   │   │   ├── stockMovement.routes.ts
│   │   │   └── challan.routes.ts
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.ts  # authenticate + authorize
│   │   │   └── validate.middleware.ts
│   │   ├── types/                  # Shared TypeScript types
│   │   └── utils/                  # Helper utilities
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── vercel.json                 # Vercel SPA rewrite config
    ├── .env.example                # Env var documentation
    ├── vite.config.ts              # Vite + dev proxy config
    ├── src/
    │   ├── main.tsx                # React entry point
    │   ├── App.tsx                 # Router + protected routes
    │   ├── vite-env.d.ts           # import.meta.env types
    │   ├── api/                    # Axios API client modules
    │   │   ├── client.ts           # Axios instance + interceptors
    │   │   ├── auth.api.ts
    │   │   ├── customer.api.ts
    │   │   ├── product.api.ts
    │   │   ├── stockMovement.api.ts
    │   │   ├── challan.api.ts
    │   │   └── dashboard.api.ts
    │   ├── context/
    │   │   └── AuthContext.tsx     # Auth state + JWT persistence
    │   ├── components/
    │   │   ├── layout/             # MainLayout, Sidebar, Header
    │   │   └── common/             # ProtectedRoute, reusable UI
    │   ├── pages/
    │   │   ├── auth/               # LoginPage, RegisterPage
    │   │   ├── dashboard/          # DashboardPage
    │   │   ├── customers/          # CustomerListPage + modals
    │   │   ├── products/           # ProductListPage + modals
    │   │   ├── stock-movements/    # StockMovementListPage + modals
    │   │   └── challans/           # ChallanListPage + modals
    │   ├── types/
    │   │   └── index.ts            # All shared TypeScript interfaces
    │   └── index.css               # Global CSS design system
    ├── package.json
    └── tsconfig.json
```

---

## ⚙️ Local Setup

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9
- A PostgreSQL database (local or Neon)

### 1. Clone the Repository
```bash
git clone <repo-url>
cd mini-erp-crm
```

### 2. Backend Setup
```bash
cd backend
npm install

# Create environment file
cp .env.example .env
# → Edit .env and set DATABASE_URL and JWT_SECRET (see Environment Variables)

# Push schema to database
npx prisma db push

# Start dev server (port 5000)
npm run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install

# No .env needed for local dev (Vite proxies /api → localhost:5000)

# Start dev server (port 3000)
npm run dev
```

### 4. Open the App
Navigate to **http://localhost:3000**

---

## 🔐 Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `DATABASE_URL` | ✅ | Full PostgreSQL connection string | `postgresql://user:pass@host/db?sslmode=require` |
| `JWT_SECRET` | ✅ | Secret key for signing JWTs (min 32 chars recommended) | `your-super-secret-key-here` |
| `PORT` | ❌ | HTTP port (default: `5000`) | `5000` |
| `NODE_ENV` | ❌ | Environment mode | `production` |
| `CLIENT_ORIGIN` | ❌ | Vercel frontend URL for CORS (production only) | `https://your-app.vercel.app` |

### Frontend (`frontend/.env.local` — only for production builds locally)

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `VITE_API_BASE_URL` | ❌ | Backend API base URL. Leave empty for local dev (uses Vite proxy). Required in Vercel. | `https://your-backend.onrender.com/api` |

---

## 📚 API Documentation

See [API_DOCS.md](./API_DOCS.md) for the complete endpoint reference.

**Base URL (local):** `http://localhost:5000/api`  
**Base URL (production):** `https://<your-render-service>.onrender.com/api`

### Quick Reference

| Resource | Base Path |
|----------|-----------|
| Auth | `/api/auth` |
| Customers | `/api/customers` |
| Products | `/api/products` |
| Stock Movements | `/api/stock-movements` |
| Sales Challans | `/api/challans` |
| Health | `/api/health` |

All protected endpoints require:
```
Authorization: Bearer <jwt_token>
```

---

## 🚀 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step cloud deployment instructions.

**Quick summary:**
- **Backend → Render**: Push to GitHub, use `render.yaml` Blueprint, set `DATABASE_URL` + `CLIENT_ORIGIN` env vars.
- **Frontend → Vercel**: Import `frontend/` directory, set `VITE_API_BASE_URL` to Render URL.
- **Database → Neon**: Prisma auto-runs `db push` on first backend start.

---

## 🔑 Test Credentials

> These credentials work on the live deployment and locally (if you seed the DB).

| Role | Email | Password | Capabilities |
|------|-------|----------|--------------|
| **Admin** | `admin@fundsroom.com` | `admin123` | Full access to all modules |
| **Sales** | `sales@fundsroom.com` | `sales123` | Customers, Challans (create/confirm) |
| **Warehouse** | `warehouse@fundsroom.com` | `warehouse123` | Products, Stock Movements, Confirm Challans |
| **Accounts** | `accounts@fundsroom.com` | `accounts123` | Read-only access to all modules |

> **Note:** Register these users via `POST /api/auth/register` or through the `/register` page in the UI before first use.

---

## 🏛 Assumptions & Limitations

### Assumptions
1. **Challan confirmation is irreversible** — once a challan moves to `CONFIRMED`, stock is deducted and the status cannot be reverted via the UI.
2. **Stock deduction on confirmation** — confirming a challan calls the stock movement service internally (recorded as an `OUT` movement).
3. **SKU uniqueness** — product SKUs are globally unique across the catalogue.
4. **Single tenant** — the system is designed for a single organisation; multi-tenancy is out of scope.
5. **Neon SSL** — the `DATABASE_URL` must include `?sslmode=require` when connecting to Neon.
6. **Challan line-item snapshot** — `productName`, `productSku`, and `unitPrice` are snapshotted at challan creation time so historical records are unaffected by future product updates.

### Limitations
1. **No pagination on dashboard** — the dashboard metrics are global aggregates, not paginated.
2. **No file upload / PDF export** — challan PDFs are not generated; export functionality is not included.
3. **No email notifications** — no SMTP integration; user creation and password resets are manual.
4. **Render free tier cold starts** — the backend may take 30–50 seconds on first request after inactivity.
5. **No unit/integration tests** — automated test suite is not included in this submission.
6. **No soft deletes** — deleting a customer or product is permanent (Prisma handles cascade/restrict constraints).
7. **ACCOUNTS role is read-only** — the ACCOUNTS role can view all data but cannot create, update, or delete anything.

---

## ✅ Submission Checklist

- [x] **Backend REST API** — Express + TypeScript, all endpoints functional
- [x] **Database** — Prisma ORM with PostgreSQL (Neon) schema and migrations
- [x] **Authentication** — JWT login/register/me with bcrypt password hashing
- [x] **Role-Based Access Control** — ADMIN / SALES / WAREHOUSE / ACCOUNTS
- [x] **Customer Module** — Full CRUD + search + filter + pagination
- [x] **Product Module** — Full CRUD + stock adjustment + low-stock detection
- [x] **Stock Movement Module** — Record IN/OUT, audit log, product history
- [x] **Sales Challan Module** — Create/edit/confirm/delete with line items & stock deduction
- [x] **Dashboard API** — KPI metrics + recent activity
- [x] **Frontend React SPA** — All modules implemented with premium UI
- [x] **Frontend Routing** — React Router with protected routes
- [x] **API Client** — Axios with JWT interceptor and 401 auto-redirect
- [x] **Deployment Config** — `render.yaml` for Render, `vercel.json` for Vercel
- [x] **Environment Variables** — Documented in `.env.example`
- [x] **README** — This file
- [x] **API Documentation** — `API_DOCS.md`
- [x] **Deployment Guide** — `DEPLOYMENT.md`
