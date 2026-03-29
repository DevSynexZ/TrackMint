const User = require("../models/User");

exports.addBalance = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ msg: "Invalid amount" });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: "User not found" });

    // Update balance and total income
    user.currentBalance += amount;
    user.totalIncome += amount;
    await user.save();

    res.status(200).json({ msg: "Balance added", currentBalance: user.currentBalance });
  } catch (err) {
    console.error("Add balance error:", err);
    res.status(500).json({ msg: err.message });
  }
};