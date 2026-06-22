const express = require("express");
const router = express.Router({ mergeParams: true });

const validator = require("../../middlewares/validator");
const validateMongoId = require("../../middlewares/validateMongoId");
const authenticateUser = require("../../middlewares/auth");
const checkCollegeAccess = require("../../middlewares/authorizeCollegeAccess");
const courseController = require("../../controller/collegeAdmin/course.controller");
const { createCourseValidation, updateCourseValidation } = require("../../validators/collegeCourse.validation");


router
  .route("/")
  .get([authenticateUser,  checkCollegeAccess("owner"), validateMongoId("collegeId")], courseController.getCollegeCourses)
  .post([authenticateUser, checkCollegeAccess("owner"), validateMongoId("collegeId"), validator(createCourseValidation)], courseController.createCollegeCourse);

router
  .route("/:courseId")
  .patch([authenticateUser, checkCollegeAccess("owner"), validateMongoId("collegeId"), validateMongoId("courseId"), validator(updateCourseValidation)], courseController.updateCollegeCourse)
  .delete([authenticateUser, checkCollegeAccess("owner"), validateMongoId("collegeId"), validateMongoId("courseId")], courseController.deleteCollegeCourse);


module.exports = router;