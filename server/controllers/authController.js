const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const config = require("../config/config");

// Register a new user
exports.register = async (req, res) => {
  const { username, password, email, fingerprintHash } = req.body;
  const db = req.db;

  try {
    // Check if user already exists
    db.get(
      "SELECT * FROM users WHERE username = ? OR email = ? OR fingerprint_hash = ?",
      [username, email, fingerprintHash],
      async (err, user) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        if (user) {
          return res.status(400).json({ error: "User already exists" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        db.run(
          "INSERT INTO users (username, password, email, fingerprint_hash) VALUES (?, ?, ?, ?)",
          [username, hashedPassword, email, fingerprintHash],
          function (err) {
            if (err) {
              return res.status(500).json({ error: err.message });
            }

            // Create and return JWT
            const token = jwt.sign({ id: this.lastID }, config.jwtSecret, {
              expiresIn: config.jwtExpiration,
            });

            res.status(201).json({
              token,
              user: {
                id: this.lastID,
                username,
                email,
              },
            });
          }
        );
      }
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Login user
exports.login = async (req, res) => {
  const { username, password } = req.body;
  const db = req.db;

  try {
    db.get(
      "SELECT * FROM users WHERE username = ?",
      [username],
      async (err, user) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        if (!user) {
          return res.status(401).json({ error: "Invalid credentials" });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
          return res.status(401).json({ error: "Invalid credentials" });
        }

        // Create and return JWT
        const token = jwt.sign({ id: user.id }, config.jwtSecret, {
          expiresIn: config.jwtExpiration,
        });

        res.json({
          token,
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
          },
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get user data
exports.getUser = (req, res) => {
  const db = req.db;

  db.get(
    "SELECT id, username, email, created_at FROM users WHERE id = ?",
    [req.user.id],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json(user);
    }
  );
};

// Fingerprint authentication
exports.fingerprintAuth = (req, res) => {
  const { fingerprintHash } = req.body;
  const db = req.db;

  db.get(
    "SELECT id, username, email FROM users WHERE fingerprint_hash = ?",
    [fingerprintHash],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      // Get emergency info
      db.get(
        "SELECT * FROM emergency_info WHERE user_id = ?",
        [user.id],
        (err, info) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }

          // Create and return JWT
          const token = jwt.sign({ id: user.id }, config.jwtSecret, {
            expiresIn: config.jwtExpiration,
          });

          res.json({
            token,
            user,
            emergencyInfo: info || {},
          });
        }
      );
    }
  );
};
