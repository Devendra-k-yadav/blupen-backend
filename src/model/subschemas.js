const { Schema } = require("mongoose");

// =============================================================================
// SUB-SCHEMAS — Reusable embedded document schemas
// =============================================================================

// ─── Year-wise Fee (MBA year 1..5) ───────────────────────────────────────────
const yearlyFeeSchema = new Schema(
  {
    year: {
      type: String,
      required: true,
      enum: ["1st", "2nd", "3rd", "4th", "5th"],
    },
    amount: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

// ─── Semester-wise Fee (UG Degree / B.Tech semesters 1..8) ───────────────────
const semesterFeeSchema = new Schema(
  {
    semester: {
      type: String,
      required: true,
      enum: ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"],
    },
    amount: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

// ─── Detailed Fee Structure (per semester with breakdown) ────────────────────
const feeStructureSchema = new Schema(
  {
    semester: {
      type: String,
      required: true,
      enum: ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "annual"],
    },
    tuitionFee: { type: Number, required: true, min: 0 },
    hostelFee: { type: Number, default: 0, min: 0 },
    miscellaneousFee: { type: Number, default: 0, min: 0 },
    admissionFee: { type: Number, default: 0, min: 0 }, // one-time (1st sem only)
    examFee: { type: Number, default: 0, min: 0 },
    uniformFee: { type: Number, default: 0, min: 0 },
    busFee: { type: Number, default: 0, min: 0 },
    totalSemesterFee: { type: Number }, 
  },
  { _id: false }
);

// Auto-compute totalSemesterFee
feeStructureSchema.pre("save", function (next) {
  this.totalSemesterFee =
    (this.tuitionFee || 0) +
    (this.hostelFee || 0) +
    (this.miscellaneousFee || 0) +
    (this.examFee || 0);
  next();
});

// ─── UG Degree Variant (BCA / BBA / B.Com specializations) ──────────────────
const ugDegreeVariantSchema = new Schema(
  {
    variantName: {
      type: String,
      required: true,
      enum: [
        "BCA_AI_ML",
        "BCA_CYBER_SECURITY",
        "BCA_IBM_AI_ML",
        "BBA_AVIATION",
        "BBA_AVIATION_LOGISTICS_SCM",
        "BBA_AVIATION_LOGISTICS_IBM",
        "BBA_LOGISTICS_SCM",
        "BBA_DIGITAL_SOCIAL_MEDIA",
        "BBA_IBM_BUSINESS_ANALYTICS",
        "BCOM_SAP",
        "BCOM_ACCOUNTING_TAXATION",
        "BCOM_TALLY_GST",
      ],
    },
    variantLabel: { type: String, trim: true },
    specialization: {
      type: String,
      enum: [
        "AI_ML", "CYBER_SECURITY", "IBM_GLOBAL_CERTIFICATION",
        "AVIATION", "AVIATION_LOGISTICS", "LOGISTICS_SCM",
        "DIGITAL_SOCIAL_MEDIA_MARKETING", "BUSINESS_ANALYTICS",
        "SAP", "ACCOUNTING_TAXATION", "TALLY_GST", null,
      ],
      default: null,
    },
    hasIBMCertification: { type: Boolean, default: false },
    baseDegree: {
      type: String,
      required: true,
      enum: ["BCA", "BBA", "BCOM"],
    },
    totalSemesters: { type: Number, default: 6 },
    admissionFee: { type: Number, required: true, min: 0 },
    totalFee: { type: Number, required: true, min: 0 },
    semesterWiseFeeBreakdown: [semesterFeeSchema],
    additionalCharges: {
      uniformFee: { type: Number, default: 6900 },
      examFee: { type: Number },
      registrationFee: { type: Number },
      convocationFee: { type: Number },
    },
    categoryWiseTotalFee: {
      karnataka: { type: Number },
      nonKarnataka: { type: Number },
      nri: { type: Number },
    },
    feeCategory: {
      type: String,
      enum: ["KARNATAKA", "NON_KARNATAKA", "NRI", "ALL"],
      default: "ALL",
    },
    admissionYear: { type: String },
    programDurationYears: { type: Number, default: 3 },
    certificationBody: {
      type: String,
      enum: ["IBM", "MICROSOFT", "GOOGLE", "ORACLE", "NASSCOM", "ADOBE", "AWS", "NONE", null],
      default: null,
    },
    isActive: { type: Boolean, default: true },
  },
  { _id: true } // keep _id so variants can be patched individually
);

// Validate: totalFee = admissionFee + sum(semesterBreakdown)
ugDegreeVariantSchema.path("totalFee").validate(function (value) {
  if (!this.semesterWiseFeeBreakdown || !this.semesterWiseFeeBreakdown.length) return true;
  const semSum = this.semesterWiseFeeBreakdown.reduce((s, f) => s + (f.amount || 0), 0);
  return value === this.admissionFee + semSum;
}, "totalFee must equal admissionFee + sum of semesterWiseFeeBreakdown amounts");

// ─── MBA Course Variant (MBA_PGPM, HYBRID, GLOBAL) ───────────────────────────
const courseVariantSchema = new Schema(
  {
    variantName: {
      type: String,
      required: true,
      enum: ["MBA_PGPM", "MBA_PGPM_GLOBAL", "HYBRID_MBA_PGPM", "HYBRID_MBA_PGPM_GLOBAL"],
    },
    variantLabel: { type: String, trim: true },
    inclusions: {
      laptop: { type: Boolean, default: false },
      internationalTour: { type: Boolean, default: false },
      pgpm: { type: Boolean, default: false },
      onlineLearning: { type: Boolean, default: false },
    },
    deliveryMode: {
      type: String,
      enum: ["REGULAR", "HYBRID", "ONLINE", "DISTANCE"],
      default: "REGULAR",
    },
    totalFee: { type: Number, required: true, min: 0 },
    registrationFee: { type: Number, required: true, min: 0 },
    yearlyFeeBreakdown: [yearlyFeeSchema],
    categoryWiseTotalFee: {
      general: { type: Number },
      obc: { type: Number },
      sc_st: { type: Number },
      nri: { type: Number },
      ews: { type: Number },
      pwd: { type: Number },
    },
    admissionYear: { type: String },
    durationYears: { type: Number, default: 2 },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

// ─── Entrance Exam ────────────────────────────────────────────────────────────
const entranceExamSchema = new Schema(
  {
    examName: {
      type: String,
      required: true,
      enum: [
        "BOARD_MERIT",
        "NONE",
        // B.Tech National
        "JEE_MAIN",
        "JEE_ADVANCED",
        // B.Tech State
        "EAMCET_AP",
        "EAMCET_TS",
        "MHT_CET",
        "KCET",
        "COMEDK",
        "UPCET",
        "WBJEE",
        "TNEA",
        "REAP",
        "JAC_DELHI",
        "GUJCET",
        "MP_PET",
        "OJEE",
        "BCECE",
        "KEAM",
        // B.Tech College
        "BITSAT",
        "VITEEE",
        "SRMJEEE",
        "MET_MANIPAL",
        "KIITEE",
        "AMUEEE",
        "LPU_NEST",
        "PESSAT",
        // M.Tech National
        "GATE",
        // M.Tech State
        "TS_PGECET",
        "AP_PGECET",
        "TANCET_MTECH",
        "PGCET_KAR",
        "OJEE_PG",
        "KMAT_TECH",
        // MBA National
        "CAT",
        "MAT",
        "XAT",
        "CMAT",
        "ATMA",
        "GMAT",
        // MBA State
        "MAH_CET_MBA",
        "TANCET_MBA",
        "KMAT_MBA",
        "RMAT",
        "OJEE_MBA",
        "APICET",
        "TSICET",
        "UPCMAT",
        // MBA College
        "NMAT",
        "SNAP",
        "IIFT",
        "TISSNET",
        "IRMASAT",
        "IBSAT",
        "MICAT",
        // UG National
        "CUET_UG",
        // UG State
        "AP_DOST",
        "TS_DOST",
        "SAMS_ODISHA",
        "TNEA_UG",
        "IPU_CET_UG",
        "DU_JAT",
        "MHT_CET_UG",
        "WB_MERIT_UG",
        "KMAT_UG",
        "OUCET",
        "NEET_UG",
        "ICAR_AIEEA",
        "JET_AGRICULTURE",
        "OUAT",
        "KERALA_CEE",
        // Karnataka UG
        "KCET_UG",
        "PGCET_KAR_UG",
        "KCET_MANAGEMENT",
        // UG College
        "CHRIST_CUET",
        "SYMBIOSIS_SET_UG",
        "AIMA_UGAT",
        "AMU_UG",
        "JAMIA_UG",
        "JAIN_UG",

        "NONE",
        null,
      ],
    },
    examType: {
      type: String,
      required: true,
      enum: ["NATIONAL", "STATE", "COLLEGE_BASED", "MERIT_BASED"],
    },
    minimumScore: { type: Number, min: 0 },
    scoreType: {
      type: String,
      enum: [
        "PERCENTILE",
        "RANK",
        "MARKS",
        "PERCENTAGE",
        "MERIT",
        "CUTOFF_LIST",
      ],
      default: "MARKS",
    },
    isAccepted: { type: Boolean, default: true },
    state: { type: String, trim: true },
    examYear: {
      type: Number,
      default: () => new Date().getFullYear(),
    },
    scoreValidity: { type: Number, min: 1 },
    utmLink: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
);

// ─── Subject Requirement ──────────────────────────────────────────────────────
const subjectRequirementSchema = new Schema(
  {
    subjectName: { type: String, required: true, trim: true },
    isMandatory: { type: Boolean, default: true },
    minimumMarks: { type: Number, min: 0 },
  },
  { _id: false }
);

// ─── Lateral Entry ────────────────────────────────────────────────────────────
const lateralEntrySchema = new Schema(
  {
    allowed: { type: Boolean, default: false },
    eligibleQualifications: [
      {
        type: String,
        enum: ["DIPLOMA", "POLYTECHNIC_DIPLOMA", "BSC_PCM", "BTECH"],
      },
    ],
    directAdmissionToYear: { type: Number },
    directAdmissionToSemester: { type: Number },
    lateralEntranceExam: {
      type: String,
      enum: [
        "AP_ECET", "TS_ECET", "KCET_LATERAL", "PGCET_LATERAL",
        "MHT_CET_LATERAL", "OJEE_LATERAL", "NONE", null,
      ],
      default: null,
    },
    seatsReserved: { type: Number, min: 0 },
    additionalDocuments: [{ type: String }],
  },
  { _id: false }
);

// ─── Work Experience ──────────────────────────────────────────────────────────
const workExperienceSchema = new Schema(
  {
    required: { type: Boolean, default: false },
    preferred: { type: Boolean, default: false },
    minimumMonths: { type: Number, min: 0 },
    maximumMonths: { type: Number, min: 0 },
    experienceType: [
      {
        type: String,
        enum: ["FULL_TIME", "PART_TIME", "INTERNSHIP", "ENTREPRENEURIAL", "ANY"],
      },
    ],
    documentsRequired: [{ type: String }],
  },
  { _id: false }
);

// ─── NRI Criteria ─────────────────────────────────────────────────────────────
const nriCriteriaSchema = new Schema(
  {
    applicable: { type: Boolean, default: false },
    seatsReserved: { type: Number, min: 0 },
    feeInUSD: { type: Number, min: 0 },
    feeInINR: { type: Number, min: 0 },
    additionalDocuments: [{ type: String }],
    eligibleCountries: [{ type: String }],
  },
  { _id: false }
);

// ─── State Counseling ─────────────────────────────────────────────────────────
const stateCounselingSchema = new Schema(
  {
    state: {
      type: String,
      required: true,
      enum: [
        "Andhra Pradesh", "Telangana", "Maharashtra", "Karnataka",
        "Tamil Nadu", "Uttar Pradesh", "West Bengal", "Rajasthan",
        "Delhi", "Gujarat", "Madhya Pradesh", "Odisha", "Bihar",
        "Kerala", "Punjab", "Haryana", "Jharkhand", "Assam",
        "Himachal Pradesh", "Uttarakhand", "Chhattisgarh", "All",
      ],
    },
    counselingBody: { type: String, trim: true },
    counselingPortal: { type: String, trim: true },
    counselingRounds: [
      {
        roundName: {
          type: String,
          enum: ["ROUND_1", "ROUND_2", "ROUND_3", "EXTENDED_ROUND", "SPOT_ROUND", "STRAY_VACANCY"],
        },
        startDate: { type: Date },
        endDate: { type: Date },
        _id: false,
      },
    ],
    acceptedExams: [{ type: String }],
    reservationApplicable: { type: Boolean, default: true },
    domicileCategories: [
      {
        type: String,
        enum: [
          "GENERAL_MERIT", "HORANADU_KANNADIGA", "GADINADU_KANNADIGA",
          "RURAL", "HYDERABAD_KARNATAKA", "MANAGEMENT_QUOTA", "NRI_QUOTA",
        ],
      },
    ],
    dcrcRequired: { type: Boolean, default: false },
    seatMatrix: {
      governmentQuota: { type: Number, min: 0 },
      managementQuota: { type: Number, min: 0 },
      nriQuota: { type: Number, min: 0 },
    },
  },
  { _id: false }
);

// ─── Eligibility Validation (master) ─────────────────────────────────────────
const eligibilityValidationSchema = new Schema(
  {
    courseType: {
      type: String,
      required: true,
      enum: [
        // "INTERMEDIATE", "BTECH", "MTECH",
        // "MBA_PGDM", "MBA_PGPM",
        // "UG_DEGREE", "BCA", "BBA", "BCOM",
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
    degreeStream: {
      type: String,
      enum: [
        "BSC_GENERAL",
        "BSC_SCIENCE",
        "BSC_BIOLOGY",
        "BSC_NURSING",
        "BSC_AGRICULTURE",
        "BSC_PHARMACY",
        "BSC_IT",
        "BSC_COMPUTER_SCIENCE",
        "BCOM_GENERAL",
        "BCOM_HONOURS",
        "BCOM_COMPUTERS",
        "BCOM_SAP",
        "BCOM_ACCOUNTING_TAXATION",
        "BCOM_TALLY_GST",
        "BA_GENERAL",
        "BA_HONOURS",
        "BA_ECONOMICS",
        "BCA",
        "BCA_AI_ML",
        "BCA_CYBER_SECURITY",
        "BCA_IBM_AI_ML",
        "BBA",
        "BBA_AVIATION",
        "BBA_AVIATION_LOGISTICS_SCM",
        "BBA_AVIATION_LOGISTICS_IBM",
        "BBA_LOGISTICS_SCM",
        "BBA_DIGITAL_SOCIAL_MEDIA",
        "BBA_IBM_BUSINESS_ANALYTICS",
        "BBA_LLB",
        "BALLB",
        "BFA",
        "BJMC",
        "BHM",
        "BPED",
        "BDES",
        "COMPUTER SCIENCE AND ENGINEERING",
        "COMPUTER SCIENCE",
        "CSE",
        "INFORMATION TECHNOLOGY",
        "IT",
        "ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING",
        "AI & ML",
        "AI-ML",
        "DATA SCIENCE",
        "CYBER SECURITY",
        "ELECTRONICS AND COMMUNICATION ENGINEERING",
        "ECE",
        "ELECTRICAL AND ELECTRONICS ENGINEERING",
        "EEE",
        "MECHANICAL ENGINEERING",
        "CIVIL ENGINEERING",
        "AERONAUTICAL ENGINEERING",
        "BIOTECHNOLOGY",
        "CHEMICAL ENGINEERING",
        "AUTOMOBILE ENGINEERING",
        null,
      ],
      default: null,
    },
    academicRequirements: {
      requiredQualification: {
        type: String,
        required: true,
        enum: [
          "CLASS_10",
          "CLASS_12_SCIENCE",
          "CLASS_12_COMMERCE",
          "CLASS_12_ARTS",
          "CLASS_12_ANY",
          "GRADUATION_ENGINEERING",
          "GRADUATION_ANY",
          "POST_GRADUATION",
        ],
      },
      minimumPercentage: { type: Number, required: true, min: 0, max: 100 },
      requiredSubjects: [subjectRequirementSchema],
      allowedStreams: [
        { type: String, enum: ["SCIENCE", "COMMERCE", "ARTS", "ANY"] },
      ],
      subjectGroup: {
        type: String,
        enum: ["PCM", "PCB", "PCMB", "COMMERCE_MATHS", "ANY", null],
        default: null,
      },
      passedIn: {
        type: String,
        enum: ["REGULAR", "COMPARTMENT", "IMPROVEMENT", "ANY"],
        default: "ANY",
      },
      appearingCandidatesAllowed: { type: Boolean, default: true },
    },
    ageCriteria: {
      minimumAge: { type: Number, min: 0 },
      maximumAge: { type: Number, min: 0 },
      asOnDate: { type: String },
    },
    acceptedEntranceExams: [entranceExamSchema],
    stateCounseling: [stateCounselingSchema],
    domicileRequirement: {
      required: { type: Boolean, default: false },
      state: { type: String },
      proofRequired: [{ type: String }],
    },
    categoryWiseCutoff: {
      general: { type: Number },
      obc: { type: Number },
      sc: { type: Number },
      st: { type: Number },
      ews: { type: Number },
      pwd: { type: Number },
      nri: { type: Number },
      cutoffType: {
        type: String,
        enum: [
          "EXAM_SCORE",
          "EXAM_RANK",
          "EXAM_PERCENTILE",
          "BOARD_PERCENTAGE",
          "CUET_SCORE",
        ],
        default: "BOARD_PERCENTAGE",
      },
    },
    gapYearPolicy: {
      allowed: { type: Boolean, default: true },
      maxGapYears: { type: Number, default: 2 },
      affidavitRequired: { type: Boolean, default: false },
    },
    // workExperience: { type: workExperienceSchema, default: () => ({}) },
    lateralEntry: { type: lateralEntrySchema, default: () => ({}) },
    nriCriteria: { type: nriCriteriaSchema, default: () => ({}) },
    reservationPolicy: {
      sc: { type: Number, min: 0, max: 100 },
      st: { type: Number, min: 0, max: 100 },
      obc: { type: Number, min: 0, max: 100 },
      ews: { type: Number, min: 0, max: 100 },
      pwd: { type: Number, min: 0, max: 100 },
      sportsQuota: { type: Number, min: 0, max: 100 },
      defenceQuota: { type: Number, min: 0, max: 100 },
      tfws: { type: Number, min: 0, max: 100 },
      supernumerary: { type: Boolean, default: false },
    },
    managementQuota: {
      applicable: { type: Boolean, default: false },
      seatsPercent: { type: Number, min: 0, max: 100 },
      separateFee: { type: Boolean, default: false },
      feeMultiplier: { type: Number },
      directAdmission: { type: Boolean, default: false },
    },
  },
  { _id: false },
);

module.exports = {
  yearlyFeeSchema,
  semesterFeeSchema,
  feeStructureSchema,
  ugDegreeVariantSchema,
  courseVariantSchema,
  entranceExamSchema,
  eligibilityValidationSchema,
};