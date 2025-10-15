const createTable = (db) => {
  db.run(`CREATE TABLE IF NOT EXISTS donors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        name TEXT,
        blood_type TEXT,
        organ_type TEXT,
        consent_given BOOLEAN DEFAULT 0,
        blockchain_tx TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`);
};

module.exports = {
  createTable,
};
