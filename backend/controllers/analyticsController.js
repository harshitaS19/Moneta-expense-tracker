const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");

// @desc  Full analytics bundle
// @route GET /api/analytics?months=6
const getAnalytics = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const monthsBack = parseInt(req.query.months) || 6;
  const now = new Date();
  const rangeStart = new Date(now.getFullYear(), now.getMonth() - (monthsBack - 1), 1);

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  // 1. Category-wise expense distribution (current month)
  const categoryDistribution = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        type: "expense",
        date: { $gte: startOfMonth, $lte: endOfMonth },
      },
    },
    { $group: { _id: "$category", total: { $sum: "$amount" } } },
    { $sort: { total: -1 } },
  ]);

  // 2. Income vs Expense trend (last N months)
  const trendRaw = await Transaction.aggregate([
    { $match: { user: userId, date: { $gte: rangeStart } } },
    {
      $group: {
        _id: {
          year: { $year: "$date" },
          month: { $month: "$date" },
          type: "$type",
        },
        total: { $sum: "$amount" },
      },
    },
  ]);

  const trendMap = {};
  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
    trendMap[key] = {
      month: d.toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
      income: 0,
      expense: 0,
    };
  }
  trendRaw.forEach((t) => {
    const key = `${t._id.year}-${t._id.month}`;
    if (trendMap[key]) {
      trendMap[key][t._id.type] = t.total;
    }
  });
  const incomeVsExpenseTrend = Object.values(trendMap);

  // 3. Monthly expense analysis (avg, total per month already in trend; add category breakdown per month)
  const monthlyExpenseAnalysis = incomeVsExpenseTrend.map((m) => ({
    month: m.month,
    expense: m.expense,
    income: m.income,
    net: m.income - m.expense,
  }));

  // 4. Spending heatmap (daily totals for last 90 days)
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 89);
  ninetyDaysAgo.setHours(0, 0, 0, 0);

  const heatmapRaw = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        type: "expense",
        date: { $gte: ninetyDaysAgo },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
        total: { $sum: "$amount" },
      },
    },
  ]);
  const spendingHeatmap = heatmapRaw.map((h) => ({ date: h._id, amount: h.total }));

  // 5. Financial insights
  const highestCategory = categoryDistribution[0]
    ? categoryDistribution[0]._id
    : null;

  const totalExpenseThisMonth = categoryDistribution.reduce((s, c) => s + c.total, 0);
  const daysElapsed = now.getDate();
  const averageDailyExpense = daysElapsed > 0 ? totalExpenseThisMonth / daysElapsed : 0;

  const totalIncomeThisMonth = incomeVsExpenseTrend[incomeVsExpenseTrend.length - 1]?.income || 0;
  const savingsRate =
    totalIncomeThisMonth > 0
      ? Math.round(((totalIncomeThisMonth - totalExpenseThisMonth) / totalIncomeThisMonth) * 100)
      : 0;

  // Smart financial tips (rule based)
  const tips = [];
  if (highestCategory) {
    tips.push(
      `Your highest spending category is "${highestCategory}". Consider setting a stricter budget for it.`
    );
  }
  if (savingsRate < 20 && totalIncomeThisMonth > 0) {
    tips.push(
      "Your savings rate is below 20%. Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings."
    );
  } else if (totalIncomeThisMonth > 0) {
    tips.push("Great job! You're maintaining a healthy savings rate this month.");
  }
  if (averageDailyExpense > 0) {
    tips.push(
      `You're spending an average of ${averageDailyExpense.toFixed(
        2
      )} per day. Small daily savings compound significantly over a year.`
    );
  }
  const prevMonth = incomeVsExpenseTrend[incomeVsExpenseTrend.length - 2];
  const currMonth = incomeVsExpenseTrend[incomeVsExpenseTrend.length - 1];
  if (prevMonth && currMonth && prevMonth.expense > 0) {
    const change = ((currMonth.expense - prevMonth.expense) / prevMonth.expense) * 100;
    if (change > 10) {
      tips.push(
        `Your spending increased by ${change.toFixed(0)}% compared to last month. Review recent transactions.`
      );
    } else if (change < -10) {
      tips.push(
        `Nice! Your spending decreased by ${Math.abs(change).toFixed(0)}% compared to last month.`
      );
    }
  }
  if (tips.length === 0) {
    tips.push("Add more transactions to unlock personalized financial insights.");
  }

  res.json({
    categoryDistribution: categoryDistribution.map((c) => ({
      category: c._id,
      total: c.total,
    })),
    incomeVsExpenseTrend,
    monthlyExpenseAnalysis,
    spendingHeatmap,
    insights: {
      highestSpendingCategory: highestCategory,
      highestSpendingAmount: categoryDistribution[0]?.total || 0,
      averageDailyExpense: Math.round(averageDailyExpense * 100) / 100,
      savingsRate,
      totalExpenseThisMonth,
      totalIncomeThisMonth,
    },
    smartTips: tips,
  });
});

module.exports = { getAnalytics };
