const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const { getMyProfile, updateMyProfile } = require("../controllers/recruiterController");
const { getMyInternships } = require("../controllers/internshipController");

router.use(protect, authorize("recruiter"));

router.get("/profile", getMyProfile);
router.put("/profile", updateMyProfile);
router.get("/internships", getMyInternships);

module.exports = router;
