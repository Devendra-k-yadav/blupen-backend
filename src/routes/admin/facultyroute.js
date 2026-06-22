const express = require('express')
const { customerMiddleware } = require('../../middlewares/authMiddleware')
const facultyController = require("../../controller/admin/facultycontroller")
const dummy = require("../../controller/admin/dummydatainsert")
const facultyValidation = require('../../validators/facultyValidation')
const { checkValidationResult } = require('../../utils/utils')
const { authorize } = require('../../middlewares/authorize')
const multer = require("multer");
const storage = multer.memoryStorage();
const upload = multer({storage:storage})

const router = express.Router()

router.post(
  "/college/createfaculty",
  customerMiddleware,
  authorize("college_admin"),
  upload.single("facultyImage"),
  facultyValidation,
  checkValidationResult,
  facultyController.createFaculty
);
router.post("/college/getallfaculty",customerMiddleware,facultyController.getFaculty)
router.post("/college/updatefaculty",customerMiddleware,facultyController.updateFaculty)
router.post("/college/getfacultydetails",customerMiddleware,facultyController.singleFaculty)
router.post("/college/deletefaculty",customerMiddleware,facultyController.deleteFaculty)
router.post("/college/allbranches",customerMiddleware,facultyController.allBranches)
// router.post("/college/insert",customerMiddleware,dummy.insertDummyScholarships)

module.exports = router