// routes/expenseRoutes.js
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

// Import controllers
const {
  addExpense,
  getHistory,
  getStats,
  resetAccount, // 🔥 Make sure this exists in expenseController.js
} = require("../controllers/expenseController");

// ---------------------- ROUTES ----------------------

// Add a new expense
router.post("/add", authMiddleware, addExpense);

// Get expense history
router.get("/history", authMiddleware, getHistory);

// // Get stats (weekly/monthly averages)
// router.get("/stats", authMiddleware, getStats);

// // 🔥 Reset account: delete all expenses + tracking date, reset totals
// router.post("/reset", authMiddleware, resetAccount);

module.exports = router;
