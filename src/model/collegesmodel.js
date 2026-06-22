const { Schema, model } = require("mongoose");

// Define the schema for the Excel data
const dataSchema = new Schema(
  {
    AisheCode: { type: String, required: true },
    Name: { type: String, required: true },
    State: { type: String, required: true },
    District: { type: String, required: true },
    Website: { type: String, required: false },
    YearOfEstablishment: { type: Number, required: true },
    Location: { type: String },
    CollegeType: { type: String, required: true },
    Management: { type: String },
    UniversityName: { type: String, required: true },
    UniversityType: { type: String, required: true },
    rating: { type: String, required: false },
    fees: { type: String, required: false },
    courses: [{ type: String }],
    facilities: [{ type: String }],
    boardOrUniversity: {
      type: String,
    },
    coursesOffered: [
      {
        name: { type: String },
        duration: { type: String },
        fee: { type: String },
      },
    ],
  },
  { timestamps: true }
);

const Colleges = model("collegesData", dataSchema);

module.exports = Colleges;
