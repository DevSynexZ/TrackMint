const express = require("express");
const router = express.Router();
const lendController = require("../controllers/lendController");
const authMiddleware = require("../middleware/authMiddleware");

// Add / Get / Delete
router.post("/add", authMiddleware, lendController.addLend);
router.get("/history", authMiddleware, lendController.getHistory);
router.delete("/delete/:id", authMiddleware, lendController.deleteLend);

module.exports = router;
