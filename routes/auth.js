const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

/* REGISTER */
router.post("/register", async (req, res) => {
  try {
    const { fullName, username, email, password } = req.body;

    let existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing)
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName,
      username,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    const safeUser = user.toObject();
    delete safeUser.password;

    res.status(201).json({
      success: true,
      data: { token, user: safeUser },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* LOGIN */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res
        .status(400)
        .json({ success: false, message: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res
        .status(400)
        .json({ success: false, message: "Wrong password" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    const safeUser = user.toObject();
    delete safeUser.password;

    res.json({
      success: true,
      data: { token, user: safeUser },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* PROFILE */
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    res.json({
      success: true,
      data: req.user,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// PATCH /auth/trackingStart
// router.patch("/trackingStart", authenticate, async (req, res) => {
//   try {
//     const userId = req.user.id; // set by authenticate middleware
//     const { trackingStart } = req.body;

//     if (!trackingStart) {
//       return res
//         .status(400)
//         .json({ message: "trackingStart date is required" });
//     }

//     const user = await User.findById(userId);

//     if (!user) return res.status(404).json({ message: "User not found" });

//     // Only set if not already set
//     if (!user.trackingStart) {
//       user.trackingStart = new Date(trackingStart);
//       await user.save();
//     }

//     return res.status(200).json({ trackingStart: user.trackingStart });
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ message: "Server error" });
//   }
// });

module.exports = router;

module.exports = router;
