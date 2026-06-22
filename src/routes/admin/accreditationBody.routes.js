const express = require("express");
const router = express.Router();

const validator = require("../../middlewares/validator");
const validateMongoId = require("../../middlewares/validateMongoId");
const authenticateUser = require("../../middlewares/auth");
const authorizeRole = require("../../middlewares/authorizeRole");
const accreditationBodyController = require("../../controller/admin/accreditationBody.controller");
const {
  createAccreditationBodyValidation,
  updateAccreditationBodyValidation,
} = require("../../validators/accreditationBody.validation");


router
  .route("/")
  .post([authenticateUser, authorizeRole("college_super_admin", "super_admin"), validator(createAccreditationBodyValidation)], accreditationBodyController.createAccreditationBody)
  .get([authenticateUser, authorizeRole("college_super_admin", "super_admin")], accreditationBodyController.getAccreditationBodies)

router
  .route("/:id")
  .get([authenticateUser, authorizeRole("college_super_admin", "super_admin"), validateMongoId()], accreditationBodyController.getAccreditationBodyById)
  .patch([authenticateUser, authorizeRole("college_super_admin", "super_admin"), validateMongoId(), validator(updateAccreditationBodyValidation)], accreditationBodyController.updateAccreditationBody)
  .delete([authenticateUser, authorizeRole("super_admin"), validateMongoId()], accreditationBodyController.deleteAccreditationBody);


module.exports = router;
