const router = require("express").Router();
const { addBalance } = require("../controllers/balanceController");
const auth = require("../middleware/authMiddleware");

router.post("/add", auth, addBalance);

module.exports = router;