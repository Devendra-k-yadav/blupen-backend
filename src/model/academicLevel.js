const { Schema, model } = require("mongoose");

const academicLevelSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    key: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 2,
      maxlength: 30,
    },

    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "AcademicCategory",
      required: true,
    },

    order: {
      type: Number,
      min: 1,
      max: 100,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

// prevent duplicate key per category
academicLevelSchema.index({ key: 1, categoryId: 1 }, { unique: true });

module.exports = {
  AcademicLevel: model("AcademicLevel", academicLevelSchema),
};
