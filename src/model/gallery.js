const mongoose = require("mongoose");

const gallerySchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    category: {
      type: String,
      enum: [
        "Campus",
        "Events",
        "Sports",
        "Cultural",
        "Academic",
        "Labs",
        "Classrooms",
        "Library",
        "Hostel",
        "Infrastructure",
        "Placements",
        "Workshops",
        "Seminars",
        "Festivals",
        "Industrial Visits",
        "Convocation",
        "Other",
      ],
      default: "Campus",
    },

    media: [
      {
        url: {
          type: String,
          required: true,
        },

        type: {
          type: String,
          enum: ["image", "video"],
          required: true,
        },

        caption: {
          type: String,
          default: "",
        },

        thumbnail: {
          type: String, // Optional for videos
          default: "",
        },
      },
    ],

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

module.exports = {
  Gallery: mongoose.models.Gallery || mongoose.model("Gallery", gallerySchema),
};
