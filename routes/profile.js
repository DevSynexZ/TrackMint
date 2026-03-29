// routes/profile.js
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const User = require("../models/User");

// GET user profile
router.get("/auth/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    res.json({
      success: true,
      data: {
        ...user.toObject(),
        expenses: user.expenses || [],
        borrowRecords: user.borrowRecords || [],
        lendRecords: user.lendRecords || [],
        trackingStart: user.trackingStart || null,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.post("/tracking-start", authMiddleware, async (req, res) => {
  const { date } = req.body;

  const user = await User.findById(req.user.id);

  if (user.trackingStart) {
    return res.status(400).json({
      error: "Tracking date already set",
    });
  }

  user.trackingStart = date;
  await user.save();

  res.json({ trackingStart: user.trackingStart });
});

module.exports = router;
