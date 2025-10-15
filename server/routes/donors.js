// server/routes/donors.js
const express = require("express");
const router = express.Router();
const donorController = require("../controllers/donorController");
const auth = require("../middleware/auth");

// Register as a donor
router.post("/", auth, donorController.registerDonor);

// Get donor information
router.get("/", auth, donorController.getDonorInfo);

// Update donor consent
router.put("/consent", auth, donorController.updateConsent);

// Generate digital donor card
router.get("/card", auth, donorController.generateDonorCard);

module.exports = router;
