const { Schema, model } = require("mongoose");

const entranceExamSchema = new Schema({
  examName: { type: String, required: true, unique: true },
  courses: [{ type: Schema.Types.ObjectId, ref: "CourseType" }],
});

const EntranceExam  = model("EntranceExam", entranceExamSchema);

module.exports = EntranceExam;
