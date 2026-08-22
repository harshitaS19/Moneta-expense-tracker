const asyncHandler = require("express-async-handler");
const RecurringPayment = require("../models/RecurringPayment");

// @desc  Get all recurring payments
// @route GET /api/recurring
const getRecurringPayments = asyncHandler(async (req, res) => {
  const recurring = await RecurringPayment.find({ user: req.user._id }).sort({
    nextDueDate: 1,
  });
  res.json(recurring);
});

// @desc  Create recurring payment
// @route POST /api/recurring
const createRecurringPayment = asyncHandler(async (req, res) => {
  const { title, amount, category, type, frequency, nextDueDate } = req.body;

  if (!title || !amount || !category || !nextDueDate) {
    res.status(400);
    throw new Error("Please provide title, amount, category and next due date");
  }

  const recurring = await RecurringPayment.create({
    user: req.user._id,
    title,
    amount,
    category,
    type: type || "expense",
    frequency: frequency || "monthly",
    nextDueDate,
  });

  res.status(201).json(recurring);
});

// @desc  Update recurring payment
// @route PUT /api/recurring/:id
const updateRecurringPayment = asyncHandler(async (req, res) => {
  const recurring = await RecurringPayment.findById(req.params.id);
  if (!recurring) {
    res.status(404);
    throw new Error("Recurring payment not found");
  }
  if (recurring.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error("Not authorized");
  }
  const updated = await RecurringPayment.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  res.json(updated);
});

// @desc  Delete recurring payment
// @route DELETE /api/recurring/:id
const deleteRecurringPayment = asyncHandler(async (req, res) => {
  const recurring = await RecurringPayment.findById(req.params.id);
  if (!recurring) {
    res.status(404);
    throw new Error("Recurring payment not found");
  }
  if (recurring.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error("Not authorized");
  }
  await recurring.deleteOne();
  res.json({ message: "Recurring payment removed", id: req.params.id });
});

module.exports = {
  getRecurringPayments,
  createRecurringPayment,
  updateRecurringPayment,
  deleteRecurringPayment,
};
