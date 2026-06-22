const { Schema, model } = require("mongoose");

const studentadmissionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "users",
    },
    type: {
      type: String,
      enum: ["Admission", "Course"],
      message: "Admission type must be one of the following: Student, Course",
    },
    mobileNumber: {
      type: String,
      required: true,
    },
    fullName: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true
    },
    dateOfBirth: {
      type: Date,
    },
    gender: {
      type: String,
    },
    caste: {
      type: String,
    },
    city: {
      type: String,
    },
    zipcode: {
      type: String,
    },
    state: {
      type: String,
    },
    flag: {
      type: String,
    },
    isacademicInfofilled: {
      type: Boolean,
      default: false,
    },
    ispersonalInfofilled: {
      type: Boolean,
      default: false,
    },
    academininfo: {
      type: Schema.Types.ObjectId,
      ref: "educationInfo",
    },
    isSuspended: {
      type: Boolean,
      default: false,
    },
    fcmToken:{
      type:String
    }
  },
  { timestamps: true }
);

const StudentAdmission = model("userprofile", studentadmissionSchema);

module.exports = StudentAdmission;
