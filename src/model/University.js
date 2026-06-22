const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const collegeSchema = new Schema(
  {
    universityId: { type: String, required: true },
    AisheCode: { type: String, required: false },
    Name: { type: String, required: true },
    State: { type: Schema.Types.ObjectId, ref: "State" },
    District: { type: Schema.Types.ObjectId, ref: "cities" },
    Website: { type: String },
    brochure: { type: String },
    YearOfEstablishment: { type: Number },
    Location: { type: String },
    CollegeType: { type: String },
    UniversityName: { type: String },
    UniversityType: { type: String },
    description: { type: String },
    rating: { type: Number },
    minFee: { type: Number },
    maxFee: { type: Number },
    fees: { type: Number }, //unused
    registrationfee: { type: Number }, //unused
    logo: { type: String },
    boardOrUniversity: { type: String },
    reviews: { type: Schema.Types.ObjectId, ref: "Review" }, //unused
    Accreditation: { type: Schema.Types.ObjectId, ref: "Accreditation" }, //unused
    brochure: { type: String },
    collegeRegistrationCertificate: { type: String },
    collegeRegistrationNumber: { type: String },
    vision: { type: String },
    mission: { type: String },
    contactNumber: { type: String },
    socialMediaLinks: {
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      twitter: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      youtube: { type: String, default: "" },
    },
    principalName: { type: String },
    principalContact: { type: String },
    principalEmail: { type: String },
    directorName: { type: String },
    directorContact: { type: String },
    directorEmail: { type: String },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("universities", collegeSchema);
