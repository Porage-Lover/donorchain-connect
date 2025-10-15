// Find matches for a recipient
exports.findMatches = (db, recipientId) => {
  db.get(
    "SELECT * FROM recipients WHERE id = ?",
    [recipientId],
    (err, recipient) => {
      if (err || !recipient) {
        console.error("Error finding recipient:", err);
        return;
      }

      // Find compatible donors based on organ type and consent
      db.all(
        "SELECT * FROM donors WHERE organ_type = ? AND consent_given = 1",
        [recipient.organ_needed],
        (err, donors) => {
          if (err) {
            console.error("Error finding donors:", err);
            return;
          }

          // Check blood type compatibility and calculate match scores
          donors.forEach((donor) => {
            if (isBloodTypeCompatible(donor.blood_type, recipient.blood_type)) {
              const matchScore = calculateMatchScore(donor, recipient);

              // Check if match already exists
              db.get(
                "SELECT * FROM matches WHERE donor_id = ? AND recipient_id = ?",
                [donor.id, recipientId],
                (err, match) => {
                  if (err) {
                    console.error("Error checking existing match:", err);
                    return;
                  }

                  if (match) {
                    // Update existing match
                    db.run(
                      "UPDATE matches SET match_score = ? WHERE id = ?",
                      [matchScore, match.id],
                      (err) => {
                        if (err) {
                          console.error("Error updating match:", err);
                        }
                      }
                    );
                  } else {
                    // Create new match
                    db.run(
                      "INSERT INTO matches (donor_id, recipient_id, match_score, status) VALUES (?, ?, ?, ?)",
                      [donor.id, recipientId, matchScore, "pending"],
                      function (err) {
                        if (err) {
                          console.error("Error creating match:", err);
                        } else {
                          console.log(
                            `Match created: ${donor.id} -> ${recipientId} (Score: ${matchScore})`
                          );
                        }
                      }
                    );
                  }
                }
              );
            }
          });
        }
      );
    }
  );
};

// Check blood type compatibility
function isBloodTypeCompatible(donorType, recipientType) {
  // Blood type compatibility rules
  const compatibility = {
    "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    "O+": ["O+", "A+", "B+", "AB+"],
    "A-": ["A-", "A+", "AB-", "AB+"],
    "A+": ["A+", "AB+"],
    "B-": ["B-", "B+", "AB-", "AB+"],
    "B+": ["B+", "AB+"],
    "AB-": ["AB-", "AB+"],
    "AB+": ["AB+"],
  };

  return compatibility[donorType]?.includes(recipientType) || false;
}

// Calculate match score based on various factors
function calculateMatchScore(donor, recipient) {
  let score = 0;

  // Blood type exact match bonus
  if (donor.blood_type === recipient.blood_type) {
    score += 10;
  }

  // Urgency factor
  score += recipient.urgency_level * 5;

  // Add more matching criteria as needed

  return Math.min(score, 100); // Cap at 100
}
