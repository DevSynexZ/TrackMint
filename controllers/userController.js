const User = require("../models/User");

exports.uploadProfilePicture = async (req, res) => {
  try {

    const userId = req.user.id;

    const imageUrl = req.file.path;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { profilePicture: imageUrl },
      { new: true }
    );

    res.json({
      message: "Profile picture updated",
      profilePicture: imageUrl
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};