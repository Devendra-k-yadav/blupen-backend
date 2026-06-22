const { Schema, model } = require("mongoose");

const entranceExamSchema = new Schema({
  examName: {
    type: String,
    enum: ["JEE MAIN", "JEE ADVANCED", "BITSAT", "W&JEE"],
  },
  year: {
    type: Number,
    min: 1900,
    max: new Date().getFullYear(),
  },
  rollNumber: {
    type: String,
  },
  scorecardUrl: {
    type: String,
  },
  score: {
    type: String,
  },
  rank: {
    type: String,
  },
  examDate: {
    type: Date,
  },
  verified: {
    type: Boolean,
    default: false,
  },
});

const academicInfo = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "users",
  },
  tenthBoardOrUniversity: {
    type: String,
  },
  tenthCollegeName: {
    type: String,
  },
  tenthYearOfPassing: {
    type: String,
  },
  tenthPercentage: {
    type: String,
  },
  // 12th Grade Details
  twelthBoardOrUniversity: {
    type: String,
  },
  twelthCollegeName: {
    type: String,
  },
  twelthYearOfPassing: {
    type: String,
  },
  twelthstream:{
    type:String
  },
  twelthPercentage: {
    type: String,
  },
  lastQualification: {
    type: String,
    required: true,
  },
  lastBoardOrUniversity: {
    type: String,
    required: true,
  },
  lastCollegeName: {
    type: String,
    required: true,
  },
  lastYearOfPassing: {
    type: String,
    required: true,
  },
  lastPercentage: {
    type: String,
    required: true,
  },
  specialization: {
    type: String,
    required: true,
  },
  tenthdoucment: {
    type: String,
  },
  twelthdocument: {
    type: String,
  },
  transfercertificate: {
    type: String,
  },
  aadharcard: {
    type: String,
  },
  passport: {
    type: String,
  },
  castedocument: {
    type: String,
  },
  graduation:{
    type:String
  },
  migration:{
    type:String
  },
  domicile:{
    type:String
  },
  currentEducation: {
    instituteName: {
      type: Schema.Types.ObjectId,
      ref:"universities"
    },
    courseType: {
      type: Schema.Types.ObjectId,
      ref:"Coursetype",
    },
    stream: {
      type:Schema.Types.ObjectId,
      ref:"Branchnames"
    },
    current_semister: {
      type:String,
    },
    current_year:{
      type:String
    },
    enrollmentYear: {
      type: Number,
      min: 1900,
      max: new Date().getFullYear(),
    },
    currentPercentage: {
      type: Number,
      min: 0,
      max: 100,
    },
  },
  entranceExams: [entranceExamSchema],
});

const educationDetails = model("educationInfo", academicInfo);

module.exports = educationDetails;


// const academicSchema = new Schema({
//   studentId: {
//     type: Schema.Types.ObjectId,
//     ref: "users",
//     required: true,
//     unique: true                     // one main academic doc per student
//   },

//   // Array of qualifications – handles 10th, 12th, Diploma, UG, PG easily
//   qualifications: [{
//     qualificationLevel: {
//       type: String,
//       enum: ["SSC_10th", "INTER_12th", "DIPLOMA", "UNDER_GRADUATE", "POST_GRADUATE", "OTHER"],
//       required: true
//     },
//     boardUniversity: String,
//     institutionName: String,
//     yearOfPassing: Number,
//     percentage: Number,
//     cgpa: Number,
//     stream: String,                   // "MPC", "BiPC", "Commerce", "Arts"
//     specialization: String,
//     marksheetUrl: String,
//     provisionalUrl: String,
//     verified: Boolean
//   }],

//   // Entrance exam history (past + current)
//   entranceExams: [{
//     examName: String,
//     year: Number,
//     rollNumber: String,
//     score: Number,
//     rank: Number,
//     percentile: Number,
//     scorecardUrl: String,
//     verified: Boolean
//   }],

//   // Current / ongoing education
//   currentEducation: {
//     institute: { type: Schema.Types.ObjectId, ref: "universities" },
//     courseType: { type: Schema.Types.ObjectId, ref: "Coursetype" },
//     branch: { type: Schema.Types.ObjectId, ref: "Branchnames" },
//     enrollmentYear: Number,
//     currentYear: String,              // "2nd Year"
//     currentSemester: String,
//     currentCGPA: Number
//   },

//   // Supporting / category documents
//   supportingDocuments: [{
//     type: String,                     // "caste_certificate", "ews_certificate", "domicile", "income", ...
//     url: String,
//     verified: Boolean,
//     issuedBy: String,
//     validTill: Date
//   }]
// }, { timestamps: true });