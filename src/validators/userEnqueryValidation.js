const { body } = require("express-validator");

const userEnqueryValidation = [
  body("fullName")
    .notEmpty()
    .withMessage("Full Name is required")
    .isString()
    .withMessage("Full Name must be a string")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Full Name must be between 2 and 50 characters"),
  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format"),
  body("mobileNumber")
    .notEmpty()
    .withMessage("Mobile Number is required")
    .isMobilePhone()
    .withMessage("Invalid mobile number"),
  body("courseInterested")
    .notEmpty()
    .withMessage("Course Interested is required")
    .isIn([
      "Engineering",
      "Medical",
      "Management",
      "Law",
      "Arts",
      "Science",
      "Commerce",
      "Other",
    ])
    .withMessage("Invalid course selection"),
  body("message")
    .optional()
    .isString()
    .withMessage("Message must be a string")
    .trim()
    .isLength({ max: 500 })
    .withMessage("Message can be up to 500 characters long"),
];

module.exports = {
  userEnqueryValidation,
};
