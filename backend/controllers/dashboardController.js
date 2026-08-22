const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");
const RecurringPayment = require("../models/RecurringPayment");

// @desc  Get dashboard summary data
// @route GET /api/dashboard
const getDashboardData = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  // Totals (all-time balance)
  const totals = await Transaction.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: "$type",
        total: { $sum: "$amount" },
      },
    },
  ]);

  let totalIncome = 0;
  let totalExpenses = 0;
  totals.forEach((t) => {
    if (t._id === "income") totalIncome = t.total;
    if (t._id === "expense") totalExpenses = t.total;
  });
  const totalBalance = totalIncome - totalExpenses;

  // Weekly spending chart (last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const weeklyRaw = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        type: "expense",
        date: { $gte: sevenDaysAgo },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
        total: { $sum: "$amount" },
      },
    },
  ]);

  const weeklySpending = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    const found = weeklyRaw.find((w) => w._id === key);
    weeklySpending.push({
      date: key,
      day: d.toLocaleDateString("en-US", { weekday: "short" }),
      amount: found ? found.total : 0,
    });
  }

  // Monthly budget progress
  const budgets = await Budget.find({
    user: userId,
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  });

  const monthlyExpensesByCategory = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        type: "expense",
        date: { $gte: startOfMonth, $lte: endOfMonth },
      },
    },
    { $group: { _id: "$category", spent: { $sum: "$amount" } } },
  ]);

  const budgetProgress = budgets.map((b) => {
    const spentRecord = monthlyExpensesByCategory.find((m) => m._id === b.category);
    const spent = spentRecord ? spentRecord.spent : 0;
    return {
      category: b.category,
      limit: b.limit,
      spent,
      remaining: b.limit - spent,
      percentUsed: b.limit > 0 ? Math.min(Math.round((spent / b.limit) * 100), 999) : 0,
    };
  });

  const totalBudgetLimit = budgets.reduce((s, b) => s + b.limit, 0);
  const totalBudgetSpent = monthlyExpensesByCategory.reduce((s, m) => s + m.spent, 0);

  // Recent transactions
  const recentTransactions = await Transaction.find({ user: userId })
    .sort({ date: -1, createdAt: -1 })
    .limit(6);

  // Recurring payments (active)
  const recurringPayments = await RecurringPayment.find({
    user: userId,
    active: true,
  }).sort({ nextDueDate: 1 });

  // Reminder notifications: recurring due in next 5 days + budgets over 90%
  const fiveDaysFromNow = new Date();
  fiveDaysFromNow.setDate(fiveDaysFromNow.getDate() + 5);

  const dueRecurring = recurringPayments.filter(
    (r) => new Date(r.nextDueDate) <= fiveDaysFromNow
  );

  const reminders = [
    ...dueRecurring.map((r) => ({
      type: "recurring",
      message: `${r.title} payment of ${r.amount} is due on ${new Date(
        r.nextDueDate
      ).toLocaleDateString()}`,
      severity: "info",
    })),
    ...budgetProgress
      .filter((b) => b.percentUsed >= 90)
      .map((b) => ({
        type: "budget",
        message:
          b.percentUsed >= 100
            ? `You have exceeded your ${b.category} budget!`
            : `You have used ${b.percentUsed}% of your ${b.category} budget`,
        severity: b.percentUsed >= 100 ? "danger" : "warning",
      })),
  ];

  res.json({
    totalBalance,
    totalIncome,
    totalExpenses,
    weeklySpending,
    budgetProgress,
    totalBudgetLimit,
    totalBudgetSpent,
    recentTransactions,
    recurringPayments,
    reminders,
  });
});

module.exports = { getDashboardData };
