const express = require("express");
const router = express.Router();
const { protect, authorize, requireVerifiedRecruiter } = require("../middleware/auth");
const {
  createInternship,
  updateInternship,
  deleteInternship,
  listInternships,
  getInternship,
} = require("../controllers/internshipController");
const { getApplicantsForInternship } = require("../controllers/applicationController");

// Public browsing
router.get("/", listInternships);
router.get("/:id", getInternship);

// Recruiter-only management
router.post("/", protect, authorize("recruiter"), requireVerifiedRecruiter, createInternship);
router.put("/:id", protect, authorize("recruiter"), requireVerifiedRecruiter, updateInternship);
router.delete("/:id", protect, authorize("recruiter"), deleteInternship);
router.get("/:internshipId/applicants", protect, authorize("recruiter"), getApplicantsForInternship);

module.exports = router;
