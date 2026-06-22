const { Schema, model } = require("mongoose");

const userDocumentSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: ["AADHAR", "10TH", "12TH", "CASTE", "INCOME"],
      required: true,
    },

    url: {
      type: String,
      required: true,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

module.exports = {
  UserDocument: model("UserDocument", userDocumentSchema),
};
