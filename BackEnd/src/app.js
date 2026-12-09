// external imports
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

// internal imports
const authMiddleware = require("./middleware/auth.middleware");
const hrRouter = require("./routers/hr.Router");
const authRouter = require("./routers/auth.Router");
const ApiResponse = require("./utils/apiResponse");
const { isOriginAllowed } = require("./utils/corsConfig");
const testRouter = require("./routers/testRouter");
const employeeRouter = require("./routers/employee.Router");
const messageRouter = require("./routers/message.Router");
const jobRouter = require("./routers/job.Router");

// initialize the server
const app = express();
app.set("trust proxy", 1);

// Middleware
app.use((req, res, next) => {
  const clientOrigin = req.headers.origin || req.headers.referer || "direct/no-origin";
  const clientIp =
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.socket?.remoteAddress ||
    req.ip;

  console.log(
    `[Incoming Client] Origin: ${clientOrigin} | IP: ${clientIp} | ${req.method} ${req.originalUrl}`,
  );
  next();
});

app.use(
  cors({
    origin: (requestOrigin, callback) => {
      if (isOriginAllowed(requestOrigin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${requestOrigin} not allowed by CORS`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());
app.use(cookieParser(process.env.COOKIE_SECRET));

/*
HR Routes
*/
app.use(
  `/api/v1/hr`,
  (req, res, next) => {
    authMiddleware(req, res, next, [{ role: "hr" }]);
  },
  hrRouter,
);

/**
 * Auth Router
 */
app.use("/api/v1/auth", authRouter);

/**
 *
 * Test route
 */

app.use("/api/v1/test", testRouter);

/**
 * Profile Router
 */

app.use("/api/v1/employee", authMiddleware, employeeRouter);

/**
 * Public Job Vacancies Router
 */
app.use("/api/v1/jobs", jobRouter);

/**
 * Messaging Router
 */

app.use("/api/v1/messages", authMiddleware, messageRouter);

/**
 * Expose Upload folder (restrict private CV uploads strictly to HR)
 */
app.use("/uploads/cv", (req, res, next) => {
  authMiddleware(req, res, next, [{ role: "hr" }]);
});
app.use("/uploads", express.static("uploads"));

/**
 * Global Error Handler
 */
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  res
    .status(statusCode)
    .json(new ApiResponse(false, "Operation Failed", null, err.message));
});

module.exports = app;
