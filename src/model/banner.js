const { Schema, model } = require("mongoose");

const bannerSchema = new Schema({
  logo: {
    type: String,
    required: true,
  },
  bannertype: {
    type: String,
    required: true,
    enum: ["admission", "courses", "loan"],
  },
  active: {
    type: Boolean,
    default: true
  },
});

const Banners = model("banner", bannerSchema);

module.exports = Banners;
