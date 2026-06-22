const { Schema, model } = require("mongoose");

const branchMasterSchema = new Schema(
  {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: "CourseMaster",
      required: true,
    },

    name: {
      type: String, // CSE, ECE, MECs
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

module.exports = {
  BranchMaster: model("BranchMaster", branchMasterSchema),
};
