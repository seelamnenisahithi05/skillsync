const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  listUsers,
  verifyRecruiter,
  toggleUserActive,
  getPlatformStats,
} = require("../controllers/adminController");

router.use(protect, authorize("admin"));

router.get("/users", listUsers);
router.put("/users/:id/verify", verifyRecruiter);
router.put("/users/:id/deactivate", toggleUserActive);
router.get("/stats", getPlatformStats);

module.exports = router;
