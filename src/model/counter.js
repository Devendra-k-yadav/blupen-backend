const mongoose = require("mongoose");

const counterSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      unique: true, // branch, course, student, etc.
      index: true,
    },
    count: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

module.exports = {
  Counter: mongoose.model("Counter", counterSchema),
};
