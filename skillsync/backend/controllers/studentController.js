const fs = require("fs");
const path = require("path");
const StudentProfile = require("../models/StudentProfile");
const Internship = require("../models/Internship");
const Application = require("../models/Application");
const { rankInternshipsForStudent, computeMatchScore } = require("../utils/matchingEngine");
const { generateRoadmap } = require("../utils/learningRoadmap");
const { extractSkillsFromText } = require("../utils/skillExtractor");

// GET /api/students/profile
exports.getMyProfile = async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id }).populate("user", "name email");
  if (!profile) return res.status(404).json({ message: "Profile not found" });
  res.json({ profile });
};

// PUT /api/students/profile
exports.updateMyProfile = async (req, res) => {
  try {
    const { bio, careerGoal, education, projects, skills } = req.body;
    const profile = await StudentProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    if (bio !== undefined) profile.bio = bio;
    if (careerGoal !== undefined) profile.careerGoal = careerGoal;
    if (Array.isArray(education)) profile.education = education;
    if (Array.isArray(projects)) profile.projects = projects;
    if (Array.isArray(skills)) {
      profile.skills = skills.map((s) => ({
        name: s.name,
        level: s.level || 2,
        source: s.source || "manual",
      }));
    }
    profile.recalculateCompleteness();
    await profile.save();
    res.json({ profile });
  } catch (err) {
    res.status(500).json({ message: "Failed to update profile", error: err.message });
  }
};

// POST /api/students/resume  (multipart/form-data, field name "resume")
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No resume file uploaded" });

    const profile = await StudentProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    // Clean up old resume file if present
    if (profile.resumeUrl) {
      const oldPath = path.join(__dirname, "..", profile.resumeUrl);
      fs.unlink(oldPath, () => {});
    }

    profile.resumeUrl = `/uploads/resumes/${req.file.filename}`;
    profile.resumeFileName = req.file.originalname;

    // Best-effort text extraction for PDF resumes to power skill suggestions
    let suggestedSkills = [];
    if (req.file.mimetype === "application/pdf") {
      try {
        const pdfParse = require("pdf-parse");
        const dataBuffer = fs.readFileSync(req.file.path);
        const parsed = await pdfParse(dataBuffer);
        profile.resumeText = parsed.text.slice(0, 20000); // cap stored text
        suggestedSkills = extractSkillsFromText(parsed.text);
      } catch (parseErr) {
        console.warn("PDF parse failed:", parseErr.message);
      }
    }

    profile.recalculateCompleteness();
    await profile.save();

    res.json({
      message: "Resume uploaded successfully",
      resumeUrl: profile.resumeUrl,
      suggestedSkills, // frontend can prompt: "Add these detected skills to your profile?"
    });
  } catch (err) {
    res.status(500).json({ message: "Resume upload failed", error: err.message });
  }
};

// GET /api/students/recommendations
// Ranks all open internships against the student's current skill set
exports.getRecommendations = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    const internships = await Internship.find({ status: "open" }).populate(
      "recruiter",
      "name"
    );
    const alreadyApplied = await Application.find({ student: req.user._id }).select("internship");
    const appliedIds = new Set(alreadyApplied.map((a) => a.internship.toString()));

    const ranked = rankInternshipsForStudent(profile.skills, internships).map((r) => ({
      internship: r.internship,
      score: r.score,
      matchedSkills: r.matchedSkills,
      missingSkills: r.missingSkills,
      alreadyApplied: appliedIds.has(r.internship._id.toString()),
    }));

    res.json({ recommendations: ranked });
  } catch (err) {
    res.status(500).json({ message: "Failed to generate recommendations", error: err.message });
  }
};

// GET /api/students/roadmap/:internshipId
// Personalized learning roadmap for the skill gaps against one specific internship
exports.getRoadmapForInternship = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ user: req.user._id });
    const internship = await Internship.findById(req.params.internshipId);
    if (!internship) return res.status(404).json({ message: "Internship not found" });

    const { score, missingSkills } = computeMatchScore(profile.skills, internship.requiredSkills);
    const roadmap = generateRoadmap(missingSkills);

    res.json({ score, missingSkills, roadmap });
  } catch (err) {
    res.status(500).json({ message: "Failed to generate roadmap", error: err.message });
  }
};

// GET /api/students/applications
exports.getMyApplications = async (req, res) => {
  const applications = await Application.find({ student: req.user._id })
    .populate({ path: "internship", populate: { path: "recruiter", select: "name" } })
    .sort({ createdAt: -1 });
  res.json({ applications });
};
