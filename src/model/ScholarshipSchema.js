const { Schema, model } = require("mongoose");

const ScholarshipSchema = new Schema(
  {
    student_id: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    college_id: {
      type: Schema.Types.ObjectId,
      ref: "universities",
      required: true,
    },
    course_id: {
      type: Schema.Types.ObjectId,
      ref: "Coursetype",
      required: true,
    },
    branch_id: {
      type: Schema.Types.ObjectId,
      ref: "Branchnames",
      required: true,
    },
    studentadmission_id:{
      type: Schema.Types.ObjectId,
      ref:"userprofile",
      required:true
    },
    year_of_study: {
      type: String,
      required: true,
    },
    scholarship_type: {
      type: String,
      enum: ["Merit", "Need-based"],
      required: true,
      default:"Need-based"
    },
    amount: {
      type: Number,
    },
    approval_status: {
      type: String,
      enum: ["Approved", "Pending", "Rejected"],
      default: "Pending",
    },
    approval_date: {
      type: Date,
    },
    applied_date: {
      type: Date,
      default:new Date()
    },
    remark: {
      type: String,
    },
    payment_status: {
      type: String,
      enum: ["Paid", "Pending"],
      default: "Pending",
    },
    payment_method: {
      type: String,
      enum: ["Bank Transfer", "Voucher", "Check"],
    },
    payment_date: {
      type: Date,
    },
    scholarship_gateway_id: {
      type: String,
    },
  },
  { timestamps: true }
);

const Scholarship = model("Scholarship", ScholarshipSchema);

module.exports = Scholarship;
