// server/config/config.js
module.exports = {
  port: 3001,
  jwtSecret: "your_jwt_secret_key_for_donor_chain_connect",
  jwtExpiration: "24h",
  blockchainProvider: "http://127.0.0.1:7545", // Ganache default
};
