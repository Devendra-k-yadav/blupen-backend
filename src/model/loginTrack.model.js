const { Schema, model } = require("mongoose");

const loginTrackSchema = new Schema({
  email: { type: String, required: true },
  role: { type: String, required: true },
  userId: { type: Schema.Types.ObjectId, ref: "auth" },
  ip: { type: String, required: true },
  device: { type: String, required: true },
  status: { type: String, enum: ["success", "failed"], required: true },
  reason: { type: String },
  loginTime: { type: Date, default: Date.now },
});

const LoginTrack = model("LoginTrack", loginTrackSchema);

module.exports = LoginTrack;
