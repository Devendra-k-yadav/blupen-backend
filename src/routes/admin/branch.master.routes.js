const express = require("express");
const router = express.Router();

const validator = require("../../middlewares/validator");
const validateMongoId = require("../../middlewares/validateMongoId");
const authenticateUser = require("../../middlewares/auth");
const authorizeRole = require("../../middlewares/authorizeRole");
const branchMasterController = require("../../controller/admin/branch.master.controller");
const {
  createBranchValidation,
  updateBranchValidation
} = require("../../validators/branchMaster.validation");

router
  .route("/")
  .post([authenticateUser, authorizeRole("college_super_admin", "super_admin"), validator(createBranchValidation)], branchMasterController.createBranch)
  .get([authenticateUser], branchMasterController.getBranches)

router
  .route("/:id")
  .patch([authenticateUser, authorizeRole("college_super_admin", "super_admin"), validateMongoId(), validator(updateBranchValidation)], branchMasterController.updateBranch)
  .delete([authenticateUser, authorizeRole("college_super_admin", "super_admin"), validateMongoId()], branchMasterController.deleteBranch);

module.exports = router;
