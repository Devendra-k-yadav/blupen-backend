const { Schema, model } = require("mongoose");

const uploadDocumentSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "users",
    },
    type: {
      type: String,
      enum: [
        "tenthdoucment",
        "twelthdocument",
        "transfercertificate",
        "castedocument",
        "aadharcard",
        "passport",
        "collegelogo",
        "collegeaccridation",
        "collegecourse",
        "collegeevent",
        "graduation",
        "migration",
        "domicile"
      ],
      default: "tenthdoucment",
    },
    fileurl: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const uploadDocs = model("uploadDocument", uploadDocumentSchema);

module.exports = uploadDocs;
