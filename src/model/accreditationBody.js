const { Schema, model } = require("mongoose");

const accreditationBodySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 100,
    },

    code: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 20,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 300,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

module.exports = {
  AccreditationBody: model("AccreditationBody", accreditationBodySchema),
};
