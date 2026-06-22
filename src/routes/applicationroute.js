const express = require("express");

const router = express.Router();
const applicationcontroller = require("../controller/applicationcontroller");

const {
  authMiddleware,
  customerMiddleware,
} = require("../middlewares/authMiddleware");
const {
  acceptApplication,
} = require("../validators/collegeApplicationValidation");
const { checkValidationResult, checkIsMongooseId } = require("../utils/utils");
const { apiendpoints } = require("../utils/apiendpoints");
const {
  validateCollegeApplication,
} = require("../validators/scholorshipvalidation");

router.post(
  "/apply",
  validateCollegeApplication,
  checkValidationResult,
  checkIsMongooseId(["collegeId", "courseId", "branchId"]),
  authMiddleware,
  applicationcontroller.createApplication
);

router.post(
  "/myapplications",
  authMiddleware,
  applicationcontroller.getstudentapplications
);

router.post(
  apiendpoints.getallapplications,
  customerMiddleware,
  applicationcontroller.studentapplicationsbasedonCollege
);

router.post(
  "/college/studentapplication/exceldownload",
  customerMiddleware,
  applicationcontroller.exportExcelCollegeApplications
);

router.post(
  "/college/promote-student",
  customerMiddleware,
  applicationcontroller.promoteStudent
);

router.post(
  apiendpoints?.studentDetails,
  customerMiddleware,
  checkIsMongooseId(["applicationId"]),
  applicationcontroller.getapplicationDetails
);

router.post(
  "/super-admin/get-applications",
  customerMiddleware,
  applicationcontroller.allStudentsApplications1
);

router.post(
  apiendpoints?.updateStatus,
  acceptApplication,
  checkValidationResult,
  customerMiddleware,
  applicationcontroller.acceptorRejectApplication
);

module.exports = router;
