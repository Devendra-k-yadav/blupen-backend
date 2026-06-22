const { body, validationResult } = require("express-validator");

const personalInfo = [  
  body("type")
    .notEmpty()
    .withMessage("Admission type is required")
    .isIn(["Admission", "Admission"])
    .withMessage('Admission type must be either "Student" or "Parents"'),
  body("fullName")
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ min: 3, max: 50 })
    .withMessage("Full name must be between 3 and 50 characters")
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage("Full name can only contain alphabets and spaces"),
  body("dateOfBirth")
    .notEmpty()
    .withMessage("Date of birth is required")
    .isDate()
    .withMessage("Date of birth must be a valid date")
    .custom((value) => {
      if (new Date(value) > Date.now()) {
        throw new Error("Date of birth must be in the past");
      }
      return true;
    }),
  body("gender")
    .notEmpty()
    .withMessage("Gender is required")
    .isIn(["male", "female"])
    .withMessage("Gender must be either male or female"),
  body("caste").notEmpty().withMessage("Caste is required"),
  body("city").notEmpty().withMessage("City is required"),
  body("zipcode").notEmpty().withMessage("Zipcode is required"),
  body("state").notEmpty().withMessage("State is required"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 400,
        errors: errors.array(),
      });
    }
    next();
  },
];

const academicinfoValidation = [
  body("lastQualification")
    .notEmpty()
    .withMessage("Last qualification is required"),
  body("specialization").notEmpty().withMessage("Specialization is required"),
  body("collegeName").notEmpty().withMessage("College name is required"),
  body("yearOfPassing").notEmpty().withMessage("Year of passing is required"),
  body("percentage").notEmpty().withMessage("Percentage is required"),
  body("boardOrUniversity").notEmpty().withMessage("boardOrUniversity is required"),
  body("_id").notEmpty().withMessage("Id is required")
];

module.exports = { academicinfoValidation,personalInfo };
