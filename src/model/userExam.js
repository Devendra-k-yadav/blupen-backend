const { Schema, model } = require("mongoose");

const userExamSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    examName: {
      type: String, // EAMCET, JEE
      required: true,
    },

    rank: Number,
    score: Number,
    hallTicketNumber: String,
    year: Number,
  },
  { timestamps: true },
);

module.exports = {
  UserExam: model("UserExam", userExamSchema),
};
