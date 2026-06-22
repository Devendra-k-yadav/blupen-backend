const { Schema, model } = require("mongoose");

const citySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },

    latitude: String,

    longitude: String,

    stateId: {
      type: Schema.Types.ObjectId,
      ref: "State",
      required: true,
      index: true,
    },
  },
  { timestamps: true },
);

module.exports = { City: model("City", citySchema) };
