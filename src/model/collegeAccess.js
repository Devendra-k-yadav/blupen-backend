const { Schema, model } = require("mongoose");

const collegeAccessSchema = new Schema(
  {
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: true,
      index: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // COLLEGE LEVEL ROLE (NOT global)
    role: {
      type: String,
      enum: ["owner", "admin", "manager", "staff"],
      default: "owner",
    },

    permissions: {
      type: [String], // for future RBAC
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

// prevent duplicate mapping
collegeAccessSchema.index({ collegeId: 1, userId: 1 }, { unique: true });

module.exports = {
  CollegeAccess: model("CollegeAccess", collegeAccessSchema),
};
