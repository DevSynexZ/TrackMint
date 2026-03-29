// controllers/expenseController.js
const User = require("../models/User");
const Expense = require("../models/Expense"); // <--- MAKE SURE THIS IS IMPORTED

exports.summary = async (req, res) => {
  try {
    const userId = req.userId || (req.user && req.user.id);

    // 1. Get the user to find the trackingStart date
    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // 2. Query the Expense collection directly for this user
    // This avoids the "populate" error entirely
    const allExpenses = await Expense.find({ user: userId });

    const trackingStart = user.trackingStart
      ? new Date(user.trackingStart)
      : null;
    const now = new Date();

    // 3. Filter expenses to only include those AFTER trackingStart
    const filteredExpenses = trackingStart
      ? allExpenses.filter((exp) => new Date(exp.date) >= trackingStart)
      : allExpenses;

    // 4. Calculate days elapsed (Minimum 1)
    const startDate = trackingStart || now;
    const diffTime = Math.abs(now - startDate);
    const daysTracked = Math.max(
      1,
      Math.ceil(diffTime / (1000 * 60 * 60 * 24)),
    );

    const categories = {};

    // 5. Grouping logic
    filteredExpenses.forEach((exp) => {
      const cat = exp.category || "Uncategorized";
      if (!categories[cat]) {
        categories[cat] = { total: 0, weeklyAvg: 0, monthlyAvg: 0 };
      }
      categories[cat].total += Number(exp.amount);
    });

    // 6. Calculate Averages to match your frontend image logic
    for (const cat in categories) {
      const total = categories[cat].total;

      // If we are within the first 7 days, Avg = Total
      categories[cat].weeklyAvg =
        daysTracked <= 7
          ? total
          : Number((total / (daysTracked / 7)).toFixed(2));

      // If we are within the first 30 days, Avg = Total
      categories[cat].monthlyAvg =
        daysTracked <= 30
          ? total
          : Number((total / (daysTracked / 30.44)).toFixed(2));
    }

    res.json({
      success: true,
      categories,
      daysTracked,
      trackingStart: user.trackingStart,
    });
  } catch (err) {
    console.error("Summary Error:", err);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: err.message });
  }
};

// controllers/analyticsController.js

exports.trend = async (req, res) => {
  try {
    const userId = req.userId || (req.user && req.user.id);

    // 1. Get expenses from the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const expenses = await Expense.find({
      user: userId,
      date: { $gte: sevenDaysAgo },
    }).sort({ date: 1 });

    // 2. Prepare an object with the last 7 dates initialized to 0
    const trendData = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateString = d.toISOString().split("T")[0]; // Format: YYYY-MM-DD
      trendData[dateString] = 0;
    }

    // 3. Sum expenses into their respective dates
    expenses.forEach((exp) => {
      const expDate = new Date(exp.date).toISOString().split("T")[0];
      if (trendData.hasOwnProperty(expDate)) {
        trendData[expDate] += Number(exp.amount);
      }
    });

    // 4. Format for Frontend (Array of objects is usually best for Charts)
    const formattedTrend = Object.keys(trendData).map((date) => ({
      date: date,
      amount: trendData[date],
    }));

    res.json({
      success: true,
      trend: formattedTrend,
    });
  } catch (err) {
    console.error("Trend Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
