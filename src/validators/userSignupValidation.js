const { body, validationResult } = require("express-validator");

const userSignupValidation = [
  body("mobileNumber").notEmpty().withMessage("Mobile number is required")
    .isMobilePhone()
    .withMessage("Invalid mobile number format")
]

module.exports = {
    userSignupValidation
}