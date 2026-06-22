const mongoose = require("mongoose");

const facilitySchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      enum: [
        "Library",
        "Laboratory",
        "Hostel",
        "Cafeteria",
        "Auditorium",
        "Transport",
        "WiFi",
        "Medical Facility",
        "Other",
      ],
    },

    description: {
      type: String,
      default: "",
    },

    icon: {
      type: String, // optional small icon image URL
      default: "",
    },

    images: [
      {
        url: {
          type: String,
          required: true,
        },
      },
    ],

    displayOrder: {
      type: Number,
      default: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

facilitySchema.index({ collegeId: 1, name: 1 }, { unique: true });

module.exports = {
  Facility: mongoose.models.Facility || mongoose.model("Facility", facilitySchema),
};
