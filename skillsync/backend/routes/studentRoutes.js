const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const { uploadResume } = require("../middleware/upload");
const {
  getMyProfile,
  updateMyProfile,
  uploadResume: uploadResumeHandler,
  getRecommendations,
  getRoadmapForInternship,
  getMyApplications,
} = require("../controllers/studentController");

router.use(protect, authorize("student"));

router.get("/profile", getMyProfile);
router.put("/profile", updateMyProfile);
router.post("/resume", uploadResume.single("resume"), uploadResumeHandler);
router.get("/recommendations", getRecommendations);
router.get("/roadmap/:internshipId", getRoadmapForInternship);
router.get("/applications", getMyApplications);

module.exports = router;
