const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const recentSearchSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "users", required: true },
    colleges: [{ type: Schema.Types.ObjectId, ref: "universities" }],
    createdAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("RecentSearch", recentSearchSchema);
