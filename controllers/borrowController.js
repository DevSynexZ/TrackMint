const Borrow = require("../models/BorrowLend");
const User = require("../models/User");
const mongoose = require("mongoose");

// Add a borrow record
exports.addBorrow = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ msg: "Unauthorized: user not found" });
    }

    const { personName, amount, note } = req.body;

    if (!personName || !amount) {
      return res
        .status(400)
        .json({ msg: "Person name and amount are required" });
    }

    if (amount <= 0) {
      return res.status(400).json({ msg: "Amount must be greater than 0" });
    }

    const borrow = await Borrow.create({
      user: new mongoose.Types.ObjectId(req.user.id),
      personName,
      amount,
      type: "borrow",
      note,
    });

    // Update balance
    await User.findByIdAndUpdate(req.user.id, {
      $inc: {
        borrowTotal: amount,
        currentBalance: amount,
      },
    });

    res.status(201).json({ msg: "Borrow recorded successfully", borrow });
  } catch (err) {
    console.error("Borrow Error:", err);
    res.status(500).json({ msg: err.message });
  }
};

// Get borrow history
exports.getHistory = async (req, res) => {
  try {
    if (!req.user || !req.user.id)
      return res.status(401).json({ msg: "Unauthorized" });

    const history = await Borrow.find({
      user: req.user.id,
      type: "borrow",
    }).sort({ date: -1 });
    res.json({ history });
  } catch (err) {
    console.error("Borrow History Error:", err);
    res.status(500).json({ msg: err.message });
  }
};

// Delete a borrow record
exports.deleteBorrow = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.user || !req.user.id)
      return res.status(401).json({ msg: "Unauthorized" });

    const record = await Borrow.findById(id);
    if (!record)
      return res.status(404).json({ msg: "Borrow record not found" });

    if (record.user.toString() !== req.user.id)
      return res.status(403).json({ msg: "Forbidden" });

    // Adjust balance
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { currentBalance: -record.amount, borrowTotal: -record.amount },
    });

    await record.deleteOne();
    res.json({ msg: "Borrow deleted and balance updated" });
  } catch (err) {
    console.error("Delete Borrow Error:", err);
    res.status(500).json({ msg: err.message });
  }
};
