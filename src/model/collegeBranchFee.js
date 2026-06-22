const { Schema, model } = require("mongoose");

const collegeBranchFeeSchema = new Schema(
  {
    collegeBranchId: {
      type: Schema.Types.ObjectId,
      ref: "CollegeBranch",
      required: true,
      index: true,
    },

    quota: {
      type: String,
      enum: ["CONVENER", "MANAGEMENT"],
      required: true,
    },

    category: {
      type: String,
      enum: ["OC", "BC", "SC", "ST", "EWS"],
      required: true,
    },

    year: {
      type: Number, // 1st year, 2nd year
      required: true,
      min: 1,
      max: 5,
    },

    academicYear: {
      type: String, // e.g. "2025-26"
      required: true,
    },

    tuitionFee: {
      type: Number,
      required: true,
      min: 0,
    },

    registrationFee: {
      type: Number,
      default: 0,
      min: 0,
    },

    currency: {
      type: String,
      default: "INR",
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

collegeBranchFeeSchema.index(
  { collegeBranchId: 1, quota: 1, category: 1, year: 1, academicYear: 1 },
  { unique: true },
);

module.exports = {
  CollegeBranchFee: model("CollegeBranchFee", collegeBranchFeeSchema),
};
