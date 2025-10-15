const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const auth = require("../middleware/auth");
const fingerprintMiddleware = require("../middleware/fingerprint");

// Register a new user
router.post("/register", authController.register);

// Login user
router.post("/login", authController.login);

// Get user data
router.get("/user", auth, authController.getUser);

// Fingerprint authentication
router.post(
  "/fingerprint",
  fingerprintMiddleware,
  authController.fingerprintAuth
);

module.exports = router;
