const asyncHandler = require("express-async-handler");
const Transaction = require("../models/Transaction");
const { generateExcel, generatePDF } = require("../utils/exportUtils");

// @desc  Get transactions with search, filter, sort, pagination
// @route GET /api/transactions
const getTransactions = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    type,
    paymentMethod,
    startDate,
    endDate,
    sortBy = "date",
    order = "desc",
    page = 1,
    limit = 10,
  } = req.query;

  const query = { user: req.user._id };

  if (search) {
    query.$or = [
      { description: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } },
    ];
  }
  if (category && category !== "all") query.category = category;
  if (type && type !== "all") query.type = type;
  if (paymentMethod && paymentMethod !== "all") query.paymentMethod = paymentMethod;
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const sortOrder = order === "asc" ? 1 : -1;
  const sortField = ["date", "amount", "category", "type"].includes(sortBy) ? sortBy : "date";

  const pageNum = Math.max(parseInt(page), 1);
  const limitNum = Math.min(Math.max(parseInt(limit), 1), 100);

  const [transactions, total] = await Promise.all([
    Transaction.find(query)
      .sort({ [sortField]: sortOrder })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Transaction.countDocuments(query),
  ]);

  res.json({
    transactions,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    total,
  });
});

// @desc  Create transaction
// @route POST /api/transactions
const createTransaction = asyncHandler(async (req, res) => {
  const { type, amount, category, description, paymentMethod, date, isRecurring } = req.body;

  if (!type || !amount || !category) {
    res.status(400);
    throw new Error("Please provide type, amount and category");
  }

  const transaction = await Transaction.create({
    user: req.user._id,
    type,
    amount,
    category,
    description,
    paymentMethod,
    date: date || Date.now(),
    isRecurring: !!isRecurring,
  });

  res.status(201).json(transaction);
});

// @desc  Update transaction
// @route PUT /api/transactions/:id
const updateTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findById(req.params.id);

  if (!transaction) {
    res.status(404);
    throw new Error("Transaction not found");
  }
  if (transaction.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error("Not authorized");
  }

  const updated = await Transaction.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.json(updated);
});

// @desc  Delete transaction
// @route DELETE /api/transactions/:id
const deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findById(req.params.id);

  if (!transaction) {
    res.status(404);
    throw new Error("Transaction not found");
  }
  if (transaction.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error("Not authorized");
  }

  await transaction.deleteOne();
  res.json({ message: "Transaction removed", id: req.params.id });
});

// @desc  Get distinct categories used by user
// @route GET /api/transactions/categories
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Transaction.distinct("category", { user: req.user._id });
  res.json(categories);
});

// @desc  Export transactions as excel or pdf
// @route GET /api/transactions/export?format=excel|pdf
const exportTransactions = asyncHandler(async (req, res) => {
  const { format = "excel", startDate, endDate, category, type } = req.query;

  const query = { user: req.user._id };
  if (category && category !== "all") query.category = category;
  if (type && type !== "all") query.type = type;
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const transactions = await Transaction.find(query).sort({ date: -1 });

  if (format === "pdf") {
    return generatePDF(transactions, res);
  }
  return generateExcel(transactions, res);
});

module.exports = {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getCategories,
  exportTransactions,
};
