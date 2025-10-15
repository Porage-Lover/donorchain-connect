// server/server.js
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const config = require("./config/config");

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Initialize SQLite database
const db = new sqlite3.Database(
  path.join(__dirname, "../database.sqlite"),
  (err) => {
    if (err) {
      console.error("Error opening database", err);
    } else {
      console.log("Connected to SQLite database");
      require("./models/User").createTable(db);
      require("./models/Donor").createTable(db);
      require("./models/Recipient").createTable(db);
      require("./models/Match").createTable(db);
      require("./models/EmergencyInfo").createTable(db);
    }
  }
);

// Make db available to routes
app.use((req, res, next) => {
  req.db = db;
  next();
});

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/donors", require("./routes/donors"));
app.use("/api/recipients", require("./routes/recipients"));
app.use("/api/matches", require("./routes/matches"));
app.use("/api/emergency", require("./routes/emergency"));
app.use("/api/voice", require("./routes/voice"));

// Serve static files from the React app in production
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../client/build")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../client/build", "index.html"));
  });
}

module.exports = app;
