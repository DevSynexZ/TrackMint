const Expense = require("../models/Expense");
const User = require("../models/User");
const mongoose = require("mongoose");

// Add Expense
exports.addExpense = async (req, res) => {
  try {
    if (!req.user?.id) return res.status(401).json({ msg: "Unauthorized" });

    const { title, amount, category, date } = req.body;
    if (!title || !amount || !category)
      return res
        .status(400)
        .json({ msg: "Title, amount, and category required" });
    if (amount <= 0)
      return res.status(400).json({ msg: "Invalid Expense Amount" });

    const expense = await Expense.create({
      user: req.user.id,
      title,
      amount,
      category,
      date: date || Date.now(),
    });

    // Update user balance
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: "User not found" });

    // Check if user has enough balance
    if (user.currentBalance < amount) {
      return res.status(400).json({ msg: "Insufficient balance" });
    }

    // Deduct the expense and update totals
    user.currentBalance -= amount;
    user.totalExpense += amount;
    await user.save();

    res.status(201).json({
      msg: "Expense Added",
      expense,
      user: {
        currentBalance: user.currentBalance,
        totalExpense: user.totalExpense,
      },
    });
  } catch (err) {
    console.error("Expense error:", err);
    res.status(500).json({ msg: err.message });
  }
};

// Get History
exports.getHistory = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ msg: "Unauthorized: user not found" });
    }

    const expenses = await Expense.find({ user: req.user.id }).sort({
      date: -1,
    });

    if (!expenses || expenses.length === 0) {
      return res.status(404).json({ msg: "No expenses found", history: [] });
    }

    res.json({ history: expenses });
  } catch (err) {
    console.error("History error:", err);
    res.status(500).json({ msg: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date();

    const last7Days = new Date();
    last7Days.setDate(today.getDate() - 7);

    const last30Days = new Date();
    last30Days.setDate(today.getDate() - 30);

    const expenses = await Expense.find({ user: userId });

    const summary = {};

    expenses.forEach((e) => {
      if (!summary[e.category]) {
        summary[e.category] = {
          total: 0,
          last7: 0,
          last30: 0,
        };
      }

      summary[e.category].total += e.amount;

      if (new Date(e.date) >= last7Days) {
        summary[e.category].last7 += e.amount;
      }

      if (new Date(e.date) >= last30Days) {
        summary[e.category].last30 += e.amount;
      }
    });

    // convert to averages
    Object.keys(summary).forEach((cat) => {
      summary[cat].weeklyAvg = summary[cat].last7 / 7;
      summary[cat].monthlyAvg = summary[cat].last30 / 30;
    });

    res.json(summary);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// RESET ACCOUNT
exports.resetAccount = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. Delete all expenses
    await Expense.deleteMany({ user: userId });

    // 2. Reset user fields
    const user = await User.findById(userId);

    user.totalExpense = 0;
    user.currentBalance = 0; // or keep if you want
    user.trackingStart = null;

    await user.save();

    res.json({ msg: "Account reset successful" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};
