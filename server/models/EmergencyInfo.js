const createTable = (db) => {
  db.run(`CREATE TABLE IF NOT EXISTS emergency_info (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        allergies TEXT,
        medical_history TEXT,
        emergency_contact TEXT,
        blood_type TEXT,
        blockchain_tx TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )`);
};

module.exports = {
  createTable,
};
