const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");

// @desc  Get budgets for a given month/year (defaults current month)
// @route GET /api/budgets?month=&year=
const getBudgets = asyncHandler(async (req, res) => {
  const now = new Date();
  const month = parseInt(req.query.month) || now.getMonth() + 1;
  const year = parseInt(req.query.year) || now.getFullYear();

  const budgets = await Budget.find({ user: req.user._id, month, year }).sort({
    category: 1,
  });

  const startOfMonth = new Date(year, month - 1, 1);
  const endOfMonth = new Date(year, month, 0, 23, 59, 59);

  const spentByCategory = await Transaction.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(req.user._id),
        type: "expense",
        date: { $gte: startOfMonth, $lte: endOfMonth },
      },
    },
    { $group: { _id: "$category", spent: { $sum: "$amount" } } },
  ]);

  const result = budgets.map((b) => {
    const rec = spentByCategory.find((s) => s._id === b.category);
    const spent = rec ? rec.spent : 0;
    const remaining = b.limit - spent;
    return {
      _id: b._id,
      category: b.category,
      limit: b.limit,
      month: b.month,
      year: b.year,
      spent,
      remaining,
      percentUsed: b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0,
    };
  });

  res.json(result);
});

// @desc  Create a budget
// @route POST /api/budgets
const createBudget = asyncHandler(async (req, res) => {
  const { category, limit, month, year } = req.body;
  const now = new Date();

  if (!category || limit === undefined) {
    res.status(400);
    throw new Error("Please provide category and limit");
  }

  const exists = await Budget.findOne({
    user: req.user._id,
    category,
    month: month || now.getMonth() + 1,
    year: year || now.getFullYear(),
  });

  if (exists) {
    res.status(400);
    throw new Error("Budget for this category and month already exists");
  }

  const budget = await Budget.create({
    user: req.user._id,
    category,
    limit,
    month: month || now.getMonth() + 1,
    year: year || now.getFullYear(),
  });

  res.status(201).json(budget);
});

// @desc  Update a budget
// @route PUT /api/budgets/:id
const updateBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findById(req.params.id);
  if (!budget) {
    res.status(404);
    throw new Error("Budget not found");
  }
  if (budget.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error("Not authorized");
  }

  const updated = await Budget.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  res.json(updated);
});

// @desc  Delete a budget
// @route DELETE /api/budgets/:id
const deleteBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findById(req.params.id);
  if (!budget) {
    res.status(404);
    throw new Error("Budget not found");
  }
  if (budget.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error("Not authorized");
  }
  await budget.deleteOne();
  res.json({ message: "Budget removed", id: req.params.id });
});

module.exports = { getBudgets, createBudget, updateBudget, deleteBudget };
