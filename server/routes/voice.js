const express = require("express");
const router = express.Router();
const voiceController = require("../controllers/voiceController");

// Process voice query
router.post("/query", voiceController.processQuery);

// Get all FAQ topics
router.get("/faq-topics", voiceController.getFaqTopics);

module.exports = router;
