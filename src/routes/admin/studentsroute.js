const express = require("express")
const router = express.Router()
const students = require("../../controller/admin/studentmanagement")
const { customerMiddleware, authMiddleware } = require("../../middlewares/authMiddleware")
const scholorshipsdata = require("../../controller/admin/scholorshipmanagement")

router.post("/admin/get-allstudents",customerMiddleware,students.getallStudents)
router.post("/admin/get-student-details",customerMiddleware,students.getStudentDetails)
router.post("/college/check-scholorship",authMiddleware,scholorshipsdata.getstudentDetails)

module.exports = router