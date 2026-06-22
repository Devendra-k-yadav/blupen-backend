const { body } = require("express-validator");

const validateCourseType = [
  body("course")
    .notEmpty()
    .withMessage("Course type is required")
    .isIn([
      "INTERMEDIATE",
      "BTECH",
      "BE",
      "MTECH",
      "MBA_PGDM",
      "MBA_PGPM",
      "UG_DEGREE",
      "BCA",
      "BBA",
      "BCOM",
      "BA",
      "BSC",
      "MA",
      "MSC",
      "MCOM",
      "LAW",
      "LLB",
      "BA_LLB",
      "BBA_LLB",
      "LLM",
      "PGDM",
    ])
    .withMessage("Invalid course type"),

  body("courseLogo").optional(),

  body("requiredDocuments")
    .optional()
    .isArray()
    .withMessage("Required documents must be an array"),

  body("requiredDocuments.*")
    .optional()
    .isIn([
      "10th Marksheet",
      "12th Marksheet",
      "Transfer Certificate",
      "Migration Certificate",
      "Aadhar Card",
      "PAN Card",
      "Passport Size Photo",
      "Birth Certificate",
      "Caste Certificate",
      "Income Certificate",
      "Domicile Certificate",
      "Previous Degree Certificate",
      "Character Certificate",
      "Medical Certificate",
      "Gap Certificate",
      "Passport",
      "Visa",
      "Other",
    ])
    .withMessage("Invalid document type"),
];

module.exports = { validateCourseType };
