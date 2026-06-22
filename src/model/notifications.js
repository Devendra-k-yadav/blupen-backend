const { Schema, model } = require("mongoose");

const notificationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "users" },
  collegeId: { type: Schema.Types.ObjectId, ref: "auth" },
  courseId: { type: Schema.Types.ObjectId, ref: "Course" },
  branchId: { type: Schema.Types.ObjectId, ref: "Branch" },
  type: { type: String },
  title: { type: String },
  description: { type: String },
  isallowemailNotification: { type: Boolean, default: false },
  isallowpushNotification: { type: Boolean, default: false },
  newsandupdates: { type: Boolean, default: false },
  tipsandtutorials: { type: Boolean, default: false },
  comments: { type: Boolean, default: false },
  reminders: { type: Boolean, default: false },
  message: { type: String },
  isRead: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now },
});

const notificationdetails = model("Notification", notificationSchema);

module.exports = notificationdetails;
