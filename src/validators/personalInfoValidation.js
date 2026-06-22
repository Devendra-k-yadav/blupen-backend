const { body } = require("express-validator");

const personalInfoValidation = [
  body("fullName")
    .exists({ checkFalsy: true })
    .withMessage("Full name is required")
    .isLength({ min: 3, max: 50 })
    .withMessage("Full name must be between 3 and 50 characters")
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage("Full name must contain only letters and spaces"),

  body("dateOfBirth")
    .exists({ checkFalsy: true })
    .withMessage("Date of Birth is required")
    .isISO8601()
    .withMessage("Date of Birth must be a valid date"),

  body("gender")
    .exists({ checkFalsy: true })
    .withMessage("Gender is required")
    .isIn(["male", "female", "Other"])
    .withMessage("Gender must be Male, Female, or Other"),

  body("city")
    .exists({ checkFalsy: true })
    .withMessage("City is required")
    .isLength({ min: 2 })
    .withMessage("City name must be at least 2 characters long"),

  // Caste is now OPTIONAL
  body("caste")
    .optional({ checkFalsy: true })
    .isLength({ min: 2, max: 50 })
    .withMessage("Caste must be between 2 and 50 characters")
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage("Caste must contain only letters and spaces"),

  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format")
    .normalizeEmail(),

  body("zipcode")
    .exists({ checkFalsy: true })
    .withMessage("Zipcode is required")
    .isPostalCode("IN")
    .withMessage("Invalid Indian zipcode"),

  body("state")
    .exists({ checkFalsy: true })
    .withMessage("State is required"),

  body("flag")
    .exists({ checkFalsy: true })
    .withMessage("Flag is required")
    .isIn(["personal"])
    .withMessage("Flag must be 'personal'"),
];

module.exports = personalInfoValidation;