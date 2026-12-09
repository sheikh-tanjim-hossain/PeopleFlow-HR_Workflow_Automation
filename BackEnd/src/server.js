// external imports
const http = require("http");
const os = require("os");
require("dotenv").config();

// Internal Exports
const app = require("./app");
const connectToDB = require("./config/config.db");
const initSocket = require("./socket/socket");

function getLocalIpAddress() {
  const interfaces = os.networkInterfaces();
  for (const entries of Object.values(interfaces)) {
    for (const entry of entries || []) {
      if (entry.family === "IPv4" && !entry.internal) {
        return entry.address;
      }
    }
  }
  return "127.0.0.1";
}

// initialize DB
connectToDB();

// create HTTP server & initialize Socket.IO
const server = http.createServer(app);
initSocket(server);

const PORT = process.env.PORT_NUMBER || process.env.PORT || 5000;

// initialize server
server.listen(PORT, () => {
  const addr = server.address();
  const activePort = typeof addr === "object" && addr ? addr.port : PORT;
  const externalUrl = (
    process.env.BASE_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");

  if (externalUrl) {
    let domain = externalUrl;
    try {
      domain = new URL(externalUrl).hostname;
    } catch {
      // keep raw value if not a full URL
    }
    console.log(
      `Backend Server running on ${domain}:${activePort} | Base API Endpoint: ${externalUrl}/api/v1`,
    );
  } else {
    const host = process.env.HOST || getLocalIpAddress();
    console.log(
      `Backend Server running at http://${host}:${activePort}/api/v1 (Local: http://localhost:${activePort}/api/v1)`,
    );
  }
});
