// External imports
const jwt = require("jsonwebtoken");
// internal imports
const ApiResponse = require("../utils/apiResponse");

function authenticationMiddleware(req, res, next, arr = []) {
  try {
    const token = req.signedCookies[process.env.APP_NAME];

    if (!token) {
      return res
        .status(401)
        .json(
          new ApiResponse(
            401,
            "Authentication failed. Please login again",
            null,
            "JWT token missing",
          ),
        );
    }

    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);

    // JWT verification
    if (decodedToken && decodedToken._id) {
      req.jwt = decodedToken;

      if (arr.length === 0) {
        return next();
      } else {
        // authorization
        for (let i = 0; i < arr.length; i++) {
          const item = arr[i];
          const firstFieldName = Object.keys(item)[0];

          if (decodedToken[firstFieldName] === item[firstFieldName]) {
            return next();
          }
        }
        // authorization failed
        return res
          .status(401)
          .json(
            new ApiResponse(
              401,
              "Access Denied. Unauthorized access. Your are not cleared to access this resource",
              null,
              "Authorization Failed",
            ),
          );
      }
    } else {
      // cookie not found
      return res
        .status(401)
        .json(
          new ApiResponse(
            401,
            "Authentication failed. Please login again",
            null,
            "JWT verification failed",
          ),
        );
    }
  } catch (err) {
    return res
      .status(401)
      .json(
        new ApiResponse(
          401,
          "Authentication failed. Please login again",
          null,
          err.message,
        ),
      );
  }
}

module.exports = authenticationMiddleware;
