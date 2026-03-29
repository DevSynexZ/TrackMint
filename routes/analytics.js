const router = require("express").Router();

const { trend } = require("../controllers/analyticsController");
const { summary } = require("../controllers/analyticsController");
const auth = require("../middleware/authMiddleware");

router.get("/summary", auth, summary);

router.get("/trend", auth, trend);

module.exports = router;
