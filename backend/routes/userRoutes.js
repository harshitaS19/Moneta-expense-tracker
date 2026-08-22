const express = require("express");
const router = express.Router();
const { updateProfile, getProfileSummary } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.put("/profile", updateProfile);
router.get("/profile-summary", getProfileSummary);

module.exports = router;
