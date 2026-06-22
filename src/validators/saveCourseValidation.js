const { body, validationResult } = require("express-validator");
const { default: mongoose } = require("mongoose");

const saveCourseValidation = [
  body("saveCategory")
    .exists({ checkFalsy: true })
    .withMessage("Save Category is required")
    .isIn(["colleges", "institutecourse", "whitelist"])
    .withMessage(
      "Save Category must be one of: 'colleges', 'institutecourse', or 'whitelist'"
    ),

  body("collegeId").custom((value, { req }) => {
    const category = req.body.saveCategory;
    if (category === "colleges") {
      if (!value) {
        return errorHandler(
          res,
          "College ID is required when saveCategory is 'colleges'",
          400
        );
      }
      if (!mongoose.Types.ObjectId.isValid(value)) {
        return errorHandler(res, "Invalid College ID format", 400);
      }
    }

    return true;
  }),

  body("courseId").custom((value, { req }) => {
    const category = req.body.saveCategory;

    if (category !== "colleges") {
      if (!value) {
        return errorHandler(
          res,
          "Course ID is required when saveCategory is not 'colleges'",
          400
        );
      }
      if (!mongoose.Types.ObjectId.isValid(value)) {
        return errorHandler(res, "Invalid Course ID format", 400);
      }
    }

    return true;
  }),
];

module.exports = saveCourseValidation;
