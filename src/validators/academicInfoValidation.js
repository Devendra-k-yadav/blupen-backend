const { body } = require("express-validator");

const validateAcademicInfo = [
  body("tenthBoardOrUniversity").optional().isString().trim(),
  body("tenthCollegeName").optional().isString().trim(),
  body("tenthYearOfPassing")
    .optional()
    .isString()
    .matches(/^\d{4}$/, "g")
    .withMessage("Must be a valid 4-digit year"),
  body("tenthPercentage")
    .optional()
    .isString()
    .matches(/^(100(\.0+)?|\d?\d(\.\d+)?)%?$/)
    .withMessage("Must be a valid percentage (e.g., 95 or 95.5 or 95%)"),
  body("twelthBoardOrUniversity").optional().isString().trim(),
  body("twelthCollegeName").optional().isString().trim(),
  body("twelthYearOfPassing")
    .optional()
    .isString()
    .matches(/^\d{4}$/)
    .withMessage("Must be a valid 4-digit year"),
  body("twelthPercentage")
    .optional()
    .isString()
    .matches(/^(100(\.0+)?|\d?\d(\.\d+)?)%?$/)
    .withMessage("Must be a valid percentage"),
  body("twelthstream").optional().isString().trim(),

  
  body("lastQualification")
    .notEmpty()
    .withMessage("Last qualification is required")
    .isString()
    .trim(),

  body("lastBoardOrUniversity")
    .notEmpty()
    .withMessage("Board/University is required")
    .isString()
    .trim(),

  body("lastCollegeName")
    .notEmpty()
    .withMessage("College name is required")
    .isString()
    .trim(),

  body("lastYearOfPassing")
    .notEmpty()
    .withMessage("Year of passing is required")
    .isString()
    .matches(/^\d{4}$/)
    .withMessage("Must be a valid 4-digit year")
    .custom((value) => {
      const year = parseInt(value);
      if (year < 1950 || year > new Date().getFullYear() + 5) {
        throw new Error("Year seems unrealistic");
      }
      return true;
    }),

  body("lastPercentage")
    .notEmpty()
    .withMessage("Percentage/CGPA is required")
    .isString()
    .trim()
    .custom((value) => {
      const num = parseFloat(value.replace("%", ""));
      if (isNaN(num) || num < 0 || num > 100) {
        throw new Error("Percentage must be between 0 and 100");
      }
      return true;
    }),

  body("specialization")
    .notEmpty()
    .withMessage("Specialization is required")
    .isString()
    .trim(),

  
  body("tenthdoucment").optional().isString().trim(),
  body("twelthdocument").optional().isString().trim(),
  body("transfercertificate").optional().isString().trim(),
  body("aadharcard").optional().isString().trim(),
  body("passport").optional().isString().trim(),
  body("castedocument").optional().isString().trim(),
];

module.exports = validateAcademicInfo;
