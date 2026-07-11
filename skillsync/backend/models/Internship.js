const mongoose = require("mongoose");

const requiredSkillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // weight lets recruiters mark some skills as more critical than others (1-3)
    weight: { type: Number, min: 1, max: 3, default: 2 },
    mandatory: { type: Boolean, default: false },
  },
  { _id: false }
);

const internshipSchema = new mongoose.Schema(
  {
    recruiter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    requiredSkills: { type: [requiredSkillSchema], validate: (v) => v.length > 0 },
    location: { type: String, default: "Remote" },
    mode: { type: String, enum: ["remote", "onsite", "hybrid"], default: "remote" },
    duration: { type: String, default: "3 months" },
    stipend: { type: Number, default: 0 },
    openings: { type: Number, default: 1 },
    status: { type: String, enum: ["open", "closed"], default: "open" },
    applicationDeadline: { type: Date },
  },
  { timestamps: true }
);

internshipSchema.index({ title: "text", description: "text" });

module.exports = mongoose.model("Internship", internshipSchema);
