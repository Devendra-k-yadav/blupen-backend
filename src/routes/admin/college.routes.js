const express = require("express");
const router = express.Router();

const authenticateUser = require("../../middlewares/auth");
const validator = require("../../middlewares/validator");
const authorizeRole = require("../../middlewares/authorizeRole");
const validateMongoId = require("../../middlewares/validateMongoId");
const { validateCollegeStatus } = require("../../validators/college.validation");
const collegeController = require("../../controller/admin/college.controller");


router
  .route("/")
  .get([authenticateUser, authorizeRole("super_admin")], collegeController.getAllColleges);

router
  .route("/:id/status")
  .patch([authenticateUser, authorizeRole("super_admin"), validateMongoId(), validator(validateCollegeStatus)], collegeController.updateCollegeStatus);

router
  .route("/:id")
  .get([authenticateUser, authorizeRole("super_admin"), validateMongoId()], collegeController.getCollegeById)


module.exports = router;