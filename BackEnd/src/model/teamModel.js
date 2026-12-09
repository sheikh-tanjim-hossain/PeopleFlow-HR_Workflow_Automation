const mongoose = require("mongoose");

const TEAM_STATUSES = ["Active", "Archived"];

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Team name is required"],
      trim: true,
      unique: true,
      minLength: [2, "Team name must be at least 2 characters"],
      maxLength: [100, "Team name cannot exceed 100 characters"],
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
      maxLength: [100, "Department cannot exceed 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxLength: [1000, "Description cannot exceed 1000 characters"],
      default: "",
    },
    teamLead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employee",
      default: null,
    },
    team: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "employee",
        },
      ],
      validate: {
        validator: (members) => Array.isArray(members) && members.length > 0,
        message: "A team must include at least one member",
      },
    },
    status: {
      type: String,
      enum: {
        values: TEAM_STATUSES,
        message: "Invalid team status",
      },
      default: "Active",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "employee",
      required: [true, "Creator HR reference is required"],
    },
  },
  {
    timestamps: true,
  },
);

teamSchema.index({ status: 1, createdAt: -1 });

const TeamModel = mongoose.model("team", teamSchema);

module.exports = TeamModel;
module.exports.TEAM_STATUSES = TEAM_STATUSES;
