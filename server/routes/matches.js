const express = require("express");
const router = express.Router();
const matchingController = require("../controllers/matchingController");
const auth = require("../middleware/auth");

// Register as a recipient
router.post("/recipients", auth, matchingController.registerRecipient);

// Get recipient information
router.get("/recipients", auth, matchingController.getRecipientInfo);

// Update recipient urgency
router.put("/recipients/urgency", auth, matchingController.updateUrgency);

// Get matches for a recipient
router.get("/", auth, matchingController.getMatches);

module.exports = router;
