const express = require("express");
const router = express.Router();
const {
  getRecurringPayments,
  createRecurringPayment,
  updateRecurringPayment,
  deleteRecurringPayment,
} = require("../controllers/recurringController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.route("/").get(getRecurringPayments).post(createRecurringPayment);
router.route("/:id").put(updateRecurringPayment).delete(deleteRecurringPayment);

module.exports = router;
