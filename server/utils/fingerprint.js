const crypto = require("crypto");

// Generate a hash from fingerprint data
exports.hashFingerprint = (fingerprintData) => {
  // In a real app, you would use a more sophisticated fingerprint processing algorithm
  // For this demo, we'll just hash the data
  return crypto.createHash("sha256").update(fingerprintData).digest("hex");
};

// Validate fingerprint hash format
exports.validateFingerprintHash = (hash) => {
  // Basic validation - in a real app, you'd want more robust validation
  return (
    typeof hash === "string" && hash.length === 64 && /^[0-9a-f]+$/i.test(hash)
  );
};
