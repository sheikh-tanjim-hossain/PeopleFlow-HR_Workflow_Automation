const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const ApiResponse = require("../utils/apiResponse");

const cvUploadDirectory = path.join("uploads", "cv");

if (!fs.existsSync(cvUploadDirectory)) {
  fs.mkdirSync(cvUploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, cvUploadDirectory);
  },
  filename: (req, file, cb) => {
    const uniqueId = crypto.randomUUID
      ? crypto.randomUUID()
      : `${Math.round(Math.random() * 1e9)}`;
    cb(null, `${Date.now()}-${uniqueId}.pdf`);
  },
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || "").toLowerCase();
  const isPdfMime = file.mimetype === "application/pdf";

  if (isPdfMime && ext === ".pdf") {
    cb(null, true);
  } else {
    cb(new Error("Only PDF files (.pdf) are allowed for CV upload."));
  }
};

const cvUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
  },
});

const handleCvUpload = (req, res, next) => {
  cvUpload.single("cv")(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      const message =
        err.code === "LIMIT_FILE_SIZE"
          ? "CV PDF must be smaller than 5MB."
          : err.message || "CV upload error.";
      return res
        .status(400)
        .json(new ApiResponse(400, message, null, err.message));
    } else if (err) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            err.message || "Invalid CV file.",
            null,
            err.message,
          ),
        );
    }

    next();
  });
};

module.exports = {
  cvUpload,
  handleCvUpload,
};
