// // validators/placementValidator.js
// const { body } = require("express-validator");

// const validatePlacement = [
//   body("studentName")
//     .notEmpty()
//     .withMessage("studentName is required")
//     .trim()
//     .isLength({min:2,max:50})
//     .isString()
//     .withMessage("studentName must be a string"),

//   body("studentRollNumber")
//     .optional()
//     // .withMessage("studentRollNumber is required")
//     .isString()
//     .trim()
//     .isLength({min:2,max:20})
//     .withMessage("studentRollNumber must be a string"),

//   body("branchName")
//     .notEmpty()
//     .withMessage("branchName is required")
//     .isString()
//     .trim()
//     .withMessage("branchName must be a string"),

//   body("package")
//     .notEmpty()
//     .withMessage("package is required")
//     .isNumeric()
//     .withMessage("package must be a number")
//     .isFloat({ min: 0 })
//     .withMessage("package cannot be negative"),

//   body("companyName")
//     .notEmpty()
//     .withMessage("companyName is required")
//     .isString()
//     .withMessage("companyName must be a string")
//     .trim(),

//   body("jobTitle")
//     .notEmpty()
//     .withMessage("jobTitle is required")
//     .isString()
//     .withMessage("jobTitle must be a string")
//     .trim(),

//   body("placementYear")
//     .optional()
//     // .withMessage("placementYear is required")
//     .isInt({ min: 2000, max: 9999 })
//     .withMessage("placementYear must be a valid year"),

//   body("cgpa")
//     .optional()
//     // .withMessage("cgpa is required")
//     .isFloat({ min: 0, max: 10 })
//     .withMessage("cgpa must be between 0 and 10"),

//   body("yearOfPassout")
//     .optional()
//     // .withMessage("yearOfPassout is required")
//     .isInt({ min: 2020, max: 9999 })
//     .withMessage("yearOfPassout must be a valid year"),

//   body("studentphoto")
//     .optional()
//     .isString()
//     .withMessage("studentphoto must be a URL or string"),
// ];


// module.exports = {validatePlacement}

// validators/placementValidator.js
const { body } = require("express-validator");

const validatePlacement = [
  body("studentName")
    .optional()
    .trim()
    .isString().withMessage("studentName must be a string")
    .isLength({ min: 2, max: 50 }).withMessage("studentName must be between 2 and 50 characters"),

  body("studentRollNumber")
    .optional()
    .trim()
    .isString().withMessage("studentRollNumber must be a string")
    .isLength({ min: 2, max: 20 }).withMessage("studentRollNumber must be between 2 and 20 characters"),

  body("courseName")
    .optional()
    .isMongoId().withMessage("courseName must be a valid ID"),

  body("branchName")
    .optional()
    .isMongoId().withMessage("branchName must be a valid ID"),

  body("package")
    .optional()
    .isFloat({ min: 0 }).withMessage("package must be a non-negative number"),

  body("companyName")
    .optional()
    .trim()
    .isString().withMessage("companyName must be a string"),

  body("jobTitle")
    .optional()
    .trim()
    .isString().withMessage("jobTitle must be a string"),

  body("placementYear")
    .optional()
    .isInt({ min: 2000, max: 9999 }).withMessage("placementYear must be a valid year between 2000 and 9999"),

  body("cgpa")
    .optional()
    .isFloat({ min: 0, max: 10 }).withMessage("cgpa must be between 0 and 10"),

  body("yearOfPassout")
    .optional()
    .isInt({ min: 2020, max: 9999 }).withMessage("yearOfPassout must be a valid year between 2020 and 9999"),

  body("studentphoto")
    .optional()
    .isString().withMessage("studentphoto must be a valid string or URL"),

  body("placementStatus")
    .optional()
    .isIn(["placed", "not_placed", "internship", "higher_studies", "entrepreneurship"])
    .withMessage("placementStatus must be one of: placed, not_placed, internship, higher_studies, entrepreneurship"),

  body("offerType")
    .optional()
    .isIn(["on-campus", "off-campus", "pool-campus", "internship"])
    .withMessage("offerType must be one of: on-campus, off-campus, pool-campus, internship"),

  body("joiningDate")
    .optional()
    .isISO8601().withMessage("joiningDate must be a valid date (ISO 8601 format)"),

  body("jobLocation")
    .optional()
    .trim()
    .isString().withMessage("jobLocation must be a string"),
];

module.exports = { validatePlacement };