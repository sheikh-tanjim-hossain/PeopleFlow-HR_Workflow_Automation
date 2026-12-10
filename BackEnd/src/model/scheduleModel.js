const mongoose = require("mongoose");

const SCHEDULE_TYPES = [
  "Meeting",
  "Interview",
  "Review",
  "Discussion",
  "Planning",
  "Task",
  "Personal",
  "Other",
];

const SCHEDULE_STATUSES = ["Scheduled", "Completed", "Cancelled"];

const scheduleSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employee",
      required: [true, "Employee reference is required"],
      index: true,
    },
    title: {
      type: String,
      required: [true, "Schedule title is required"],
      trim: true,
      minLength: [2, "Title must be at least 2 characters"],
      maxLength: [150, "Title cannot exceed 150 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxLength: [1000, "Description cannot exceed 1000 characters"],
      default: "",
    },
    date: {
      type: String,
      required: [true, "Schedule date is required"],
      trim: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"],
      index: true,
    },
    startTime: {
      type: String,
      required: [true, "Start time is required"],
      trim: true,
      match: [
        /^([01]\d|2[0-3]):([0-5]\d)$/,
        "Start time must be in HH:mm (24-hour) format",
      ],
    },
    endTime: {
      type: String,
      required: [true, "End time is required"],
      trim: true,
      match: [
        /^([01]\d|2[0-3]):([0-5]\d)$/,
        "End time must be in HH:mm (24-hour) format",
      ],
    },
    location: {
      type: String,
      trim: true,
      maxLength: [150, "Location cannot exceed 150 characters"],
      default: "Office",
    },
    type: {
      type: String,
      enum: {
        values: SCHEDULE_TYPES,
        message: "Invalid schedule type",
      },
      default: "Meeting",
    },
    status: {
      type: String,
      enum: {
        values: SCHEDULE_STATUSES,
        message: "Invalid schedule status",
      },
      default: "Scheduled",
    },
  },
  {
    timestamps: true,
  },
);

scheduleSchema.index({ employee: 1, date: 1, startTime: 1 });

const ScheduleModel = mongoose.model("schedule", scheduleSchema);

module.exports = ScheduleModel;
module.exports.SCHEDULE_TYPES = SCHEDULE_TYPES;
module.exports.SCHEDULE_STATUSES = SCHEDULE_STATUSES;
