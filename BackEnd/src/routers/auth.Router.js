// external imports
const express = require("express");

// Internal Imports
const authMiddleware = require("../middleware/auth.middleware");
const upload = require("../middleware/image.upload.middleware");
const createAccountController = require("../controller/auth/createAccount.controller");
const loginController = require("../controller/auth/login.controller");
const authVarifyController = require("../controller/auth/authVarify.controller");
const logoutController = require("../controller/auth/logout.controller");

// Set router
const router = express.Router();

/**
 * URL ROUTE = baseurl/auth
 */

/**
 * Create account (supports multipart/form-data with image upload or JSON)
 */
router.post(
  "/createaccount",
  (req, res, next) => {
    authMiddleware(req, res, next, [{ role: "hr" }]);
  },
  upload.handleImageUpload,
  createAccountController,
);

/**
 * Login
 */
router.post("/login", loginController);

/*
 * Varify
 */
router.get("/varify", authMiddleware, authVarifyController);

/**
 * Logout
 */

router.post("/logout", logoutController);
module.exports = router;
