const { mongoose, Schema } = require("mongoose");

const reviewSchema = new Schema(
  {
    collegeId: { type: Schema.Types.ObjectId, ref: "universities" },
    userId: { type: Schema.Types.ObjectId, ref: "users" },
    rating: { type: Number, required: true },
    comments: { type: String, required: true },
    date: { type: Date, required: true },
    facilityName: { type: String, required: true },
    reply: {
      text: { type: String },
      date: { type: Date },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Review", reviewSchema);
