const { Schema, model } = require("mongoose");

const systemPermissionSchema = new Schema({
  collegeId: { type: Schema.Types.ObjectId, ref: "universities" },
  name: { type: String, required: true, unique: true },
  description: { type: String },
  view: { type: Boolean, default: false },
  create: { type: Boolean, default: false },
  edit: { type: Boolean, default: false },
});

const SystemPermission = model("SystemPermission", systemPermissionSchema);

module.exports = SystemPermission;
