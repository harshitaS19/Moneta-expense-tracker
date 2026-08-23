# Moneta — MERN Expense Tracker

A full-stack expense tracking application built with **MongoDB, Express, React, and Node.js**.

Moneta provides a complete personal finance dashboard with authentication, transaction management, analytics, budgeting, recurring payments, notifications, and profile management.

## 🌐 Live Demo

**Frontend:**  
https://moneta-expense-tracker.vercel.app

**Backend API:**  
https://moneta-backend-zhgf.onrender.com

> The frontend is deployed on Vercel, the backend is deployed on Render, and the database is hosted on MongoDB Atlas.

---

## ✨ Features

### 📊 Dashboard

- Total Balance
- Total Income
- Total Expenses
- Weekly Spending Chart
- Monthly Budget Progress
- Recent Transactions
- Recurring Payments
- Reminder Notifications
  - Budget usage alerts
  - Upcoming recurring payment reminders

### 💳 Transactions

- Add transactions
- Edit transactions
- Delete transactions
- Income & Expense tracking
- Search transactions
- Filter by category and transaction type
- Sort by date, amount, and category
- Pagination
- Export transactions to Excel (`.xlsx`)
- Export transactions to PDF

### 📈 Analytics

- Category-wise expense distribution
- Income vs Expense trends
- Monthly expense analysis
- Spending heatmap for the last 90 days
- Highest spending category
- Average daily expense
- Automatically generated financial tips

### 💰 Budgets

- Create monthly category-wise budgets
- Track budget usage
- Visual budget progress bars
- Calculate remaining budget
- Budget usage alerts

### 🔄 Recurring Payments

- Create recurring payments
- Daily, weekly, monthly, and yearly frequencies
- Track upcoming payments
- Mark recurring payments as paid
- Automatically update the next due date
- Upcoming payment reminders

### 👤 Profile

- Edit profile information
- Name
- Email
- Phone
- Currency
- Financial goals
- Financial summary
- Recent activity
- Finance insights
  - Top spending category
  - Average transaction
  - Member since

### 🔐 Authentication

- User registration
- User login
- JWT-based authentication
- Protected routes
- Password hashing with bcrypt
- Persistent authentication

---

## 🏗️ Tech Stack

### Frontend

- React 18
- Vite
- React Router
- Tailwind CSS
- Recharts
- Axios
- Lucide React
- React Hot Toast

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- ExcelJS
- PDFKit

### Deployment

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **Version Control:** Git & GitHub

---

## 📁 Project Structure

```text
expense-tracker/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   │   └── bg-network.jpg
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js
│   │   ├── components/
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Transactions.jsx
│   │   │   ├── Analytics.jsx
│   │   │   ├── Budgets.jsx
│   │   │   └── Profile.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── vercel.json
│
├── .gitignore
├── README.md
└── render.yaml
```

---

## 🚀 Local Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/harshitaS19/Moneta-expense-tracker.git

cd Moneta-expense-tracker
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example`.

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the environment variables:

```env
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_strong_random_secret
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
PORT=5000
```

Start the backend:

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
```

Create the frontend `.env` file:

```powershell
Copy-Item .env.example .env
```

Configure:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will run at:

```text
http://localhost:5173
```

---

## 🌐 Deployment

Moneta uses separate deployments for the frontend and backend.

### Frontend — Vercel

The React/Vite frontend is deployed on **Vercel**.

Configuration:

```text
Root Directory: frontend
Framework: Vite
Build Command: npm run build
Output Directory: dist
```

Environment variable:

```env
VITE_API_URL=https://moneta-backend-zhgf.onrender.com/api
```

### Backend — Render

The Express backend is deployed on **Render**.

Configuration:

```text
Root Directory: backend
Build Command: npm install
Start Command: npm start
```

Backend environment variables:

```env
NODE_ENV=production
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_strong_random_secret
JWT_EXPIRE=30d
CLIENT_URL=https://moneta-expense-tracker.vercel.app
```



---

## 🔐 Environment Variables

### Backend

Create `backend/.env`:

```env
MONGO_URI=
JWT_SECRET=
JWT_EXPIRE=30d
CLIENT_URL=
NODE_ENV=development
PORT=5000
```

### Frontend

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 📌 Future Improvements

- Dark/light theme customization
- More advanced financial insights
- Improved notification management
- Additional export formats
- Mobile-focused UI improvements
- Automated testing
- CI/CD pipeline

---



## 📄 License

This project is intended for educational and portfolio purposes.