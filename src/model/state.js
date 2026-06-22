const { Schema, model } = require("mongoose");

const statesSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },

    stateCode: {
      type: String,
      required: true,
    },

    type: String,

    latitude: String,

    longitude: String,
  },
  { timestamps: true },
);

module.exports = {
  State: model("State", statesSchema),
};
