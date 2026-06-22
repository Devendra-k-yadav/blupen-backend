const mongoose = require("mongoose");

const collegeReviewSchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "universities",
      required: true,
      index: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "auth",
      required: true,
      index: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    categories: {
      teachingQuality: {
        type: Number,
        enum: [1, 2, 3, 4, 5],
      },

      infrastructure: {
        type: Number,
        enum: [1, 2, 3, 4, 5],
      },

      placements: {
        type: Number,
        enum: [1, 2, 3, 4, 5],
      },

      campusLife: {
        type: Number,
        enum: [1, 2, 3, 4, 5],
      },

      faculty: {
        type: Number,
        enum: [1, 2, 3, 4, 5],
      },

      valueForMoney: {
        type: Number,
        enum: [1, 2, 3, 4, 5],
      },

      location: {
        type: Number,
        enum: [1, 2, 3, 4, 5],
      },
    },

    review: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },

    isApproved: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

// Prevent duplicate reviews by same user
collegeReviewSchema.index({ collegeId: 1, userId: 1 }, { unique: true });

module.exports = {
  CollegeReview: mongoose.model("CollegeReview", collegeReviewSchema),
};
