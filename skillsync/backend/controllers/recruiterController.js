const RecruiterProfile = require("../models/RecruiterProfile");

// GET /api/recruiters/profile
exports.getMyProfile = async (req, res) => {
  const profile = await RecruiterProfile.findOne({ user: req.user._id }).populate("user", "name email isVerified");
  if (!profile) return res.status(404).json({ message: "Profile not found" });
  res.json({ profile });
};

// PUT /api/recruiters/profile
exports.updateMyProfile = async (req, res) => {
  try {
    const { companyName, companyWebsite, companyDescription, industry } = req.body;
    const profile = await RecruiterProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    if (companyName !== undefined) profile.companyName = companyName;
    if (companyWebsite !== undefined) profile.companyWebsite = companyWebsite;
    if (companyDescription !== undefined) profile.companyDescription = companyDescription;
    if (industry !== undefined) profile.industry = industry;

    await profile.save();
    res.json({ profile });
  } catch (err) {
    res.status(500).json({ message: "Failed to update profile", error: err.message });
  }
};
