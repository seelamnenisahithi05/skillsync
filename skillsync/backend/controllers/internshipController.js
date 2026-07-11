const Internship = require("../models/Internship");
const Application = require("../models/Application");

// POST /api/internships  (recruiter only, verified)
exports.createInternship = async (req, res) => {
  try {
    const { title, description, requiredSkills, location, mode, duration, stipend, openings, applicationDeadline } =
      req.body;

    if (!title || !description || !Array.isArray(requiredSkills) || requiredSkills.length === 0) {
      return res.status(400).json({ message: "Title, description, and at least one required skill are needed" });
    }

    const internship = await Internship.create({
      recruiter: req.user._id,
      title,
      description,
      requiredSkills,
      location,
      mode,
      duration,
      stipend,
      openings,
      applicationDeadline,
    });

    res.status(201).json({ internship });
  } catch (err) {
    res.status(500).json({ message: "Failed to create internship", error: err.message });
  }
};

// PUT /api/internships/:id  (owning recruiter only)
exports.updateInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) return res.status(404).json({ message: "Internship not found" });
    if (internship.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You do not own this internship posting" });
    }

    const fields = [
      "title", "description", "requiredSkills", "location", "mode",
      "duration", "stipend", "openings", "status", "applicationDeadline",
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) internship[f] = req.body[f];
    });

    await internship.save();
    res.json({ internship });
  } catch (err) {
    res.status(500).json({ message: "Failed to update internship", error: err.message });
  }
};

// DELETE /api/internships/:id  (owning recruiter only)
exports.deleteInternship = async (req, res) => {
  const internship = await Internship.findById(req.params.id);
  if (!internship) return res.status(404).json({ message: "Internship not found" });
  if (internship.recruiter.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "You do not own this internship posting" });
  }
  await Application.deleteMany({ internship: internship._id });
  await internship.deleteOne();
  res.json({ message: "Internship deleted" });
};

// GET /api/internships  (public: list + filter/search)
exports.listInternships = async (req, res) => {
  try {
    const { q, skill, location, mode, status = "open" } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (location) filter.location = new RegExp(location, "i");
    if (mode) filter.mode = mode;
    if (skill) filter["requiredSkills.name"] = new RegExp(skill, "i");
    if (q) filter.$text = { $search: q };

    const internships = await Internship.find(filter)
      .populate("recruiter", "name")
      .sort({ createdAt: -1 });
    res.json({ internships });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch internships", error: err.message });
  }
};

// GET /api/internships/:id  (public detail view)
exports.getInternship = async (req, res) => {
  const internship = await Internship.findById(req.params.id).populate("recruiter", "name");
  if (!internship) return res.status(404).json({ message: "Internship not found" });
  res.json({ internship });
};

// GET /api/internships/mine/list  (recruiter: internships they posted)
exports.getMyInternships = async (req, res) => {
  const internships = await Internship.find({ recruiter: req.user._id }).sort({ createdAt: -1 });
  const withCounts = await Promise.all(
    internships.map(async (i) => {
      const applicantCount = await Application.countDocuments({ internship: i._id });
      return { ...i.toObject(), applicantCount };
    })
  );
  res.json({ internships: withCounts });
};
