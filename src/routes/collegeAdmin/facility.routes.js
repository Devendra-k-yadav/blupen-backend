const express = require("express");
const multer = require("multer");

const facilityController = require("../../controller/collegeAdmin/facility.controller");
const authenticateUser = require("../../middlewares/auth");
const authorizeRole = require("../../middlewares/authorizeRole");
const fileFilter = require("../../middlewares/fileFilter");
const validateMongoId = require("../../middlewares/validateMongoId");
const validator = require("../../middlewares/validator");
const {
  validateCreateFacility,
  validateUpdateFacility,
} = require("../../validators/facilityValidation");

const router = express.Router();
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024,
  },
});


router
  .route("/")
  .get([authenticateUser], facilityController.getAllFacilities)
  .post([authenticateUser, authorizeRole("college_super_admin", "college_admin"), upload.fields([{ name: "icon", maxCount: 1 }, { name: "images", maxCount: 20 }]), validator(validateCreateFacility)], facilityController.createFacility)

router
  .route("/:id")
  .get([authenticateUser, validateMongoId()], facilityController.getSingleFacility)
  .patch([authenticateUser, authorizeRole("college_super_admin", "college_admin"), validateMongoId(), validator(validateUpdateFacility)], facilityController.updateFacilityDetails)
  .delete([authenticateUser, authorizeRole("college_super_admin", "college_admin"), validateMongoId()], facilityController.deleteFacility)

router
  .route("/:id/images")
  .patch([authenticateUser, authorizeRole("college_super_admin", "college_admin"), validateMongoId(), upload.fields([{ name: "images", maxCount: 20 }])], facilityController.addFacilityImages)

router
  .route("/:facilityId/images/:imageId")
  .delete([authenticateUser, authorizeRole("college_super_admin", "college_admin"), validateMongoId("facilityId"), validateMongoId("imageId")], facilityController.deleteFacilityImage)


module.exports = router;
