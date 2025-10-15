const express = require("express");
const router = express.Router();
const emergencyController = require("../controllers/emergencyController");
const auth = require("../middleware/auth");
const fingerprintMiddleware = require("../middleware/fingerprint");

// Update emergency information
router.post("/info", auth, emergencyController.updateEmergencyInfo);

// Get emergency information
router.get("/info", auth, emergencyController.getEmergencyInfo);

// Access emergency information via fingerprint
router.post(
  "/access",
  fingerprintMiddleware,
  emergencyController.accessViaFingerprint
);

module.exports = router;
