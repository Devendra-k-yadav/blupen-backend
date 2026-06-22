const express = require("express");
const router = express.Router();
const multer = require("multer");

const authenticateUser = require("../../middlewares/auth");
const fileFilter = require("../../middlewares/fileFilter");
const validateMongoId = require("../../middlewares/validateMongoId");
const validator = require("../../middlewares/validator");
const courseRoutes = require("../../routes/collegeAdmin/course.routes");
const branchRoutes = require("../../routes/collegeAdmin/branch.routes");
const collegeController = require("../../controller/collegeAdmin/college.controller");
const { updateCollegeValidation } = require("../../validators/college.validation");
const { addAccreditationValidation } = require("../../validators/accreditation.validation");

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

router.route("/me").get([authenticateUser], collegeController.getMyCollege);

router
  .route("/:id")
  .put([authenticateUser, validateMongoId(), validator(updateCollegeValidation)], collegeController.updateCollege)
  .delete([authenticateUser, validateMongoId()], collegeController.deleteCollege);

router
  .route("/:id/media")
  .patch(
    authenticateUser,
    validateMongoId(),
    upload.fields([
      { name: "logo", maxCount: 1 },
      { name: "bannerImage", maxCount: 1 },
      { name: "brochure", maxCount: 1 },
    ]),
    collegeController.uploadCollegeMedia,
  )
  .delete(authenticateUser, validateMongoId(), collegeController.deleteCollegeMedia);

router
  .route("/:id/accreditation")
  .post([authenticateUser, validateMongoId(), upload.single("accreditationCertificate"), validator(addAccreditationValidation)], collegeController.addAccreditation);

router
  .route("/accreditation/:accreditationId")
  .delete(authenticateUser, validateMongoId("accreditationId"), collegeController.deleteAccreditation);

router.use("/:collegeId/courses", courseRoutes);
router.use("/:collegeId/branches", branchRoutes);


module.exports = router;
