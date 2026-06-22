const { Schema, model } = require("mongoose");

const savedInstituteCourseSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: "institueCourse",
    },
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "universities",
    },
    saveCategory: {
      type: String,
      enum: ["colleges", "institutecourse", "whitelist"],
      default: "colleges",
      required: true,
    },
    savedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const savedCourses = model("savedinstitutecourse", savedInstituteCourseSchema);

module.exports = { savedCourses };
