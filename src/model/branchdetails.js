const mongoose = require("mongoose");
const { eligibilityValidationSchema } = require("./subschemas");
const Schema = mongoose.Schema;


const feeStructureSchema = new Schema({
  semester: { type: String, required: true, default: "1st" },
  tuitionFee: { type: Number, required: true },
  hostelFee: { type: Number, required: true },
  miscellaneousFee: { type: Number, required: true },
});

const BranchdetailsSchema = new Schema({
  collegeUserId: {
    type: Schema.Types.ObjectId,
    ref: "universities",
    required: true,
  },

  branchName: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Branchnames",
    required: true,
  },
  eligibility: { type: Number, required: true },
  applicationDetails: {
    applicationStart: { type: String, required: true },
    applicationEnd: { type: String, required: true },
  },
  availableSeats: { type: Number, required: true },
  cutoffmarks: { type: Number, required: true },
  duration: { type: String, required: true },
  totalfee: { type: Number },
  registrationfee: { type: Number },
  feeDetails: {
    general: [feeStructureSchema],
    obc: [feeStructureSchema],
    sc_st: [feeStructureSchema],
  },
  entranceExam: { type: String },
  eligibilityCriteria: {
    type: String,
    required: true,
  },
  eligibilityAndValidation: {
    type: eligibilityValidationSchema,
    required: true,
  },
  coursename: {
    type: Schema.Types.ObjectId,
    ref: "Coursetype",
    required: true,
    unique: true,
  },
});

module.exports = mongoose.model("Course", BranchdetailsSchema);
