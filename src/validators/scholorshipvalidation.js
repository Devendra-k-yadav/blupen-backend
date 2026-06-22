const { body } = require("express-validator");

const validateApplyScholorship = [
  body("student_id").notEmpty().withMessage("Student Id is Required"),
  body("college_id").notEmpty().withMessage("College Id is Required"),
];

const validateCollegeApplication = [
  body("collegeId").notEmpty().withMessage("College Id is Required"),
  body("courseId").notEmpty().withMessage("course Id is Required"),
  body("branchId").notEmpty().withMessage("branch Id is Required"),
  body("branchName").notEmpty().withMessage("branchName is Required"),
];

module.exports = { validateApplyScholorship, validateCollegeApplication };
