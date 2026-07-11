const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    techStack: [String],
    link: String,
  },
  { _id: false }
);

const educationSchema = new mongoose.Schema(
  {
    institution: String,
    degree: String,
    fieldOfStudy: String,
    startYear: Number,
    endYear: Number,
  },
  { _id: false }
);

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // 1 = beginner, 2 = intermediate, 3 = advanced. Used to weight match score.
    level: { type: Number, min: 1, max: 3, default: 2 },
    source: { type: String, enum: ["manual", "resume", "assessment"], default: "manual" },
  },
  { _id: false }
);

const studentProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    bio: { type: String, default: "" },
    careerGoal: { type: String, default: "" },
    skills: [skillSchema],
    education: [educationSchema],
    projects: [projectSchema],
    resumeUrl: { type: String, default: "" },
    resumeFileName: { type: String, default: "" },
    resumeText: { type: String, default: "" }, // raw extracted text, used for keyword suggestions
    assessmentScores: [
      {
        skill: String,
        score: Number, // percentage
        takenAt: { type: Date, default: Date.now },
      },
    ],
    profileCompleteness: { type: Number, default: 0 }, // 0-100, recalculated on save
  },
  { timestamps: true }
);

studentProfileSchema.methods.recalculateCompleteness = function () {
  let score = 0;
  if (this.bio) score += 10;
  if (this.careerGoal) score += 10;
  if (this.skills.length >= 3) score += 25;
  if (this.education.length >= 1) score += 15;
  if (this.projects.length >= 1) score += 20;
  if (this.resumeUrl) score += 20;
  this.profileCompleteness = Math.min(score, 100);
};

module.exports = mongoose.model("StudentProfile", studentProfileSchema);
