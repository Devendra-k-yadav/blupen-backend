const { Schema } = require("mongoose");
const {
  entranceExamSchema,
  eligibilityValidationSchema,
} = require("./subschemas");

// ─────────────────────────────────────────
// Intake / Application Rounds
// ─────────────────────────────────────────
const intakeSchema = new Schema(
  {
    intakeName: {
      type: String,
      enum: ["ROUND_1", "ROUND_2", "ROUND_3", "SPOT", "MANAGEMENT"],
      required: true,
    },
    applicationStart: { type: Date, required: true },
    applicationEnd: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

// ─────────────────────────────────────────
// Seat Matrix
// ─────────────────────────────────────────
const seatMatrixSchema = new Schema(
  {
    totalSeats: { type: Number, required: true },

    governmentQuota: { type: Number, default: 0 },
    managementQuota: { type: Number, default: 0 },
    nriQuota: { type: Number, default: 0 },

    categoryWise: {
      general: { type: Number, default: 0 },
      obc: { type: Number, default: 0 },
      sc: { type: Number, default: 0 },
      st: { type: Number, default: 0 },
      ews: { type: Number, default: 0 },
    },
  },
  { _id: false }
);

// ─────────────────────────────────────────
// Cutoff Schema
// ─────────────────────────────────────────
const cutoffSchema = new Schema(
  {
    examName: { type: String },
    year: { type: Number, required: true },

    round: {
      type: String,
      enum: ["ROUND_1", "ROUND_2", "ROUND_3"],
      default: "ROUND_1",
    },

    categoryWise: {
      general: Number,
      obc: Number,
      sc: Number,
      st: Number,
      ews: Number,
    },

    cutoffType: {
      type: String,
      enum: ["RANK", "PERCENTILE", "MARKS"],
      default: "RANK",
    },
  },
  { _id: false }
);

// ─────────────────────────────────────────
// Fees (UI-driven dynamic structure)
// ─────────────────────────────────────────
const feeItemSchema = new Schema(
  {
    feeType: {
      type: String,
      enum: [
        "TUITION",
        "REGISTRATION",
        "EXAM",
        "HOSTEL",
        "TRANSPORT",
        "OTHER",
      ],
      required: true,
    },

    frequency: {
      type: String,
      enum: ["SEMESTER", "YEAR", "ONE_TIME"],
      required: true,
    },

    amount: {
      general: { type: Number, default: 0 },
      obc: { type: Number, default: 0 },
      sc: { type: Number, default: 0 },
      st: { type: Number, default: 0 },
      ews: { type: Number, default: 0 },
      management: { type: Number, default: 0 },
      nri: { type: Number, default: 0 },
    },

    notes: { type: String },
  },
  { _id: true }
);

// ─────────────────────────────────────────
// Main Schema
// ─────────────────────────────────────────
const branchDetailsSchema = new Schema(
  {
    // ───── References
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: true,
      index: true,
    },

    courseId: {
      type: Schema.Types.ObjectId,
      ref: "CollegeCourse",
      required: true,
      index: true,
    },

    branchId: {
      type: Schema.Types.ObjectId,
      ref: "CollegeBranch",
      required: true,
      index: true,
    },

    // ─────────────────────────
    // 1. BASIC INFO
    // ─────────────────────────
    basicInfo: {
      academicYear: {
        type: String,
        required: true, // "2025-26"
      },

      branchCode: {
        type: String,
      },

      duration: {
        value: { type: Number, required: true },
        unit: {
          type: String,
          enum: ["YEARS", "SEMESTERS"],
          default: "YEARS",
        },
      },

      mode: {
        type: String,
        enum: ["FULL_TIME", "PART_TIME", "ONLINE", "DISTANCE"],
        default: "FULL_TIME",
      },

      status: {
        type: String,
        enum: ["ACTIVE", "INACTIVE"],
        default: "ACTIVE",
      },
    },

    // ─────────────────────────
    // 2. ELIGIBILITY
    // ─────────────────────────
    eligibility: {
      eligibilityValidation: {
        type: eligibilityValidationSchema,
        required: true,
      },

      eligibilityCriteriaText: { type: String },
    },

    // ─────────────────────────
    // 3. ADMISSION
    // ─────────────────────────
    admission: {
      admissionType: {
        type: String,
        enum: ["MERIT", "ENTRANCE", "BOTH"],
        required: true,
      },

      counsellingRequired: {
        type: Boolean,
        default: false,
      },

      lateralEntryAvailable: {
        type: Boolean,
        default: false,
      },

      intakes: [intakeSchema],
    },

    // ─────────────────────────
    // 4. FEES
    // ─────────────────────────
    fees: {
      structureType: {
        type: String,
        enum: ["SEMESTER", "YEAR"],
        required: true,
      },

      feeItems: [feeItemSchema],
    },

    // ─────────────────────────
    // 5. SEATS
    // ─────────────────────────
    seats: seatMatrixSchema,

    // ─────────────────────────
    // 6. CUTOFFS
    // ─────────────────────────
    cutoffs: [cutoffSchema],

    // ─────────────────────────
    // 7. ENTRANCE EXAMS
    // ─────────────────────────
    entranceExams: [entranceExamSchema],

    // ─────────────────────────
    // 8. EXTRAS
    // ─────────────────────────
    extras: {
      placement: {
        averageSalary: Number,
        highestSalary: Number,
        placementPercentage: Number,
      },

      highlights: { type: String },

      internshipAvailable: {
        type: Boolean,
        default: false,
      },

      brochureUrl: { type: String },
    },

    // ─────────────────────────
    // SYSTEM FIELDS
    // ─────────────────────────
    isActive: { type: Boolean, default: true },
    isOpenForAdmission: { type: Boolean, default: true },

    applicationsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Prevent duplicate entries
branchDetailsSchema.index(
  { collegeId: 1, courseId: 1, branchId: 1, "basicInfo.academicYear": 1 },
  { unique: true }
);

module.exports = mongoose.model("BranchDetails", branchDetailsSchema);