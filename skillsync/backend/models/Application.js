const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    internship: { type: mongoose.Schema.Types.ObjectId, ref: "Internship", required: true },
    matchScore: { type: Number, required: true }, // 0-100 snapshot at time of application
    matchedSkills: [String],
    missingSkills: [String],
    status: {
      type: String,
      enum: ["applied", "shortlisted", "rejected", "selected", "withdrawn"],
      default: "applied",
    },
    statusHistory: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
        note: String,
      },
    ],
    recruiterNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

// A student can only apply once per internship
applicationSchema.index({ student: 1, internship: 1 }, { unique: true });

module.exports = mongoose.model("Application", applicationSchema);
