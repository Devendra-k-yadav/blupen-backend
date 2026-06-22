const { Schema, model } = require("mongoose");

const CourseTypeSchema = new Schema(
  {
    courseType: {
      type: String,
      required: true,
      enum: [
        "INTERMEDIATE",
        "BTECH",
        "BE",
        "MTECH",
        "MBA_PGDM",
        "MBA_PGPM",
        "UG_DEGREE",
        "BCA",
        "BBA",
        "BCOM",
        "BA",
        "BSC",
        "MA",
        "MSC",
        "MCOM",
        "LAW",
        "LLB",
        "BA_LLB",
        "BBA_LLB",
        "LLM",
        "PGDM",
      ],
    },
    courseLogo: { type: String, required: true },
    collegeUserId: {
      type: Schema.Types.ObjectId,
      ref: "universities",
      required: true,
      index: true,
    },
    requiredDocuments: {
      type: [String],
      enum: [
        "10th Marksheet",
        "12th Marksheet",
        "Transfer Certificate",
        "Migration Certificate",
        "Aadhar Card",
        "PAN Card",
        "Passport Size Photo",
        "Birth Certificate",
        "Caste Certificate",
        "Income Certificate",
        "Domicile Certificate",
        "Previous Degree Certificate",
        "Character Certificate",
        "Medical Certificate",
        "Gap Certificate",
        "Passport",
        "Visa",
        "Other",
      ],
      default: [],
    },
  },
  { timestamps: true },
);

// Unique compound index: prevent duplicate course types per college
CourseTypeSchema.index({ collegeUserId: 1, courseType: 1 }, { unique: true });

module.exports = model("Coursetype", CourseTypeSchema);