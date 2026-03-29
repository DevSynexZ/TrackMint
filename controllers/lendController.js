const Borrow = require("../models/BorrowLend"); // same model
const User = require("../models/User");
const mongoose = require("mongoose");

// Add a lend record
exports.addLend = async (req, res) => {
  try {
    if (!req.user || !req.user.id)
      return res.status(401).json({ msg: "Unauthorized" });

    const { personName, amount, note } = req.body;

    if (!personName || !amount)
      return res.status(400).json({ msg: "Person name and amount required" });
    if (amount <= 0)
      return res.status(400).json({ msg: "Amount must be greater than 0" });

    const lend = await Borrow.create({
      user: new mongoose.Types.ObjectId(req.user.id),
      personName,
      amount,
      type: "lend",
      note,
    });

    // Update balance
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { lendTotal: amount, currentBalance: -amount },
    });

    res.status(201).json({ msg: "Lend recorded successfully", lend });
  } catch (err) {
    console.error("Lend Error:", err);
    res.status(500).json({ msg: err.message });
  }
};

// Get lend history
exports.getHistory = async (req, res) => {
  try {
    if (!req.user || !req.user.id)
      return res.status(401).json({ msg: "Unauthorized" });

    const history = await Borrow.find({ user: req.user.id, type: "lend" }).sort(
      { date: -1 },
    );
    res.json({ history });
  } catch (err) {
    console.error("Lend History Error:", err);
    res.status(500).json({ msg: err.message });
  }
};

// Delete a lend record
exports.deleteLend = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.user || !req.user.id)
      return res.status(401).json({ msg: "Unauthorized" });

    const record = await Borrow.findById(id);
    if (!record) return res.status(404).json({ msg: "Lend record not found" });

    if (record.user.toString() !== req.user.id)
      return res.status(403).json({ msg: "Forbidden" });

    // Adjust balance
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { currentBalance: record.amount, lendTotal: -record.amount },
    });

    await record.deleteOne();
    res.json({ msg: "Lend deleted and balance updated" });
  } catch (err) {
    console.error("Delete Lend Error:", err);
    res.status(500).json({ msg: err.message });
  }
};
