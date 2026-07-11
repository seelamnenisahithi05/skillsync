const Application = require("../models/Application");
const Internship = require("../models/Internship");
const StudentProfile = require("../models/StudentProfile");
const Notification = require("../models/Notification");
const { computeMatchScore, rankApplicantsForInternship } = require("../utils/matchingEngine");

// POST /api/applications/:internshipId  (student only)
exports.applyToInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.internshipId);
    if (!internship) return res.status(404).json({ message: "Internship not found" });
    if (internship.status !== "open") {
      return res.status(400).json({ message: "This internship is no longer accepting applications" });
    }

    const existing = await Application.findOne({ student: req.user._id, internship: internship._id });
    if (existing) return res.status(409).json({ message: "You have already applied to this internship" });

    const profile = await StudentProfile.findOne({ user: req.user._id });
    const { score, matchedSkills, missingSkills } = computeMatchScore(profile.skills, internship.requiredSkills);

    const application = await Application.create({
      student: req.user._id,
      internship: internship._id,
      matchScore: score,
      matchedSkills,
      missingSkills,
      statusHistory: [{ status: "applied", note: "Application submitted" }],
    });

    await Notification.create({
      user: internship.recruiter,
      type: "application_status",
      message: `${req.user.name} applied to "${internship.title}" (match score: ${score}%)`,
      link: `/recruiter/internships/${internship._id}/applicants`,
    });

    res.status(201).json({ application });
  } catch (err) {
    res.status(500).json({ message: "Failed to submit application", error: err.message });
  }
};

// PUT /api/applications/:id/withdraw  (student only, own application)
exports.withdrawApplication = async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) return res.status(404).json({ message: "Application not found" });
  if (application.student.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "This is not your application" });
  }
  application.status = "withdrawn";
  application.statusHistory.push({ status: "withdrawn", note: "Withdrawn by student" });
  await application.save();
  res.json({ application });
};

// GET /api/applications/internship/:internshipId  (owning recruiter only, ranked by match score)
exports.getApplicantsForInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.internshipId);
    if (!internship) return res.status(404).json({ message: "Internship not found" });
    if (internship.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You do not own this internship posting" });
    }

    const applications = await Application.find({ internship: internship._id })
      .populate("student", "name email")
      .sort({ matchScore: -1 });

    res.json({ applications });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch applicants", error: err.message });
  }
};

// PUT /api/applications/:id/status  (owning recruiter only)
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const allowed = ["applied", "shortlisted", "rejected", "selected"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${allowed.join(", ")}` });
    }

    const application = await Application.findById(req.params.id).populate("internship");
    if (!application) return res.status(404).json({ message: "Application not found" });
    if (application.internship.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You do not own this internship posting" });
    }

    application.status = status;
    application.statusHistory.push({ status, note: note || "" });
    await application.save();

    await Notification.create({
      user: application.student,
      type: "application_status",
      message: `Your application for "${application.internship.title}" is now: ${status}`,
      link: `/student/applications`,
    });

    res.json({ application });
  } catch (err) {
    res.status(500).json({ message: "Failed to update application status", error: err.message });
  }
};
