const { Schema, model } = require("mongoose");

const courseMasterSchema = new Schema(
  {
    name: {
      type: String, // B.Tech, MBA
      required: true,
      unique: true,
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

module.exports = {
  CourseMaster: model("CourseMaster", courseMasterSchema),
};
