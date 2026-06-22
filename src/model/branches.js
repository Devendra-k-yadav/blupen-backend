const { Schema, model } = require("mongoose");

const brancheSchema = new Schema({
  courseName: {
    type: Schema.Types.ObjectId,
    ref: "Coursetype",
    required: true,
  },
  collegeId: {
    type: Schema.Types.ObjectId,
    ref: "universities",
    required: true,
  },
  branchName: {
    type: String,
    required: true,
  },
});

module.exports = model("Branchnames", brancheSchema);
