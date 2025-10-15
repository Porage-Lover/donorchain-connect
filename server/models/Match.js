const createTable = (db) => {
  db.run(`CREATE TABLE IF NOT EXISTS matches (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        donor_id INTEGER,
        recipient_id INTEGER,
        match_score REAL,
        status TEXT,
        blockchain_tx TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (donor_id) REFERENCES donors (id),
        FOREIGN KEY (recipient_id) REFERENCES recipients (id)
    )`);
};

module.exports = {
  createTable,
};
