# Moneta — MERN Expense Tracker

A full-stack expense tracking application built with **MongoDB, Express, React, and Node.js**. Includes a landing page, authentication, dashboard, transactions, analytics, budgets, and profile management.

## ✨ Features

**Dashboard**
- Total Balance, Total Income, Total Expenses
- Weekly Spending Chart
- Monthly Budget Progress
- Recent Transactions
- Recurring Payments
- Reminder Notifications (budget overruns + upcoming recurring payments)

**Transactions**
- Add / Edit / Delete transactions
- Income & Expense tracking
- Search, filter by category/type, sort by date/amount/category
- Pagination
- Export to Excel (.xlsx) and PDF

**Analytics**
- Category-wise expense distribution (pie chart)
- Income vs Expense trends (line chart, last 6 months)
- Monthly expense analysis (bar chart)
- Spending heatmap (last 90 days)
- Highest spending category & average daily expense
- Auto-generated smart financial tips

**Budgets**
- Create monthly, category-wise budgets
- Budget usage tracking with progress bars
- Remaining budget calculation

**Profile**
- Edit profile (name, email, phone, currency, goals)
- Financial summary
- Recent activity
- Finance insights (top category, member since, avg transaction)

## 🏗️ Tech Stack

- **Frontend:** React 18, Vite, React Router, Tailwind CSS, Recharts, Axios, Lucide Icons, React Hot Toast
- **Backend:** Node.js, Express, MongoDB + Mongoose, JWT auth, bcryptjs, ExcelJS, PDFKit

## 📁 Project Structure

```
expense-tracker/
├── backend/
│   ├── config/db.js
│   ├── controllers/       
│   ├── middleware/        
│   ├── models/            
│   ├── routes/            
│   ├── utils/             
│   ├── server.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/axios.js
    │   ├── context/AuthContext.jsx
    │   ├── components/     # Layout, StatCard, Modal, ProtectedRoute
    │   ├── pages/           # Landing, Login, Register, Dashboard, Transactions, Analytics, Budgets, Profile
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

## 🚀 Local Setup

### 1. Backend

```bash
cd backend

npm install
npm run dev          # nodemon, http://localhost:5000
```

### 2. Frontend

```bash
cd frontend

# VITE_API_URL=http://localhost:5000/api
npm install
npm run dev           # http://localhost:5173
```



## 🌐 Deployment

### Option A — Separate deployments (recommended)

**Backend (Render / Railway / Fly.io / any Node host):**
1. Push the `backend/` folder as its own service (or set root directory to `backend`).
2. Build command: `npm install` — Start command: `npm start`.
3. Environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRE`, `CLIENT_URL` (your deployed frontend URL), `NODE_ENV=production`, `PORT` (usually auto-set by host).
4. Use **MongoDB Atlas** for the database — create a free cluster, whitelist `0.0.0.0/0` (or your host's IPs), and copy the connection string into `MONGO_URI`.

**Frontend (Vercel / Netlify):**
1. Root directory: `frontend`.
2. Build command: `npm run build` — Output directory: `dist`.
3. Environment variable: `VITE_API_URL=https://your-backend-domain.com/api`.

### Option B — Single deployment (backend serves frontend build)

1. `cd frontend && npm run build` — this creates `frontend/dist`.
2. Deploy the `backend/` folder with `NODE_ENV=production`. `server.js` already serves `frontend/dist` as static files and falls back to `index.html` for client-side routing, as long as `frontend/dist` sits alongside `backend/` (i.e. both folders deployed together, e.g. on Render as a single Node service with a build step: `cd frontend && npm install && npm run build && cd ../backend && npm install`).

### Database
Use [MongoDB Atlas](https://www.mongodb.com/atlas) (free tier is sufficient). Create a database user, get the connection string, and set it as `MONGO_URI`.

### Security notes for production
- Set a strong, random `JWT_SECRET` (32+ characters).
- Set `CLIENT_URL` to your exact frontend origin so CORS isn't wide open.


## 🔑 API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user |
| GET/POST | `/api/transactions` | List (search/filter/sort/paginate) / create |
| PUT/DELETE | `/api/transactions/:id` | Update / delete |
| GET | `/api/transactions/export?format=excel\|pdf` | Export transactions |
| GET | `/api/dashboard` | Dashboard aggregate data |
| GET/POST | `/api/budgets?month=&year=` | List / create budgets |
| PUT/DELETE | `/api/budgets/:id` | Update / delete budget |
| GET | `/api/analytics?months=6` | Analytics bundle |
| GET/POST | `/api/recurring` | List / create recurring payments |
| PUT | `/api/users/profile` | Update profile |
| GET | `/api/users/profile-summary` | Profile summary data |

All routes except register/login require `Authorization: Bearer <token>`.

## 📝 Notes
- Categories are free-form strings entered per-transaction/budget (a curated list is offered in the UI dropdowns, but the schema doesn't restrict values).
- Reminders on the dashboard are computed on the fly (recurring payments due within 5 days + budgets at ≥90% usage) rather than stored as a separate collection.
