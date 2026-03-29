const express = require("express");
const router = express.Router();

const Expense = require("../models/Expense");
const BorrowLend = require("../models/BorrowLend");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/reset", authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;

    await Expense.deleteMany({ user: userId });
    await BorrowLend.deleteMany({ user: userId });

    await User.findByIdAndUpdate(userId, {
      currentBalance: 0,
      totalIncome: 0,
      totalExpense: 0,
      borrowTotal: 0,
      lendTotal: 0,
      trackingStart: null,
    });

    res.json({ success: true, message: "Account reset successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Reset failed" });
  }
});

module.exports = router;
