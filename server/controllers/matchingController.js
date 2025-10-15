const matchingUtils = require("../utils/matching");

// Register as a recipient
exports.registerRecipient = (req, res) => {
  const { name, bloodType, organNeeded, urgencyLevel, location } = req.body;
  const userId = req.user.id;
  const db = req.db;

  db.run(
    "INSERT INTO recipients (user_id, name, blood_type, organ_needed, urgency_level, location) VALUES (?, ?, ?, ?, ?, ?)",
    [userId, name, bloodType, organNeeded, urgencyLevel, location],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const recipientId = this.lastID;

      res.status(201).json({
        id: recipientId,
        userId,
        name,
        bloodType,
        organNeeded,
        urgencyLevel,
        location,
      });

      // Trigger matching algorithm
      matchingUtils.findMatches(db, recipientId);
    }
  );
};

// Get recipient information
exports.getRecipientInfo = (req, res) => {
  const userId = req.user.id;
  const db = req.db;

  db.get(
    "SELECT * FROM recipients WHERE user_id = ?",
    [userId],
    (err, recipient) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!recipient) {
        return res.status(404).json({ error: "Recipient not found" });
      }

      res.json(recipient);
    }
  );
};

// Update recipient urgency
exports.updateUrgency = (req, res) => {
  const { urgencyLevel } = req.body;
  const userId = req.user.id;
  const db = req.db;

  db.run(
    "UPDATE recipients SET urgency_level = ? WHERE user_id = ?",
    [urgencyLevel, userId],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: "Recipient not found" });
      }

      res.json({ success: true, urgencyLevel });

      // Get recipient ID
      db.get(
        "SELECT id FROM recipients WHERE user_id = ?",
        [userId],
        (err, recipient) => {
          if (!err && recipient) {
            // Re-run matching algorithm
            matchingUtils.findMatches(db, recipient.id);
          }
        }
      );
    }
  );
};

// Get matches for a recipient
exports.getMatches = (req, res) => {
  const userId = req.user.id;
  const db = req.db;

  // Get recipient ID
  db.get(
    "SELECT id FROM recipients WHERE user_id = ?",
    [userId],
    (err, recipient) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!recipient) {
        return res.status(404).json({ error: "Recipient not found" });
      }

      // Get matches
      db.all(
        `SELECT m.*, d.name as donor_name, d.blood_type as donor_blood_type, d.organ_type as donor_organ_type
             FROM matches m
             JOIN donors d ON m.donor_id = d.id
             WHERE m.recipient_id = ?
             ORDER BY m.match_score DESC`,
        [recipient.id],
        (err, matches) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }

          res.json(matches);
        }
      );
    }
  );
};
