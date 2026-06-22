const { body, validationResult } = require("express-validator");

const uploadDocumentValidation = [
  body("type")
    .exists({ checkFalsy: true })
    .withMessage("Document Type is required")
    .isIn([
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
    ])
    .withMessage("Invalid Document Type"),
];

module.exports = {
  uploadDocumentValidation,
};
