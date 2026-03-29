// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// Routes
const authRoutes = require("./routes/auth");
const expenseRoutes = require("./routes/expense");
const borrowRoutes = require("./routes/borrow");
const lendRoutes = require("./routes/lend");
const analyticsRoutes = require("./routes/analytics");
const balanceRoutes = require("./routes/balance");
const profileRoutes = require("./routes/profile");
const user = require("./routes/user");

const app = express();

// Middleware
app.use(express.json()); // parse JSON bodies
app.use(
  cors({
    origin: "https://track-mint-front-end.vercel.app/", // frontend URL
    // methods: ["GET","POST","PUT","DELETE"],
    credentials: true,
  }),
);

// Connect to MongoDB
connectDB();

// Mount routes
app.use("/api/user", user);
app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/borrow", borrowRoutes);
app.use("/api/lend", lendRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/balance", balanceRoutes);
app.use("/api/profile", profileRoutes);

// Health check (optional)
app.get("/", (req, res) => res.send("API is running..."));

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
