const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  applyToInternship,
  withdrawApplication,
  updateApplicationStatus,
} = require("../controllers/applicationController");

router.post("/:internshipId", protect, authorize("student"), applyToInternship);
router.put("/:id/withdraw", protect, authorize("student"), withdrawApplication);
router.put("/:id/status", protect, authorize("recruiter"), updateApplicationStatus);

module.exports = router;
