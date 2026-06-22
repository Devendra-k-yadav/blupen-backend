const { Schema, model } = require("mongoose");

const applicationSchema = new Schema(
  {
    applicationId: {
      type: String,
      required: true,
    },
    studentId: { type: Schema.Types.ObjectId, ref: "users" },
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "universities",
      required: true,
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: "Coursetype",
      required: true,
    },
    //   currentStage: {
    //   type: String,
    //   enum: ["personal", "academic", "entrance", "documents", "payment", "review", "completed"],
    //   default: "personal"
    // },
    branchName: { type: String, required: true },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branchnames",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
    applicationDate: { type: Date, default: Date.now },
    rejectReason: { type: String },
    applicationFee: {
      amount: { type: Number, default: 0 },
      paid: { type: Boolean, default: false },
      transactionId: String,
      paidAt: Date,
      paymentMode: String,
    },
    primaryEntranceExam: {
      examName: String, // "TS_EAMCET", "JEE_MAIN", "CUET_UG", "UNIVERSITY_OWN", ...
      rollNumber: String,
      applicationId: String, // student's exam reg number
      examStatus: {
        type: String,
        enum: [
          "not_started",
          "applied",
          "appeared",
          "results_pending",
          "results_out",
          "not_qualified",
        ],
        default: "not_started",
      },
      score: Number,
      rank: Number,
      percentile: Number,
      scorecardUrl: String,
      verified: { type: Boolean, default: false },
      verifiedAt: Date,
      verifiedBy: { type: Schema.Types.ObjectId, ref: "users" }, // admin/staff
    },
    currentStage: {
      type: String,
      enum: [
        "personal",
        "academic",
        "entrance",
        "documents",
        "payment",
        "review",
        "completed",
      ],
      default: "personal",
    },
    category: {
      type: String,
      enum: [
        "GENERAL",
        "OBC",
        "SC",
        "ST",
        "EWS",
        "PWD",
        "NRI",
        "SPORTS",
        "DEFENCE",
        "OTHER",
      ],
    },
    subCategory: String,
  },
  { timestamps: true },
);

const Application = model("Application", applicationSchema);

module.exports = Application;
