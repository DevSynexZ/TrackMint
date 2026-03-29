const express = require("express");
const router = express.Router();
const borrowController = require("../controllers/borrowController");
const authMiddleware = require("../middleware/authMiddleware");

// Add / Get / Delete
router.post("/add", authMiddleware, borrowController.addBorrow);
router.get("/history", authMiddleware, borrowController.getHistory);
router.delete("/delete/:id", authMiddleware, borrowController.deleteBorrow);

module.exports = router;
