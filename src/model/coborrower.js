const { Schema, model } = require("mongoose");

const CoBorrowerSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "users",
  },
  name: {
    type: String,
    required: true,
  },
  mobile: {
    type: String,
    required: true,
  },
  relation: {
    type: String,
    required: true,
  },
  employmentStatus: {
    type: String,
    required: true,
    enum: ["employed", "self-employed", "unemployed", "retired", "student"],
  },
  aadharCard: {
    type: String,
    required: true,
  },
  panCard: {
    type: String,
    required: true,
  },
  permanentAddressProof: {
    type: String,
    required: true,
  },
  passportSizePhoto: {
    type: String,
    required: true,
  },
});

module.exports = model("CoBorrower", CoBorrowerSchema);
