const { Schema, model } = require("mongoose");

const collegeEvents = new Schema(
  {
    collegeId: { type: Schema.Types.ObjectId, ref: "universities" },
    eventName: {
      type: String,
    //   enum: ["events", "campus", "videos"],
    //   default: "events",
      required: true,
    },
    eventdescription: { type: String },
    eventDate: { type: Date, default: Date.now, required: true },
    eventImage: { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

module.exports = model("collegeevents", collegeEvents);
