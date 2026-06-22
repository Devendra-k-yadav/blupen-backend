const express = require("express");
const router = express.Router({ mergeParams: true });

const validator = require("../../middlewares/validator");
const validateMongoId = require("../../middlewares/validateMongoId");
const authenticateUser = require("../../middlewares/auth");
const checkCollegeAccess = require("../../middlewares/authorizeCollegeAccess");
const branchController = require("../../controller/collegeAdmin/branch.controller");
const { createBranchValidation, updateBranchValidation } = require("../../validators/collegeBranch.validation");


router
  .route("/")
  .get([authenticateUser,  checkCollegeAccess("owner"), validateMongoId("collegeId")], branchController.getCollegeBranches)
  .post([authenticateUser, checkCollegeAccess("owner"), validateMongoId("collegeId"), validator(createBranchValidation)], branchController.createCollegeBranch);

router
  .route("/:branchId")
  .patch([authenticateUser, checkCollegeAccess("owner"), validateMongoId("collegeId"), validateMongoId("branchId"), validator(updateBranchValidation)], branchController.updateCollegeBranch)
  .delete([authenticateUser, checkCollegeAccess("owner"), validateMongoId("collegeId"), validateMongoId("branchId")], branchController.deleteCollegeBranch);


module.exports = router;