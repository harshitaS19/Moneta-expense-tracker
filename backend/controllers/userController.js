const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const User = require("../models/User");
const Transaction = require("../models/Transaction");

// @desc  Update user profile
// @route PUT /api/users/profile
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const { name, email, avatar, currency, monthlyIncomeGoal, monthlyBudgetGoal, phone, password } = req.body;

  user.name = name ?? user.name;
  user.email = email ?? user.email;
  user.avatar = avatar ?? user.avatar;
  user.currency = currency ?? user.currency;
  user.phone = phone ?? user.phone;
  user.monthlyIncomeGoal = monthlyIncomeGoal ?? user.monthlyIncomeGoal;
  user.monthlyBudgetGoal = monthlyBudgetGoal ?? user.monthlyBudgetGoal;
  if (password) user.password = password;

  const updated = await user.save();

  res.json({
    _id: updated._id,
    name: updated.name,
    email: updated.email,
    avatar: updated.avatar,
    currency: updated.currency,
    phone: updated.phone,
    monthlyIncomeGoal: updated.monthlyIncomeGoal,
    monthlyBudgetGoal: updated.monthlyBudgetGoal,
  });
});

// @desc  Get profile summary: financial summary, recent activity, insights
// @route GET /api/users/profile-summary
const getProfileSummary = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const totals = await Transaction.aggregate([
    { $match: { user: userId } },
    { $group: { _id: "$type", total: { $sum: "$amount" }, count: { $sum: 1 } } },
  ]);

  let totalIncome = 0,
    totalExpenses = 0,
    incomeCount = 0,
    expenseCount = 0;
  totals.forEach((t) => {
    if (t._id === "income") {
      totalIncome = t.total;
      incomeCount = t.count;
    }
    if (t._id === "expense") {
      totalExpenses = t.total;
      expenseCount = t.count;
    }
  });

  const monthlyTotals = await Transaction.aggregate([
    { $match: { user: userId, date: { $gte: startOfMonth } } },
    { $group: { _id: "$type", total: { $sum: "$amount" } } },
  ]);
  let monthlyIncome = 0,
    monthlyExpense = 0;
  monthlyTotals.forEach((t) => {
    if (t._id === "income") monthlyIncome = t.total;
    if (t._id === "expense") monthlyExpense = t.total;
  });

  const recentActivity = await Transaction.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(8);

  const topCategory = await Transaction.aggregate([
    { $match: { user: userId, type: "expense" } },
    { $group: { _id: "$category", total: { $sum: "$amount" } } },
    { $sort: { total: -1 } },
    { $limit: 1 },
  ]);

  const memberSince = req.user.createdAt;

  res.json({
    financialSummary: {
      totalBalance: totalIncome - totalExpenses,
      totalIncome,
      totalExpenses,
      totalTransactions: incomeCount + expenseCount,
      monthlyIncome,
      monthlyExpense,
    },
    recentActivity,
    insights: {
      topCategory: topCategory[0]?._id || "N/A",
      memberSince,
      avgTransactionAmount:
        incomeCount + expenseCount > 0
          ? Math.round(((totalIncome + totalExpenses) / (incomeCount + expenseCount)) * 100) / 100
          : 0,
    },
  });
});

module.exports = { updateProfile, getProfileSummary };
