// external imports
const http = require("http");
require("dotenv").config();

// Internal Exports
const app = require("./app");
const connectToDB = require("./config/config.db");
const initSocket = require("./socket/socket");

// initialize DB
connectToDB();

// create HTTP server & initialize Socket.IO
const server = http.createServer(app);
initSocket(server);

// initialize server
server.listen(process.env.PORT_NUMBER, () => {
  console.log("Backend Server is running on port : " + process.env.PORT_NUMBER);
});
