const blockchainUtils = require("../utils/blockchain");

// Update emergency information
exports.updateEmergencyInfo = async (req, res) => {
  const { allergies, medicalHistory, emergencyContact, bloodType } = req.body;
  const userId = req.user.id;
  const db = req.db;

  try {
    // Update on blockchain
    let blockchainTx = null;
    try {
      blockchainTx = await blockchainUtils.updateEmergencyInfo(
        userId.toString(),
        allergies,
        medicalHistory,
        emergencyContact,
        bloodType
      );
    } catch (blockchainError) {
      console.error("Blockchain error:", blockchainError);
      // Continue without blockchain for demo purposes
    }

    // Check if emergency info exists
    db.get(
      "SELECT * FROM emergency_info WHERE user_id = ?",
      [userId],
      (err, info) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        if (info) {
          // Update existing record
          db.run(
            "UPDATE emergency_info SET allergies = ?, medical_history = ?, emergency_contact = ?, blood_type = ?, blockchain_tx = ? WHERE user_id = ?",
            [
              allergies,
              medicalHistory,
              emergencyContact,
              bloodType,
              blockchainTx,
              userId,
            ],
            function (err) {
              if (err) {
                return res.status(500).json({ error: err.message });
              }

              res.json({
                id: info.id,
                userId,
                allergies,
                medicalHistory,
                emergencyContact,
                bloodType,
                blockchainTx,
              });
            }
          );
        } else {
          // Create new record
          db.run(
            "INSERT INTO emergency_info (user_id, allergies, medical_history, emergency_contact, blood_type, blockchain_tx) VALUES (?, ?, ?, ?, ?, ?)",
            [
              userId,
              allergies,
              medicalHistory,
              emergencyContact,
              bloodType,
              blockchainTx,
            ],
            function (err) {
              if (err) {
                return res.status(500).json({ error: err.message });
              }

              res.status(201).json({
                id: this.lastID,
                userId,
                allergies,
                medicalHistory,
                emergencyContact,
                bloodType,
                blockchainTx,
              });
            }
          );
        }
      }
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get emergency information
exports.getEmergencyInfo = (req, res) => {
  const userId = req.user.id;
  const db = req.db;

  db.get(
    "SELECT * FROM emergency_info WHERE user_id = ?",
    [userId],
    (err, info) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!info) {
        return res
          .status(404)
          .json({ error: "Emergency information not found" });
      }

      res.json(info);
    }
  );
};

// Access emergency information via fingerprint
exports.accessViaFingerprint = (req, res) => {
  const { fingerprintHash } = req.body;
  const db = req.db;

  db.get(
    "SELECT id FROM users WHERE fingerprint_hash = ?",
    [fingerprintHash],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Get emergency info
      db.get(
        `SELECT e.*, d.blood_type, d.organ_type, d.consent_given 
             FROM emergency_info e 
             LEFT JOIN donors d ON e.user_id = d.user_id 
             WHERE e.user_id = ?`,
        [user.id],
        (err, info) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }

          if (!info) {
            return res
              .status(404)
              .json({ error: "Emergency information not found" });
          }

          res.json({
            userId: user.id,
            emergencyInfo: {
              allergies: info.allergies,
              medicalHistory: info.medical_history,
              emergencyContact: info.emergency_contact,
              bloodType: info.blood_type,
            },
            donorInfo: {
              isDonor: !!info.organ_type,
              bloodType: info.blood_type,
              organType: info.organ_type,
              consentGiven: !!info.consent_given,
            },
          });
        }
      );
    }
  );
};
