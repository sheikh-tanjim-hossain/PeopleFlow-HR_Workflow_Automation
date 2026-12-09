function normalizeOrigin(url) {
  return String(url || "")
    .trim()
    .replace(/\/+$/, "");
}

function getAllowedOrigins() {
  const raw = process.env.FRONT_END_ADDRESS || "";
  return raw
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);
}

function isOriginAllowed(requestOrigin) {
  if (!requestOrigin) {
    return true;
  }
  const normalizedRequest = normalizeOrigin(requestOrigin);
  const allowedOrigins = getAllowedOrigins();
  return allowedOrigins.includes(normalizedRequest);
}

function getCookieOptions(req, includeMaxAge = false) {
  const isHttpsDeployment = Boolean(
    process.env.RENDER ||
      process.env.NODE_ENV === "production" ||
      req?.secure ||
      req?.headers?.["x-forwarded-proto"] === "https" ||
      getAllowedOrigins().some((origin) => origin.startsWith("https://")),
  );

  const options = {
    signed: true,
    httpOnly: true,
    secure: isHttpsDeployment,
    sameSite: isHttpsDeployment ? "none" : "lax",
  };

  if (includeMaxAge) {
    options.maxAge = Number(process.env.SESSION_EXPIRE) * 1000;
  }

  return options;
}

module.exports = {
  normalizeOrigin,
  getAllowedOrigins,
  isOriginAllowed,
  getCookieOptions,
};
