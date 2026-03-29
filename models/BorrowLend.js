const mongoose = require("mongoose");

const borrowSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  personName: String,
  amount: Number,
  type: { type: String, enum: ["borrow", "lend"] },
  note: String,
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model("BorrowLend", borrowSchema);