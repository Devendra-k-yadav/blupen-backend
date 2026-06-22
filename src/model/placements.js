const { Schema, model, default: mongoose } = require("mongoose");

const placementsSchema = new Schema({
  collegeId: {
    type: Schema.Types.ObjectId,
    ref: "universities",
  },

  studentName: {
    type: String,
  },

  studentRollNumber: {
    type: String,
  },

  courseName: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Coursetype",
  },

  branchName: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Branchnames",
  },

  package: {
    type: Number,
  },

  companyName: {
    type: String,
    trim: true,
  },

  jobTitle: {
    type: String,
    trim: true,
  },

  placementYear: {
    type: Number,
  },

  cgpa: {
    type: Number,
    min: 0,
    max: 10,
  },

  yearOfPassout: {
    type: Number,
    min: 2020,
    max: 9999,
  },

  studentphoto: {
    type: String,
  },

  placementStatus: {
    type: String,
    enum: [
      "placed",
      "not_placed",
      "internship",
      "higher_studies",
      "entrepreneurship",
    ],
    default: "placed",
  },

  offerType: {
    type: String,
    enum: ["on-campus", "off-campus", "pool-campus", "internship"],
  },

  joiningDate: { type: Date },
  
  jobLocation: { type: String, trim: true },
});

placementsSchema.index({ collegeId: 1 });
placementsSchema.index({ companyName: 1 });
placementsSchema.index({ package: -1 }); 

module.exports = model("collegeplacements", placementsSchema);
