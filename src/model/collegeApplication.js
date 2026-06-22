const { Schema, model } = require("mongoose");

const collegeApplicationSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: true,
    },

    collegeCourseId: {
      type: Schema.Types.ObjectId,
      ref: "CollegeCourse",
      required: true,
    },

    collegeBranchId: {
      type: Schema.Types.ObjectId,
      ref: "CollegeBranch",
      required: true,
    },

    // Payment handling
    isPaymentRequired: {
      type: Boolean,
      default: false,
    },

    paymentStatus: {
      type: String,
      enum: ["NOT_REQUIRED", "PENDING", "PAID", "FAILED"],
      default: "NOT_REQUIRED",
    },

    paymentId: {
      type: Schema.Types.ObjectId,
      ref: "Payment",
    },

    // Status flow
    status: {
      type: String,
      enum: [
        "APPLIED",
        "UNDER_REVIEW",
        "DOCUMENTS_PENDING",
        "APPROVED",
        "REJECTED",
        "ADMISSION_CONFIRMED",
      ],
      default: "APPLIED",
    },

    rejectionReason: String,

    appliedAt: {
      type: Date,
      default: Date.now,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

module.exports = {
  CollegeApplication: model("CollegeApplication", collegeApplicationSchema),
};
