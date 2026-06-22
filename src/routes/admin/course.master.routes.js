const express = require("express");
const router = express.Router();

const validator = require("../../middlewares/validator");
const validateMongoId = require("../../middlewares/validateMongoId");
const authenticateUser = require("../../middlewares/auth");
const authorizeRole = require("../../middlewares/authorizeRole");
const courseMasterController = require("../../controller/admin/course.master.controller");
const {
  createCourseValidation,
  updateCourseValidation
} = require("../../validators/courseMaster.validation");

router
  .route("/")
  .post([authenticateUser, authorizeRole("college_super_admin", "super_admin"), validator(createCourseValidation)], courseMasterController.createCourse)
  .get([authenticateUser], courseMasterController.getCourses)

router
  .route("/:id")
  .get([authenticateUser], validateMongoId(), courseMasterController.getCourseById)
  .patch([authenticateUser, authorizeRole("college_super_admin", "super_admin"), validateMongoId(), validator(updateCourseValidation)], courseMasterController.updateCourse)
  .delete([authenticateUser, authorizeRole("college_super_admin", "super_admin"), validateMongoId()], courseMasterController.deleteCourse);

module.exports = router;
