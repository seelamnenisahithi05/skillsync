const User = require("../models/User");
const Internship = require("../models/Internship");
const Application = require("../models/Application");
const Notification = require("../models/Notification");

// GET /api/admin/users
exports.listUsers = async (req, res) => {
  const { role } = req.query;
  const filter = role ? { role } : {};
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ users });
};

// PUT /api/admin/users/:id/verify  (verify a recruiter account)
exports.verifyRecruiter = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  if (user.role !== "recruiter") return res.status(400).json({ message: "Only recruiter accounts require verification" });

  user.isVerified = true;
  await user.save();

  await Notification.create({
    user: user._id,
    type: "account",
    message: "Your recruiter account has been verified. You can now post internships.",
  });

  res.json({ message: "Recruiter verified", user });
};

// PUT /api/admin/users/:id/deactivate
exports.toggleUserActive = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  user.isActive = !user.isActive;
  await user.save();
  res.json({ message: `User ${user.isActive ? "activated" : "deactivated"}`, user });
};

// GET /api/admin/stats
exports.getPlatformStats = async (req, res) => {
  const [totalStudents, totalRecruiters, pendingRecruiters, totalInternships, openInternships, totalApplications, selected] =
    await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "recruiter" }),
      User.countDocuments({ role: "recruiter", isVerified: false }),
      Internship.countDocuments({}),
      Internship.countDocuments({ status: "open" }),
      Application.countDocuments({}),
      Application.countDocuments({ status: "selected" }),
    ]);

  const avgMatchScoreAgg = await Application.aggregate([
    { $group: { _id: null, avgScore: { $avg: "$matchScore" } } },
  ]);

  res.json({
    totalStudents,
    totalRecruiters,
    pendingRecruiters,
    totalInternships,
    openInternships,
    totalApplications,
    selected,
    avgMatchScore: avgMatchScoreAgg[0] ? Math.round(avgMatchScoreAgg[0].avgScore) : 0,
  });
};
