const { body } = require("express-validator");

const createCollegeCourseValidators = [
  body("branchName")
    .notEmpty()
    .withMessage("Branch Name is required")
    .isString()
    .withMessage("Branch Name must be a string"),

  body("eligibility")
    .notEmpty()
    .withMessage("Eligibility is required")
    .isNumeric()
    .withMessage("Eligibility must be a number")
    .isInt({ min: 0 })
    .withMessage("Eligibility must be a non-negative number"),

  body("courseName")
    .notEmpty()
    .withMessage("Course Name is required")
    .isString()
    .withMessage("Course Name must be a string"),

  body("applicationStart")
    .notEmpty()
    .withMessage("Application Start Date is required")
    .isISO8601()
    .withMessage("Application Start Date must be a valid date"),

  body("applicationEnd")
    .notEmpty()
    .withMessage("Application End Date is required")
    .isISO8601()
    .withMessage("Application End Date must be a valid date"),

  body("availableSeats")
    .notEmpty()
    .withMessage("Available Seats are required")
    .isNumeric()
    .withMessage("Available Seats must be a number")
    .isInt({ min: 0 })
    .withMessage("Available Seats must be a non-negative number"),

  body("cutoffmarks")
    .notEmpty()
    .withMessage("Cutoff Marks are required")
    .isNumeric()
    .withMessage("Cutoff Marks must be a number")
    .isInt({ min: 0 })
    .withMessage("Cutoff Marks must be a non-negative number"),

  body("duration")
    .notEmpty()
    .withMessage("Duration is required")
    .isString()
    .withMessage("Duration must be a string")
    .isIn(["1 year", "2 years", "3 years", "4 years", "5 years"])
    .withMessage(
      "Duration must be one of the following: 1 year, 2 years, 3 years, 4 years, 5 years"
    ),

  body("feeDetails")
    .notEmpty()
    .withMessage("Fee Details are required")
    .isObject()
    .withMessage("Fee Details must be an object"),

  body("entranceExam")
    .notEmpty()
    .withMessage("Entrance Exam is required")
    .isString()
    .withMessage("Entrance Exam must be a string"),

  body("eligibilityCriteria")
    .notEmpty()
    .withMessage("Eligibility Criteria is required")
    .isString()
    .withMessage("Eligibility Criteria must be a string"),
];

module.exports = { createCollegeCourseValidators };
