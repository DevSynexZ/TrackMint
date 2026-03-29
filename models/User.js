const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  fullName: String,
  username: { type: String, unique: true },
  email: { type: String, unique: true },
  password: String,

  profilePicture: { type: String, default: "" },

  currentBalance: { type: Number, default: 0 },
  totalIncome: { type: Number, default: 0 },
  totalExpense: { type: Number, default: 0 },
  borrowTotal: { type: Number, default: 0 },
  lendTotal: { type: Number, default: 0 },

  trackingStart: { type: String, default: null }, // <-- unified field
  profilePic: String,
});

module.exports = mongoose.model("User", userSchema);
