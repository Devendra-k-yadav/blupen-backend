const { Schema } = require("mongoose");

const entranceExamSchema = new Schema(
  {
    examName: {
      type: String,
      required: true,
      enum: [
        // Engineering
        "JEE_MAIN",
        "JEE_ADVANCED",
        "EAMCET_AP",
        "EAMCET_TS",
        "KCET",
        "COMEDK",

        // Medical
        "NEET_UG",

        // MBA
        "CAT",
        "MAT",
        "XAT",
        "CMAT",
        "GMAT",
        "APICET",
        "TSICET",

        // UG Common
        "CUET_UG",

        // Generic
        "BOARD_MERIT",
        "NONE",
      ],
    },

    examType: {
      type: String,
      required: true,
      enum: ["NATIONAL", "STATE", "UNIVERSITY", "MERIT", "OTHER"],
    },

    scoreType: {
      type: String,
      enum: ["MARKS", "RANK", "PERCENTILE", "PERCENTAGE"],
      default: "MARKS",
    },

    minimumScore: {
      type: Number,
      min: 0,
    },

    maxScore: {
      type: Number,
      min: 0,
    },

    examYear: {
      type: Number,
      default: () => new Date().getFullYear(),
    },

    scoreValidityYears: {
      type: Number,
      default: 1,
    },

    state: {
      type: String, // useful for CET exams
    },

    isMandatory: {
      type: Boolean,
      default: false,
    },

    notes: {
      type: String,
    },
  },
  { _id: false },
);
