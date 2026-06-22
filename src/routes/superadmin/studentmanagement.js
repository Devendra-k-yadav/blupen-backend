const express = require("express");
const { customerMiddleware } = require("../../middlewares/authMiddleware");

const router = express.Router();

const students = require("../../controller/superadmin/studentmanagement");
const { checkIsmongooseId } = require("../../utils/utils");

router.get("/allstudents-applications",customerMiddleware,students?.allStudentsApplications)
router.get("/registered-students",customerMiddleware,students?.registeredStudents)
router.post("/registered-students-details",customerMiddleware,students?.registeredStudentDetails)
router.post("/application-details",customerMiddleware,students?.applicationDetails)
router.post("/delete-student",customerMiddleware,students?.deletestudentAccount)
router.post("/suspend-student",customerMiddleware,students?.suspendstudentAccount)

module.exports = router
