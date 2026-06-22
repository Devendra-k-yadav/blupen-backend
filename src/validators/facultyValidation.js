const { body } = require("express-validator");

const facultyValidation = [
  body("first_name")
    .trim()
    .notEmpty()
    .withMessage("First name is required")
    .isLength({ min: 2, max: 20 })
    .withMessage("First name must be between 2 and 20 characters")
    .isString()
    .withMessage("First name must be a string"),

  body("last_name")
    .trim()
    .notEmpty()
    .withMessage("Last name is required")
    .isLength({ min: 2, max: 20 })
    .withMessage("Last name must be between 2 and 20 characters")
    .isString()
    .withMessage("Last name must be a string"),

  body("email")
    .trim()
    .optional(),

  body("phone_number")
    .optional({ checkFalsy: true })
    .trim()   
    .isMobilePhone("en-IN")
    .withMessage("Invalid mobile number format")
    .isLength({ max: 10 })
    .withMessage("Phone number must be exactly 10 digits"),

  body("designation")
    .trim()
    .notEmpty()
    .withMessage("Designation is required")
    .isLength({ min: 1, max: 50 })
    .withMessage("Designation must be less than 50 characters"),

  body("qualifications.degree")
    .optional({ checkFalsy: true })
    .isString()
    .withMessage("Degree must be a string"),

  body("qualifications.university")
    .optional({ checkFalsy: true })
    .trim()
    .isString()
    .withMessage("University must be a string"),

  body("qualifications.year_of_passing")
    .optional({ checkFalsy: true })
    .isInt({ min: 1900, max: new Date().getFullYear() })
    .withMessage(
      `Year of passing must be a valid year between 1900 and ${new Date().getFullYear()}`
    ),

  body("experience")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Experience must be a positive number"),

  body("gender")
    .notEmpty()
    .withMessage("Gender is required")
    .isIn(["Male", "Female"])
    .withMessage("Gender must be either Male or Female"),

  body("department")
    .optional()
    .trim()
    .isString()
    .withMessage("Department must be a string"),

  body("status")
    .optional()
    .isIn(["Active", "Inactive", "On Leave"])
    .withMessage("Status must be Active, Inactive, or On Leave"),

  body("facultyImage")
    .optional()
    .isString()
    .withMessage("Faculty image must be a string URL"),
];

module.exports = facultyValidation;
