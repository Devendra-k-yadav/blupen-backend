const { Schema, model } = require("mongoose");

const accreditationSchema = new Schema(
  {
    accreditationBody: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    accreditationStatus: {
      type: String,
      enum: [
        "Accredited",
        "Approved",
        "Recognized",
        "Provisionally Accredited",
        "Not Accredited",
        "Pending",
        "Expired",
        "Revoked",
        "Under Review",
      ],
      required: true,
      default: "Pending",
    },

    accreditationDate: { type: Date },
    certificateNumber: { type: String, maxlength: 100 },

    collegeId: {
      type: Schema.Types.ObjectId,
      ref: "College",
      required: true,
      index: true,
    },

    validFrom: { type: Date },
    validTill: { type: Date },

    accreditationCertificate: { type: String }, // file URL

    accreditationScore: { type: Number, min: 0, max: 100 },
    accreditationGrade: { type: String, maxlength: 10 },
    accreditationReport: { type: String },

    remarks: { type: String, maxlength: 500 },
  },
  { timestamps: true },
);

module.exports = {
  Accreditation: model("Accreditation", accreditationSchema),
};
