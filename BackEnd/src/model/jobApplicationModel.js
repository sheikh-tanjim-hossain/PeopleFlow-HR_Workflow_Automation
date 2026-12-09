const mongoose = require("mongoose");

const APPLICATION_STATUSES = [
  "Submitted",
  "Reviewed",
  "Shortlisted",
  "Rejected",
];

const jobApplicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "job",
      required: [true, "Job reference is required"],
      index: true,
    },
    applicantName: {
      type: String,
      required: [true, "Applicant name is required"],
      trim: true,
      minLength: [2, "Name must be at least 2 characters"],
      maxLength: [120, "Name cannot exceed 120 characters"],
    },
    applicantEmail: {
      type: String,
      required: [true, "Applicant email is required"],
      trim: true,
      lowercase: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        "Invalid email address",
      ],
    },
    applicantPhone: {
      type: String,
      trim: true,
      maxLength: [30, "Phone number cannot exceed 30 characters"],
      default: "",
    },
    coverNote: {
      type: String,
      trim: true,
      maxLength: [2000, "Cover note cannot exceed 2000 characters"],
      default: "",
    },
    cvPath: {
      type: String,
      required: [true, "CV file path is required"],
    },
    extractedCvText: {
      type: String,
      select: false,
    },
    fitScore: {
      type: Number,
      required: [true, "AI fit score is required"],
      min: [0, "Fit score cannot be less than 0"],
      max: [100, "Fit score cannot exceed 100"],
    },
    aiEvaluation: {
      summary: {
        type: String,
        trim: true,
        default: "",
      },
      strengths: {
        type: [{ type: String, trim: true }],
        default: [],
      },
      gaps: {
        type: [{ type: String, trim: true }],
        default: [],
      },
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: "Invalid application status",
      },
      default: "Submitted",
    },
  },
  {
    timestamps: true,
  },
);

jobApplicationSchema.index({ job: 1, applicantEmail: 1 }, { unique: true });

const JobApplicationModel = mongoose.model(
  "jobApplication",
  jobApplicationSchema,
);

module.exports = JobApplicationModel;
