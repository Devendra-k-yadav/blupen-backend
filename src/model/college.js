const { Schema, model } = require("mongoose");

const collegeSchema = new Schema(
  {
    //  REQUIRED (Onboarding)
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 200,
    },

    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      minlength: 2,
      maxlength: 20,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // 🔹 BASIC DETAILS (UI matched)
    abbreviation: {
      type: String,
      trim: true,
      maxlength: 20,
    },

    establishedYear: {
      type: Number,
      min: 1800,
      max: new Date().getFullYear(),
    },

    managementType: {
      type: String,
      trim: true,
    },

    affiliatedUniversity: {
      type: String,
      trim: true,
      maxlength: 200,
    },

    genderIntake: {
      type: String,
    },

    registrationType: {
      type: String,
      enum: ["aishe_code", "registration_number"],
    },

    aisheCode: {
      type: String,
      trim: true,
      maxlength: 50,
    },

    registrationNumber: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    isAutonomous: {
      type: Boolean,
      default: false,
    },

    // 🔹 MEDIA
    logo: String,
    bannerImage: String,
    brochure: String,

    gallery: [String],

    virtualTourUrl: String,

    // 🔹 ABOUT (Updated as per UI)
    about: {
      shortDescription: String,
      fullDescription: String,
      vision: String, // 🔥 added
      mission: String, // 🔥 added
    },

    // 🔹 LOCATION (updated from UI)
    address: {
      line1: String,
      city: String,
      state: String,
      district: String,
      pincode: String,
      areaType: String, // 🔥 added (urban/rural)
      landmark: String, // 🔥 added
    },

    coordinates: {
      latitude: Number,
      longitude: Number,
      googleMapLink: String,
    },

    // 🔹 CONTACT
    contact: {
      admissions: {
        phone: String,
        email: String,
        timings: String,
      },
      enquiry: {
        phone: String,
        email: String,
      },
      whatsapp: {
        number: String,
        timings: String,
      },
      website: String,
      applicationPortal: String, // 🔥 added from UI
    },

    // 🔹 SOCIAL
    socialMedia: {
      facebook: String,
      instagram: String,
      youtube: String,
      twitter: String,
    },

    // 🔹 MANAGEMENT
    management: {
      chairman: {
        name: String,
      },
      principal: {
        name: String,
      },
    },

    // 🔹 HIGHLIGHTS & AWARDS
    highlights: [String],

    awards: [
      {
        title: String,
        description: String,
        year: Number,
        level: String,
      },
    ],

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },

    rejectionReason: {
      type: String,
      maxlength: 500,
    },

    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    approvedAt: {
      type: Date,
    },

    // 🔹 SYSTEM
    isActive: {
      type: Boolean,
      default: false,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

module.exports = { College: model("College", collegeSchema) };
