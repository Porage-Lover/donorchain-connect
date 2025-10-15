// server/controllers/donorController.js
const blockchainUtils = require("../utils/blockchain");

// Register as a donor
exports.registerDonor = async (req, res) => {
  const { name, bloodType, organType, consentGiven } = req.body;
  const userId = req.user.id;
  const db = req.db;

  try {
    // Check if user already registered as donor
    db.get(
      "SELECT * FROM donors WHERE user_id = ?",
      [userId],
      async (err, donor) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        if (donor) {
          return res
            .status(400)
            .json({ error: "User already registered as donor" });
        }

        // Register on blockchain
        let blockchainTx = null;
        try {
          blockchainTx = await blockchainUtils.registerDonor(
            userId.toString(),
            name,
            bloodType,
            organType
          );
        } catch (blockchainError) {
          console.error("Blockchain error:", blockchainError);
          // Continue without blockchain for demo purposes
        }

        // Save to database
        db.run(
          "INSERT INTO donors (user_id, name, blood_type, organ_type, consent_given, blockchain_tx) VALUES (?, ?, ?, ?, ?, ?)",
          [
            userId,
            name,
            bloodType,
            organType,
            consentGiven ? 1 : 0,
            blockchainTx,
          ],
          function (err) {
            if (err) {
              return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
              id: this.lastID,
              userId,
              name,
              bloodType,
              organType,
              consentGiven: !!consentGiven,
              blockchainTx,
            });
          }
        );
      }
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get donor information
exports.getDonorInfo = (req, res) => {
  const userId = req.user.id;
  const db = req.db;

  db.get("SELECT * FROM donors WHERE user_id = ?", [userId], (err, donor) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (!donor) {
      return res.status(404).json({ error: "Donor not found" });
    }

    res.json(donor);
  });
};

// Update donor consent
exports.updateConsent = (req, res) => {
  const { consentGiven } = req.body;
  const userId = req.user.id;
  const db = req.db;

  db.run(
    "UPDATE donors SET consent_given = ? WHERE user_id = ?",
    [consentGiven ? 1 : 0, userId],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: "Donor not found" });
      }

      res.json({ success: true, consentGiven: !!consentGiven });
    }
  );
};

// Generate digital donor card
exports.generateDonorCard = (req, res) => {
  const userId = req.user.id;
  const db = req.db;

  db.get(
    `SELECT d.*, u.username, u.email 
         FROM donors d 
         JOIN users u ON d.user_id = u.id 
         WHERE d.user_id = ?`,
    [userId],
    (err, donor) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!donor) {
        return res.status(404).json({ error: "Donor not found" });
      }

      // Get emergency info
      db.get(
        "SELECT * FROM emergency_info WHERE user_id = ?",
        [userId],
        (err, emergencyInfo) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }

          // Generate card data
          const cardData = {
            id: donor.id,
            name: donor.name,
            bloodType: donor.blood_type,
            organType: donor.organ_type,
            username: donor.username,
            email: donor.email,
            consentGiven: !!donor.consent_given,
            emergencyInfo: emergencyInfo || {},
            qrCode: `DONORCHAIN:${donor.id}:${userId}`,
            createdAt: donor.created_at,
          };

          res.json(cardData);
        }
      );
    }
  );
};
