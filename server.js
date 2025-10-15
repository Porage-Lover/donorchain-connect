// server.js (in project root)
const app = require("./server/server");
const PORT = process.env.PORT || 3001;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);

  // Get local IP for network access
  const { networkInterfaces } = require("os");
  const nets = networkInterfaces();
  let localIp = "127.0.0.1";

  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === "IPv4" && !net.internal) {
        localIp = net.address;
        break;
      }
    }
  }

  console.log(`Local network access: http://${localIp}:${PORT}`);
});
