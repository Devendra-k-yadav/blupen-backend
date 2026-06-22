const { Schema } = require("mongoose");

const subjectRequirementSchema = new Schema(
  {
    subjectName: { type: String, required: true },
    minimumMarks: { type: Number, min: 0 },
    isMandatory: { type: Boolean, default: true },
  },
  { _id: false },
);

const eligibilityValidationSchema = new Schema(
  {
    courseType: {
      type: String,
      required: true,
      enum: [
        "BTECH",
        "BE",
        "MBA",
        "MTECH",
        "BCA",
        "BBA",
        "BCOM",
        "BA",
        "BSC",
        "PGDM",
      ],
    },

    degreeStream: {
      type: String, // CSE, ECE, Commerce etc.
      default: null,
    },

    // ─────────────────────────
    // ACADEMIC REQUIREMENTS
    // ─────────────────────────
    academicRequirements: {
      requiredQualification: {
        type: String,
        required: true,
        enum: [
          "CLASS_12_SCIENCE",
          "CLASS_12_COMMERCE",
          "CLASS_12_ARTS",
          "CLASS_12_ANY",
          "GRADUATION_ENGINEERING",
          "GRADUATION_ANY",
        ],
      },

      minimumPercentage: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
      },

      requiredSubjects: [subjectRequirementSchema],

      subjectGroup: {
        type: String,
        enum: ["PCM", "PCB", "PCMB", "COMMERCE", "ANY"],
        default: "ANY",
      },

      appearingCandidatesAllowed: {
        type: Boolean,
        default: true,
      },

      yearOfPassing: {
        type: Number, // optional filter from UI
      },
    },

    // ─────────────────────────
    // ENTRANCE EXAMS
    // ─────────────────────────
    acceptedEntranceExams: [entranceExamSchema],

    // ─────────────────────────
    // CATEGORY-WISE CUTOFF
    // ─────────────────────────
    categoryWiseCutoff: {
      general: Number,
      obc: Number,
      sc: Number,
      st: Number,
      ews: Number,

      cutoffType: {
        type: String,
        enum: ["MARKS", "RANK", "PERCENTILE"],
        default: "MARKS",
      },
    },

    // ─────────────────────────
    // AGE CRITERIA
    // ─────────────────────────
    ageCriteria: {
      minimumAge: Number,
      maximumAge: Number,
    },

    // ─────────────────────────
    // LATERAL ENTRY
    // ─────────────────────────
    lateralEntry: {
      allowed: { type: Boolean, default: false },

      directYear: Number, // 2nd year entry

      eligibleQualifications: [
        {
          type: String,
          enum: ["DIPLOMA", "POLYTECHNIC", "BSC", "OTHER"],
        },
      ],
    },

    // ─────────────────────────
    // GAP POLICY
    // ─────────────────────────
    gapYearPolicy: {
      allowed: { type: Boolean, default: true },
      maxGapYears: { type: Number, default: 2 },
    },

    // ─────────────────────────
    // RESERVATION POLICY
    // ─────────────────────────
    reservationPolicy: {
      sc: Number,
      st: Number,
      obc: Number,
      ews: Number,
      pwd: Number,
    },

    // ─────────────────────────
    // MANAGEMENT QUOTA
    // ─────────────────────────
    managementQuota: {
      applicable: { type: Boolean, default: false },
      directAdmission: { type: Boolean, default: false },
      seatsPercentage: Number,
    },
  },
  { _id: false },
);
