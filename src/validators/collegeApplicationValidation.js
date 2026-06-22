const { body } = require("express-validator");

const acceptApplication = [
  body("status")
    .notEmpty()
    .withMessage("Status is Required")
    .isIn(["pending", "accepted", "rejected"])
    .withMessage(
      "Invalid Status. Status Must be one of accepted, pending, rejected"
    ),
  body("applicationId")
    .notEmpty()
    .isString()
    .withMessage("ApplicationId is Required"),
];

module.exports = { acceptApplication };
