module.exports = (req, res, next) => {
  const { fingerprintHash } = req.body;

  if (!fingerprintHash) {
    return res.status(400).json({ error: "Fingerprint hash is required" });
  }

  // Basic validation - in a real app, you'd want more robust validation
  if (typeof fingerprintHash !== "string" || fingerprintHash.length < 10) {
    return res.status(400).json({ error: "Invalid fingerprint hash format" });
  }

  next();
};
