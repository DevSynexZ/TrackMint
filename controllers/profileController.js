const User = require("../models/User");

exports.setTrackingStart = async (req, res) => {
  try {
    const { date } = req.body;

    const user = await User.findById(req.user.id);

    if (user.trackingStart) {
      return res.status(400).json({ msg: "Already set" });
    }

    user.trackingStart = date; // ✅ FIXED FIELD
    await user.save();

    res.json({ trackingStart: user.trackingStart });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};
