const { Schema, model } = require("mongoose");

const collegeBranchSchema = new Schema(
  {
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: true,
    },

    collegeCourseId: {
      type: Schema.Types.ObjectId,
      ref: "CollegeCourse",
      required: true,
    },

    branchMasterId: {
      type: Schema.Types.ObjectId,
      ref: "BranchMaster",
      required: true,
    },

    totalSeats: {
      type: Number,
      min: 1,
      max: 1000,
      required: true,
    },

    availableSeats: {
      type: Number,
      min: 0,
      default: function () {
        return this.totalSeats;
      },
    },

    // Admission window
    admission: {
      startDate: {
        type: Date,
        required: true,
      },
      endDate: {
        type: Date,
        required: true,
      },
      isOpen: {
        type: Boolean,
        default: true,
      },
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

module.exports = {
  CollegeBranch: model("CollegeBranch", collegeBranchSchema),
};
