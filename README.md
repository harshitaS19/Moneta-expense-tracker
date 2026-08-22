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
