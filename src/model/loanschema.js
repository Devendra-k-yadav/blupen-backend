const { Schema, model } = require("mongoose");

const AddressSchema = new Schema({
  street: {
    type: String,
    required: true,
  },
  city: {
    type: String,
    required: true,
  },
  state: {
    type: String,
    required: true,
  },
  zipCode: {
    type: String,
    required: true,
  },
  country: {
    type: String,
    default: "India",
  },
});

const StudentLoanSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "StudentAdmission",
      required: true,
    },
    fullName: {
      type: String,
      required: true,
    },
    dob: {
      type: Date,
      required: true,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
    },
    college: {
      type: Schema.Types.ObjectId,
      ref: "universities",
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: "Coursetype",
    },
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Course",
    },
    currentAddress: AddressSchema,
    permanentAddress: AddressSchema,
    sameAsCurrent: {
      type: Boolean,
      default: false,
    },
    education: {
      type: Schema.Types.ObjectId,
      ref: "educationInfo",
    },
    semister: {
      type: String,
    },
    phone: {
      type: String,
      required: true,
    },
    alternatePhone: {
      type: String,
    },
    email: {
      type: String,
      // required: true,
    },
    bondified_certificate: {
      type: String,
      // required: true,
    },
    admission_letter: {
      type: String,
      // required: true,
    },
    income_cerificate: {
      type: String,
      // required: true,
    },
    coBorrowerDetails: {
      type: Schema.Types.ObjectId,
      ref: "CoBorrower",
    },
  },
  { timestamps: true }
);

module.exports = model("StudentLoan", StudentLoanSchema);
