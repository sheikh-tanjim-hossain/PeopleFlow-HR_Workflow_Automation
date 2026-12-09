const mongoose = require("mongoose");

const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract", "Internship"];
const WORK_MODES = ["On-site", "Remote", "Hybrid"];
const EXPERIENCE_LEVELS = ["Entry-level", "Mid-level", "Senior", "Lead"];
const JOB_STATUSES = ["Open", "Closed", "Draft"];

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
      minLength: [3, "Job title must be at least 3 characters"],
      maxLength: [120, "Job title cannot exceed 120 characters"],
    },
    role: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "role",
      required: [true, "Role is required"],
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
      maxLength: [100, "Department cannot exceed 100 characters"],
    },
    employmentType: {
      type: String,
      enum: {
        values: EMPLOYMENT_TYPES,
        message: "Invalid employment type",
      },
      required: [true, "Employment type is required"],
      default: "Full-time",
    },
    workMode: {
      type: String,
      enum: {
        values: WORK_MODES,
        message: "Invalid work mode",
      },
      required: [true, "Work mode is required"],
      default: "On-site",
    },
    location: {
      type: String,
      required: [true, "Job location is required"],
      trim: true,
      maxLength: [150, "Location cannot exceed 150 characters"],
    },
    experienceLevel: {
      type: String,
      enum: {
        values: EXPERIENCE_LEVELS,
        message: "Invalid experience level",
      },
      required: [true, "Experience level is required"],
      default: "Mid-level",
    },
    vacancies: {
      type: Number,
      required: [true, "Number of vacancies is required"],
      min: [1, "Vacancies must be at least 1"],
      default: 1,
    },
    salaryRange: {
      min: {
        type: Number,
        min: [0, "Minimum salary cannot be negative"],
        default: null,
      },
      max: {
        type: Number,
        min: [0, "Maximum salary cannot be negative"],
        default: null,
      },
      currency: {
        type: String,
        trim: true,
        uppercase: true,
        maxLength: [10, "Currency code cannot exceed 10 characters"],
        default: "BDT",
      },
    },
    applicationDeadline: {
      type: Date,
      required: [true, "Application deadline is required"],
    },
    description: {
      type: String,
      required: [true, "Job description is required"],
      trim: true,
      minLength: [20, "Job description must be at least 20 characters"],
      maxLength: [5000, "Job description cannot exceed 5000 characters"],
    },
    responsibilities: {
      type: [{ type: String, trim: true }],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one responsibility is required",
      },
    },
    requirements: {
      type: [{ type: String, trim: true }],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one requirement is required",
      },
    },
    benefits: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    status: {
      type: String,
      enum: {
        values: JOB_STATUSES,
        message: "Invalid job status",
      },
      default: "Open",
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employee",
      required: [true, "Posting HR user is required"],
    },
  },
  {
    timestamps: true,
  },
);

jobSchema.index({ status: 1, applicationDeadline: 1 });
jobSchema.index({ role: 1, createdAt: -1 });

const JobModel = mongoose.model("job", jobSchema);

module.exports = JobModel;
module.exports.EMPLOYMENT_TYPES = EMPLOYMENT_TYPES;
module.exports.WORK_MODES = WORK_MODES;
module.exports.EXPERIENCE_LEVELS = EXPERIENCE_LEVELS;
module.exports.JOB_STATUSES = JOB_STATUSES;
