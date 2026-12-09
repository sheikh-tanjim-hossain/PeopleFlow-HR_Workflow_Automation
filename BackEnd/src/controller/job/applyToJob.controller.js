const fs = require("fs");
const mongoose = require("mongoose");
const ApiResponse = require("../../utils/apiResponse");
const JobModel = require("../../model/jobModel");
const JobApplicationModel = require("../../model/jobApplicationModel");
const { extractTextFromPdf } = require("../../service/pdf.service");
const { evaluateCandidateFit } = require("../../service/gemini.service");

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * POST /api/v1/jobs/:jobId/apply
 * Public endpoint: validates applicant inputs & PDF CV, extracts text, scores fit (0-100) via Gemini, and stores application.
 */
async function applyToJobController(req, res) {
  const uploadedFilePath = req.file?.path || null;

  const cleanupUploadedCv = async () => {
    if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
      try {
        await fs.promises.unlink(uploadedFilePath);
      } catch (cleanupErr) {
        console.error("Failed to remove temporary CV file:", cleanupErr.message);
      }
    }
  };

  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      await cleanupUploadedCv();
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Invalid vacancy ID",
            null,
            `Invalid ID: ${jobId}`,
          ),
        );
    }

    if (!req.file || !uploadedFilePath) {
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Please upload your CV as a PDF file",
            null,
            "Missing CV file",
          ),
        );
    }

    const applicantName = cleanString(req.body?.applicantName);
    const applicantEmail = cleanString(req.body?.applicantEmail).toLowerCase();
    const applicantPhone = cleanString(req.body?.applicantPhone).slice(0, 30);
    const coverNote = cleanString(req.body?.coverNote).slice(0, 2000);

    if (!applicantName || applicantName.length < 2) {
      await cleanupUploadedCv();
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Full name must be at least 2 characters",
            null,
            "Validation failed",
          ),
        );
    }

    if (!applicantEmail || !EMAIL_REGEX.test(applicantEmail)) {
      await cleanupUploadedCv();
      return res
        .status(400)
        .json(
          new ApiResponse(
            400,
            "Please provide a valid email address",
            null,
            "Validation failed",
          ),
        );
    }

    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);

    const job = await JobModel.findOne({
      _id: jobId,
      status: "Open",
      applicationDeadline: { $gte: todayStart },
    })
      .populate("role", "title responsibility description")
      .lean();

    if (!job) {
      await cleanupUploadedCv();
      return res
        .status(404)
        .json(
          new ApiResponse(
            404,
            "This vacancy is closed or no longer accepting applications",
            null,
            "Job not open",
          ),
        );
    }

    // Check duplicate application BEFORE calling AI to save quota & prevent duplicate uploads
    const existingApplication = await JobApplicationModel.findOne({
      job: jobId,
      applicantEmail,
    })
      .select("_id")
      .lean();

    if (existingApplication) {
      await cleanupUploadedCv();
      return res
        .status(409)
        .json(
          new ApiResponse(
            409,
            "You have already submitted an application for this vacancy with this email address.",
            null,
            "Duplicate application",
          ),
        );
    }

    // 1. Extract readable text from PDF
    const extractedCvText = await extractTextFromPdf(uploadedFilePath);

    // 2. Evaluate candidate fit (0-100) against vacancy using Gemini
    const { fitScore, aiEvaluation } = await evaluateCandidateFit({
      job,
      cvText: extractedCvText,
      coverNote,
    });

    // 3. Persist application & CV location in MongoDB
    const normalizedCvPath = uploadedFilePath.replace(/\\/g, "/");

    const application = await JobApplicationModel.create({
      job: jobId,
      applicantName,
      applicantEmail,
      applicantPhone,
      coverNote,
      cvPath: normalizedCvPath,
      extractedCvText,
      fitScore,
      aiEvaluation,
    });

    return res.status(201).json(
      new ApiResponse(
        201,
        "CV submitted successfully",
        {
          applicationId: application._id,
          jobId: job._id,
          jobTitle: job.title,
          applicantName: application.applicantName,
          applicantEmail: application.applicantEmail,
          createdAt: application.createdAt,
        },
        null,
      ),
    );
  } catch (err) {
    await cleanupUploadedCv();

    if (err.code === 11000) {
      return res
        .status(409)
        .json(
          new ApiResponse(
            409,
            "You have already submitted an application for this vacancy with this email address.",
            null,
            "Duplicate application",
          ),
        );
    }

    if (err.cause) {
      console.error("Gemini evaluation error:", err.cause.message || err.cause);
    }

    const isValidationError =
      err.name === "ValidationError" || err.name === "CastError";
    const statusCode = err.statusCode || (isValidationError ? 400 : 500);

    return res
      .status(statusCode)
      .json(
        new ApiResponse(
          statusCode,
          statusCode < 500 || err.statusCode
            ? err.message
            : "Failed to process job application",
          null,
          err.message,
        ),
      );
  }
}

module.exports = applyToJobController;
