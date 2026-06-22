const { Schema, model } = require("mongoose");

const faqSchema = new Schema(
  {
    question: {
      type: String,
      trim: true,
    },
    answer: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true },
);

const Faq = model("Faq", faqSchema);

module.exports = Faq;
