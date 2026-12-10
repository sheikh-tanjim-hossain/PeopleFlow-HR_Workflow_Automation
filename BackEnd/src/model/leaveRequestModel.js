const mongoose = require("mongoose");

const LEAVE_TYPES = [
  "Casual Leave",
  "Sick Leave",
  "Annual Leave",
  "Emergency Leave",
  "Maternity / Paternity Leave",
  "Unpaid Leave",
  "Other",
];

const LEAVE_STATUSES = ["Pending", "Approved", "Rejected"];

const leaveRequestSchema = new mongoose.Schema(
  {
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employee",
      required: [true, "Applicant employee ID is required"],
      index: true,
    },
    leaveType: {
      type: String,
      enum: {
        values: LEAVE_TYPES,
        message: "Invalid leave type",
      },
      required: [true, "Leave type is required"],
      default: "Casual Leave",
    },
    startDate: {
      type: String,
      required: [true, "Leave start date is required"],
      trim: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, "Start date must be in YYYY-MM-DD format"],
    },
    endDate: {
      type: String,
      required: [true, "Leave end date is required"],
      trim: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, "End date must be in YYYY-MM-DD format"],
    },
    totalDays: {
      type: Number,
      required: [true, "Total leave days is required"],
      min: [1, "Leave duration must be at least 1 day"],
    },
    reason: {
      type: String,
      required: [true, "Leave reason is required"],
      trim: true,
      minLength: [5, "Reason must be at least 5 characters"],
      maxLength: [1000, "Reason cannot exceed 1000 characters"],
    },
    emergencyContact: {
      type: String,
      trim: true,
      maxLength: [100, "Emergency contact cannot exceed 100 characters"],
      default: "",
    },
    status: {
      type: String,
      enum: {
        values: LEAVE_STATUSES,
        message: "Invalid leave request status",
      },
      default: "Pending",
      index: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employee",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    reviewNote: {
      type: String,
      trim: true,
      maxLength: [500, "Review note cannot exceed 500 characters"],
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

leaveRequestSchema.index({ applicant: 1, createdAt: -1 });
leaveRequestSchema.index({ status: 1, createdAt: -1 });

const LeaveRequestModel = mongoose.model("leaveRequest", leaveRequestSchema);

module.exports = LeaveRequestModel;
module.exports.LEAVE_TYPES = LEAVE_TYPES;
module.exports.LEAVE_STATUSES = LEAVE_STATUSES;
