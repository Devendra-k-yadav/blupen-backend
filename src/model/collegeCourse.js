const { Schema, model } = require("mongoose");

const collegeCourseSchema = new Schema(
  {
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: true,
    },

    courseMasterId: {
      type: Schema.Types.ObjectId,
      ref: "CourseMaster",
      required: true,
    },

    duration: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    months: {
      type: Number,
      required: true,
      min: 0,
      max: 12,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

module.exports = {
  CollegeCourse: model("CollegeCourse", collegeCourseSchema),
};
