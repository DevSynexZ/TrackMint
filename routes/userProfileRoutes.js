const router = require("express").Router();
const upload = require("../middleware/profileUpload");
const { uploadProfilePicture } = require("../controllers/userController");
const auth = require("../middleware/authMiddleware");

router.post(
  "/upload-profile-picture",
  auth,
  upload.single("profilePicture"),
  uploadProfilePicture,
);

module.exports = router;
